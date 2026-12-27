#!/usr/bin/env python3
"""
Reads the official OAGF FAAC disbursement PDFs and checks every figure
against the totals printed in the same report.

  python scripts/faac_reader.py                 read every PDF in scripts/downloads
  python scripts/faac_reader.py --download 2026 fetch that year's PDFs first

Output: data/faac/YYYY-MM.json (one file a month) and data/faac/checks.json.
This script never writes to the database.

"Month" means the month the money was SHARED. The January 2025 report covers
December 2024 revenue.
"""
import argparse
import difflib
import json
import re
import sys
from decimal import Decimal, InvalidOperation
from pathlib import Path

import pdfplumber

ROOT = Path(__file__).resolve().parent.parent
PDF_DIR = ROOT / "scripts" / "downloads"
OUT_DIR = ROOT / "data" / "faac"
COUNCILS = ROOT / "data" / "councils.json"
INDEX_URL = "https://oagf.gov.ng/publications/faac-report/"
MONTHS = ["january", "february", "march", "april", "may", "june", "july",
          "august", "september", "october", "november", "december"]
STATES = ["ABIA", "ADAMAWA", "AKWA IBOM", "ANAMBRA", "BAUCHI", "BAYELSA", "BENUE",
          "BORNO", "CROSS RIVER", "DELTA", "EBONYI", "EDO", "EKITI", "ENUGU", "GOMBE",
          "IMO", "JIGAWA", "KADUNA", "KANO", "KATSINA", "KEBBI", "KOGI", "KWARA",
          "LAGOS", "NASARAWA", "NIGER", "OGUN", "ONDO", "OSUN", "OYO", "PLATEAU",
          "RIVERS", "SOKOTO", "TARABA", "YOBE", "ZAMFARA"]
FCT = "FCT ABUJA"
NUMBER = re.compile(r"^\(?-?[\d,]+(\.\d+)?\)?$")


def squash(text):
    return re.sub(r"[^A-Z0-9]", "", str(text or "").upper())


STATE_KEYS = {squash(s): s for s in STATES}
STATE_KEYS.update({"NASSARAWA": "NASARAWA", "FCT": FCT, "FCTABUJA": FCT, "ABUJA": FCT,
                   "ABUJAFCT": FCT, "FCTABUJACOUNCILS": FCT})


def number(cell):
    """'6 7,697,005.55' -> Decimal; '-' -> 0; anything else -> None."""
    text = re.sub(r"\s", "", str(cell or ""))
    if text in ("-", "(-)"):
        return Decimal(0)
    if not NUMBER.match(text):
        return None
    try:
        value = Decimal(text.strip("()").replace(",", ""))
    except InvalidOperation:
        return None
    return -value if text.startswith("(") else value


def close(a, b, tolerance=Decimal(2)):
    return a is not None and b is not None and abs(a - b) <= tolerance


def clean(name):
    return re.sub(r"\s+", " ", str(name)).strip()


# ---------------------------------------------------------------- states

HEADINGS = [  # (field, words the heading must contain, words it must not)
    ("derivation", ["13%", "SHAREOFDERIVATION"], []),
    ("fx_derivation", ["13%", "EXCHANGEGAIN"], []),
    ("aug_derivation", ["13%", "AUGMENTATION"], []),
    ("solid_derivation", ["13%", "SOLIDMINERAL"], []),
    # April 2026 words its two extra shares differently, and spells "Soild".
    ("solid_derivation", ["13%", "SOILDMINERAL"], []),
    ("aug", ["BILLIONFROMNONOIL"], ["TOTAL", "13%"]),
    ("solid", ["STATESHAREOFALLOCATION"], []),
    ("solid_total", ["TOTALSHAREOFALLOCATIONTOSTATE"], []),
    ("fx_total", ["TOTALEXCHANGEGAIN"], []),
    ("aug_total", ["TOTALAUGMENTATION"], []),
    ("solid_total", ["TOTALSOLIDMINERAL"], []),
    ("fx", ["EXCHANGEGAIN"], ["TOTAL", "13%"]),
    ("aug", ["AUGMENTATION"], ["TOTAL", "13%"]),
    ("solid", ["SOLIDMINERAL"], ["TOTAL", "13%"]),
    ("emtl", ["ELECTRONICMONEY"], []),
    ("ecology_transfer", ["TRANSFER", "ECOLOGY"], []),
    ("ecology_net", ["NETSHAREOFECOLOGY"], []),
    ("ecology", ["TOTALSHAREOFECOLOGY"], []),
    ("ecology", ["TOTALECOLOGY"], []),
    ("vat_net", ["NETVAT"], []),
    ("vat_deduction", ["VATDEDUCTION"], []),
    ("vat", ["GROSSVAT"], []),
    ("vat", ["VALUEADDEDTAX"], []),
    ("statutory_net", ["NETSTATUTORY"], []),
    ("statutory", ["STATUTORYALLOCATION"], ["NET"]),
    ("total_gross", ["TOTALGROSS"], []),
    ("total_net", ["TOTALNET"], []),
    ("statutory_gross_total", ["GROSSTOTAL"], []),
    ("deduction", ["DEDUCTION"], ["DEBT", "CONTRACT", "OTHER"]),
]
# Money shared on top of the usual allocation in some months.
EXTRAS = ("fx", "aug", "solid")


# Some reports print long headings with their lines on top of each other, which
# shuffles the letters. The letters are all still there, so compare them sorted.
SHUFFLED = {"".join(sorted(k)): v for k, v in {
    "ELECTRONICMONEYTRANSFERLEVYEMTL": "emtl",
    "TOTALSHAREOFECOLOGY": "ecology",
    "TRANSFEROF50SHAREOFECOLOGYTONDDCHYPPADEC": "ecology_transfer",
}.items()}


def field_for(cell):
    shuffled = SHUFFLED.get("".join(sorted(squash(cell))))
    if shuffled:
        return shuffled
    heading = re.sub(r"[^A-Z0-9%]", "", str(cell or "").upper())
    for field, need, avoid in HEADINGS:
        if all(n in heading for n in need) and not any(a in heading for a in avoid):
            return field
    return None


def map_columns(header):
    columns = {}
    for i, cell in enumerate(header):
        field = field_for(cell)
        if field and field not in columns:
            columns[field] = i
    return columns


def with_totals(values):
    """Give every row the same <extra>_total field, whichever columns the month used."""
    for extra in EXTRAS:
        if f"{extra}_total" not in values:
            values[f"{extra}_total"] = values.get(extra) or Decimal(0)
    return values


def read_states(pdf):
    for page in pdf.pages[:14]:  # usually page 2, but February 2026 has it on page 10
        for table in page.extract_tables():
            head = next((i for i, r in enumerate(table)
                         if any("BENEFICIARIES" in squash(c) for c in r)
                         and any("DERIVATION" in squash(c) for c in r)), None)
            if head is None:
                continue
            columns = map_columns(table[head])
            name_col = next(i for i, c in enumerate(table[head]) if "BENEFICIARIES" in squash(c))
            rows, total = {}, None
            for row in table[head + 1:]:
                key = squash(row[name_col])
                values = with_totals({f: number(row[i]) for f, i in columns.items()})
                if key in STATE_KEYS and values.get("total_gross") is not None:
                    rows[STATE_KEYS[key]] = values
                elif key == "TOTAL":
                    total = values
            if rows:
                return rows, total
    return {}, None


def read_fct(pdf):
    """FCT is paid from the Federal table (Table II), so it is read separately."""
    for table in pdf.pages[0].extract_tables():
        head = next((r for r in table if any(squash(c) == "BENEFICIARIES" for c in r)), None)
        row = next((r for r in table if any(squash(c) == "FCTABUJA" for c in r)), None)
        if not head or not row:
            continue
        columns = map_columns(head)
        if "deduction" not in columns:
            continue  # Table I only repeats the gross figures
        got = with_totals({f: number(row[i]) for f, i in columns.items()})
        total = number(row[next(i for i, c in enumerate(head) if squash(c).endswith("TOTAL"))])
        # Deductions are printed in brackets, so they arrive as negatives.
        got.update(derivation=Decimal(0), ecology=Decimal(0), vat_net=got.get("vat"),
                   total_net=total, total_gross=total - got.pop("deduction"))
        return got
    return None


# ---------------------------------------------------------------- national totals

TIERS = [("federal", "FGN"), ("states", "STATE"), ("councils", "LGC"), ("derivation", "13DERIVATIONFUND")]
FEDERAL_ROWS = [("crf", "FGNCRF"), ("ecology", "SHAREOFDERIVATION"), ("stabilization", "STABILIZATION"),
                ("natural_resources", "DEVELOPMENTOFNATURAL"), ("fct", "FCTABUJA")]


def read_national(pdf):
    """Table I (who got what, before deductions) and Table II (the federal share)."""
    out, problems = {}, []
    for table in pdf.pages[0].extract_tables():
        head = next((r for r in table if any(squash(c) == "BENEFICIARIES" for c in r)), None)
        if not head:
            continue
        name = next(i for i, c in enumerate(head) if squash(c) == "BENEFICIARIES")
        last = next((i for i, c in enumerate(head) if squash(c).endswith("TOTAL")), None)
        if last is None:
            continue
        rows = [(squash(r[name]), number(r[last])) for r in table
                if number(r[last]) is not None and re.search("[A-Z]", squash(r[name]))]
        federal = "deduction" in map_columns(head)
        wanted = FEDERAL_ROWS if federal else TIERS
        found = {}
        for key, start in wanted:
            found[key] = next((v for k, v in rows if k.startswith(start)), None)
        printed = next((v for k, v in rows if k == "TOTAL"), None)
        got = sum(v for k, v in rows if k != "TOTAL")
        label = "Table II" if federal else "Table I"
        if None in found.values():
            problems.append(f"{label}: missing {[k for k, v in found.items() if v is None]}")
        if not close(got, printed):
            problems.append(f"{label}: rows add to {got}, report says {printed}")
        out["federal_net" if federal else "shared"] = {**found, "total": printed}
    for part in ("shared", "federal_net"):
        if part not in out:
            problems.append(f"{part} table not found")
    return out, problems


# ---------------------------------------------------------------- LGAs

def lga_fields(pdf):
    """The page where the council tables start, and their figure columns in order.
    The page differs between reports, so it is found by its headings."""
    for number_, page in enumerate(pdf.pages[1:8], 1):
        for table in page.extract_tables():
            for row in table[:6]:
                names = [i for i, c in enumerate(row) if "LOCALGOVERNMENT" in squash(c)]
                if not names or not any("TOTALNET" in squash(c) for c in row):
                    continue
                fields = []
                for cell in row[names[0] + 1:]:
                    if not cell:
                        break
                    fields.append("total" if "TOTALNET" in squash(cell) else field_for(cell) or squash(cell))
                    if fields[-1] == "total":
                        return number_, ["statutory" if f == "statutory_net" else f for f in fields]
    raise ValueError("council table headings not found")


def split_blocks(row):
    """A row holds one or two councils side by side: a name, then its figures."""
    row = list(row)
    for k in range(1, len(row)):
        spill = re.match(r"^([A-Z]{1,3}) (\d[\d ,]*\.\d\d)$", str(row[k] or ""))
        if spill and row[k - 1]:  # "IBADAN NORTH EAS" | "T 9 4,284,370.03"
            row[k - 1] += spill.group(1)
            row[k] = spill.group(2)
    blocks, i = [], 0
    while i < len(row):
        if row[i] and number(row[i]) is None and re.search("[A-Za-z]", str(row[i])):
            start, j = i, i + 1
            while j < len(row) and number(row[j]) is None:
                if row[j] and re.search("[A-Za-z]", str(row[j])):
                    start = j
                j += 1
            figures = []
            while j < len(row):
                value = number(row[j])
                if value is None and row[j] in ("", None) and figures and j + 1 < len(row) \
                        and number(row[j + 1]) is not None and "." in row[j + 1]:
                    value = Decimal(0)  # a cell left blank instead of "-"
                if value is None:
                    break
                figures.append(value)
                j += 1
            blocks.append((start, clean(row[start]), figures))
            i = j
        elif row[i] and number(row[i]) is not None:
            start, figures = i, []  # figures with no name: a total row left unlabelled
            while i < len(row) and number(row[i]) is not None:
                figures.append(number(row[i]))
                i += 1
            blocks.append((start, "", figures))
        else:
            i += 1
    return blocks


def unstack(content):
    """August 2026 prints Osun's allocations as one tall cell. Give each row its own line."""
    for i, row in enumerate(content):
        for c, cell in enumerate(row):
            lines = str(cell or "").split("\n")
            below = content[i + 1:i + len(lines)]
            if len(lines) > 5 and all(number(x) is not None for x in lines) \
                    and len(below) == len(lines) - 1 and all(r[c] is None for r in below):
                for r, line in zip(content[i:], lines):
                    r[c] = line
    return content


def read_lgas(pdf, start, width):
    left, right = [], []
    for page in pdf.pages[start:]:
        for table in page.find_tables():
            # Left names start near x=26-74, right names from x=326.
            middle = page.width * 0.3
            content = unstack(table.extract())
            named = {STATE_KEYS[squash(c)] for r in content for c in r[:4] if squash(c) in STATE_KEYS}
            if len(named) > 25:
                continue  # the state-by-state summary at the end, not councils
            for row, data in zip(table.rows, content):
                for index, name, figures in split_blocks(data):
                    if len(figures) < width:
                        continue
                    cell = row.cells[index]
                    side = left if (cell[0] if cell else table.bbox[0]) < middle else right
                    side.append((name, figures[:width]))
    # The list runs down the left half of every page, then down the right half.
    result, problems, block = {}, [], []
    order = list(LGA_COUNTS)
    for name, figures in left + right:
        # Bauchi's total is printed as "BAUCHI STATE" or with no label at all. It is
        # accepted as a total only if it equals the councils above it.
        adds_up = len(block) > 1 and all(close(sum(f[i] for _, f in block), v) for i, v in enumerate(figures))
        if not name:
            state = next((s for s in order if s not in result), None)
            if not adds_up or len(block) != LGA_COUNTS.get(state):
                continue  # e.g. Kano's part total at the foot of the left half
            name = f"{state} TOTAL"
        elif adds_up and STATE_KEYS.get(re.sub("STATE$", "", squash(name))):
            name = re.sub(r"\s*STATE\s*$", "", name, flags=re.I) + " TOTAL"
        if "TOTAL" in name.upper():
            key = squash(re.sub("TOTAL", "", name, flags=re.I))
            state = STATE_KEYS.get(key)
            if state:
                result[state] = {"rows": block, "total": figures}
                block = []
            elif key != "GRAND":
                problems.append(f"unknown total row: {name}")
        else:
            block.append((name, figures))
    if block:
        problems.append(f"{len(block)} councils after the last state total, first {block[0][0]}")
    return result, problems


def read_lga_summary(pdf, start, width):
    """The report prints the council totals a second time, one line a state."""
    for page in pdf.pages[start:]:
        for table in page.extract_tables():
            rows = {}
            for row in table:
                i = next((i for i, c in enumerate(row[:4]) if squash(c) in STATE_KEYS), None)
                figures = [number(c) for c in row[i + 1:i + 1 + width]] if i is not None else []
                if len(figures) == width and None not in figures:
                    rows[STATE_KEYS[squash(row[i])]] = figures
            if len(rows) > 25:
                return rows
    return {}


# ---------------------------------------------------------------- checks

LGA_COUNTS = dict(zip(STATES, [17, 21, 31, 21, 20, 8, 23, 27, 18, 25, 13, 18, 16, 17, 11, 27, 27,
                               23, 44, 34, 21, 21, 16, 20, 13, 25, 20, 18, 30, 33, 17, 23, 23, 16,
                               17, 14]))
LGA_COUNTS[FCT] = 6


def give_slugs(state, rows, known, problems):
    """Match each council to its permanent page address, allowing small spelling changes."""
    left = {squash(c["name"]): c["slug"] for c in known[state]}
    waiting = []
    for row in rows:
        slug = left.pop(squash(row["name"]), None)
        if slug:
            row["slug"] = slug
        else:
            waiting.append(row)
    for row in waiting:
        close_names = difflib.get_close_matches(squash(row["name"]), list(left), n=1, cutoff=0.75)
        if close_names:
            row["slug"] = left.pop(close_names[0])
        else:
            problems.append(f"{state}: {row['name']} does not match a known council")


def read_report(path):
    name = path.stem.lower()
    month = next(i for i, m in enumerate(MONTHS, 1) if m in name)
    year = int(re.search(r"20\d\d", name).group())
    key = f"{year}-{month:02d}"
    problems = []
    with pdfplumber.open(path) as pdf:
        cover = re.sub(r"\s+", " ", pdf.pages[0].extract_text() or "")
        said = re.search(r"Shared\s+in\s+([A-Za-z]+)\W+(20\d\d)?", cover, re.I)
        if not said or said.group(1).lower() != MONTHS[month - 1]:
            problems.append(f"cover page month does not match the file name: {said.group(0) if said else 'not found'}")
        elif said.group(2) and int(said.group(2)) != year:
            problems.append(f"cover page year does not match the file name: {said.group(0)}")
        states, total = read_states(pdf)
        fct = read_fct(pdf)
        national, national_problems = read_national(pdf)
        start, fields = lga_fields(pdf)
        lgas, lga_problems = read_lgas(pdf, start, len(fields))
        summary = read_lga_summary(pdf, start, len(fields))

    state_problems, notes = [], []
    if set(states) - {FCT} != set(STATES):
        state_problems.append(f"missing states: {sorted(set(STATES) - set(states))}")
    if not total:
        state_problems.append("no total row")
    else:
        for field, expected in total.items():
            got = sum((r[field] or Decimal(0)) for r in states.values())
            if expected == 0 and field.endswith("_derivation") and got > 0:
                # July 2025 prints "-" here. The combined total beside it still agrees.
                notes.append(f"{field}: the report leaves this total blank, rows add to {got}")
            elif not close(got, expected):
                state_problems.append(f"{field}: rows add to {got}, report says {expected}")
    for state, r in states.items():
        parts = sum((r.get(f) or Decimal(0)) for f in
                    ("statutory", "derivation", "fx_total", "aug_total", "solid_total", "emtl", "ecology", "vat"))
        if not close(parts, r["total_gross"]):
            state_problems.append(f"{state}: parts add to {parts}, total is {r['total_gross']}")
    extra = states.pop(FCT, None)
    if fct and extra:
        # Some months list part of FCT's money with the states: solid minerals
        # derivation in March 2025, and VAT from February 2026.
        for field in ("solid_total", "vat", "vat_net", "total_gross", "total_net"):
            fct[field] = (fct.get(field) or Decimal(0)) + (extra.get(field) or Decimal(0))
        notes.append(f"FCT includes {extra['total_net']} listed in the states table")
    if not fct:
        state_problems.append("FCT row not found")

    out_lgas = {}
    for state, want in LGA_COUNTS.items():
        block = lgas.get(state)
        if not block:
            lga_problems.append(f"{state}: no councils found")
            continue
        rows, report_total = block["rows"], block["total"]
        if len(rows) != want:
            lga_problems.append(f"{state}: {len(rows)} councils, expected {want}")
        added = [f for f in fields if f not in ("ecology", "ecology_transfer", "total")]
        t = len(fields) - 1
        parts_of = [sum(dict(zip(fields, f))[a] for a in added) for _, f in rows]
        if not close(sum(f[t] for _, f in rows), report_total[t]) and close(sum(parts_of), report_total[t]):
            # May 2026: the total beside each Kano council leaves out its VAT.
            notes.append(f"{state}: the total printed beside each council does not add up, but the parts add to the state total. Totals are the sum of the parts")
            rows = [(n, f[:t] + [p]) for (n, f), p in zip(rows, parts_of)]
        for i, field in enumerate(fields):
            got = sum(f[i] for _, f in rows)
            again = summary.get(state)
            if not close(got, report_total[i]) and again and close(got, again[i]):
                notes.append(f"{state} {field}: the report prints two totals, {report_total[i]} and {again[i]}. The councils add to the second")
            elif not close(got, report_total[i]):
                lga_problems.append(f"{state} {field}: rows add to {got}, report says {report_total[i]}")
        for name, figures in rows:
            values = dict(zip(fields, figures))
            parts = sum(values[f] for f in added)
            if not close(parts, values["total"]):
                lga_problems.append(f"{state}, {name}: parts add to {parts}, total is {values['total']}")
        out_lgas[state] = [{"name": n, **dict(zip(fields, f))} for n, f in rows]

    # Ecology is a fixed part of the main allocation, so the two should have the same
    # ratio in every council. Where they do not, the report has printed one of them on
    # another council's line. The figure is kept as printed and the page says so.
    ratios = sorted(r["statutory"] / r["ecology"] for rows in out_lgas.values() for r in rows if r.get("ecology"))
    for rows in out_lgas.values():
        for r in rows:
            if r.get("ecology") and abs(r["statutory"] / r["ecology"] / ratios[len(ratios) // 2] - 1) > Decimal("0.01"):
                r["unsure"] = True

    known = json.loads(COUNCILS.read_text())
    for state, rows in out_lgas.items():
        give_slugs(state, rows, known, lga_problems)

    if fct:
        states[FCT] = fct
    return key, {"month": key, "source": path.name, "url": REPORT_URL.get(path.name), "national": national, "states": states, "lgas": out_lgas}, {
        "national_ok": not (problems or national_problems),
        "states_ok": not (problems or state_problems),
        "lgas_ok": not (problems or lga_problems),
        "state_count": len(states), "lga_count": sum(map(len, out_lgas.values())),
        "notes": notes, "problems": problems + national_problems + state_problems + lga_problems}


URLS = ROOT / "data" / "report-urls.json"
REPORT_URL = json.loads(URLS.read_text()) if URLS.exists() else {}


def download(year):
    import requests
    from bs4 import BeautifulSoup
    PDF_DIR.mkdir(parents=True, exist_ok=True)
    found = 0
    for page in range(1, 9):
        url = INDEX_URL if page == 1 else f"{INDEX_URL}page/{page}/"
        response = requests.get(url, timeout=60)
        if response.status_code != 200:
            break
        for a in BeautifulSoup(response.text, "html.parser").find_all("a", href=True):
            file = a["href"].rsplit("/", 1)[-1]
            if re.fullmatch(rf"Disbursement-[A-Za-z]+-{year}\.pdf", file):
                target = PDF_DIR / file
                if not target.exists():
                    data = requests.get(a["href"], timeout=180)
                    data.raise_for_status()
                    target.write_bytes(data.content)
                    print("downloaded", file)
                REPORT_URL[file] = a["href"]
                found += 1
    URLS.write_text(json.dumps(dict(sorted(REPORT_URL.items())), indent=1) + "\n")
    if not found:
        sys.exit(f"No reports found for {year}")


def main():
    args = argparse.ArgumentParser()
    args.add_argument("--download", type=int, metavar="YEAR")
    options = args.parse_args()
    if options.download:
        download(options.download)
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    saved = OUT_DIR / "checks.json"
    checks = json.loads(saved.read_text()) if saved.exists() else {}
    for path in sorted(PDF_DIR.glob("Disbursement-*.pdf")):
        if options.download and str(options.download) not in path.name:
            continue
        try:
            key, data, check = read_report(path)
        except Exception as error:  # a new layout must never stop the other months
            print(path.name, "FAIL could not be read:", error)
            continue
        (OUT_DIR / f"{key}.json").write_text(json.dumps(data, indent=1, default=str) + "\n")
        checks[key] = check
        print(key, "national", "PASS" if check["national_ok"] else "FAIL", "| states", "PASS" if check["states_ok"] else "FAIL", check["state_count"],
              "| LGAs", "PASS" if check["lgas_ok"] else "FAIL", check["lga_count"], flush=True)
        for p in check["problems"][:6]:
            print("    ", p)
    (OUT_DIR / "checks.json").write_text(json.dumps(dict(sorted(checks.items())), indent=1) + "\n")


if __name__ == "__main__":
    main()

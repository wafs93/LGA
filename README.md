# NaijaTrack

Shows how much public money each Nigerian state and local government receives every month, who runs it, and what is known about the spending.

Live site: https://lga-bice.vercel.app

## Where things are

- `app/`: the pages (Next.js 14, App Router). Styles are in `app/globals.css`.
- `data/faac/`: one file a month, built from the official reports. `checks.json` says which months passed.
- `lib/data.ts`: loads the figures. Months that fail their checks are left out.
- `lib/people.ts`: names of officials. Add a name only with a recent source.
- `lib/photos.ts`: photos and their credits.
- `scripts/faac_reader.py`: reads the official PDFs and checks them.

The site does not use a database.

## Add new months

```bash
pip install pdfplumber requests beautifulsoup4
python scripts/faac_reader.py --download 2026
```

Then set `YEAR` in `lib/data.ts` if the year has changed. The December 2025 amounts written in `app/page.tsx` and `app/federal/page.tsx` must be updated by hand.

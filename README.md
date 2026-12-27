# NaijaTrack

Shows how much public money each Nigerian state and local government receives every month, who runs it, and what is known about the spending.

Live site: https://lga-bice.vercel.app

## Where things are

- `app/`: the pages (Next.js 14, App Router). Styles are in `app/globals.css`.
- `app/card/`: draws the share pictures for WhatsApp, Facebook and X.
- `components/`: the header, search, lists, charts, quiz and cards.
- `data/faac/`: one file a month, built from the official reports. `checks.json` says which months passed.
- `lib/data.ts`: loads the figures and does every calculation. Months that fail their checks are left out.
- `lib/people.ts`: names of officials. Each needs a source, a link and the date it was checked.
- `public/people/`: official portraits. Add `federal-president.jpg`, `federal-vice-president.jpg` or `lagos-governor.jpg` and it shows by itself. Use only pictures you have the right to use.
- `lib/photos.ts`: photos and their credits.
- `scripts/faac_reader.py`: reads the official PDFs and checks them.

The site does not use a database or any paid service.

## Add new months

On GitHub, open Actions, choose "Update FAAC figures", press Run workflow and enter the year. It downloads the reports, checks them, builds the site and saves the figures. The site then moves to the newest checked month by itself.

To do the same on a computer:

```bash
pip install pdfplumber requests beautifulsoup4
python scripts/faac_reader.py --download 2026
```

## What the figures mean

- The month is when the money was shared. It was collected the month before.
- National and federal totals are before deductions. State and local government amounts are after deductions.
- Money received is not money spent. Budgets and spending are not on the site yet.

## Run it

```bash
npm install
npm run dev
```

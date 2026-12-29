# Heftly

Live at https://useheftly.vercel.app

Tells college and university students what to work on right now, based on marks, deadlines and the time they have. Free, with no account.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # planning, grades, attendance, outline reader, sharing
npm run typecheck
npm run build
```

## How it works

- `src/lib/engine.ts` ranks tasks by marks per hour and deadline pressure, and handles grade and attendance maths.
- `src/lib/parse.ts` reads assessments, weights and dates from outline text. `src/lib/pdf.ts` extracts text from PDFs in the browser.
- `src/lib/ai.ts` optionally uses the language model built into the browser. It appears only where the browser supports it.
- `src/lib/share.ts` packs a course into a link fragment, without marks or attendance.
- `src/lib/store.ts` keeps everything in the browser's local storage. There is no server database, so there is no student data to leak and hosting stays static as usage grows.
- `src/messages/en.ts` holds the text for the shell and Today screen. Other screens still have their text inline.

## Settings

All optional, see `.env.example`. Adverts are off until both AdSense values are set. They show on guides and tools only. `/ads.txt` is generated from the same value. Turn on Google's consent message in AdSense before serving adverts in the EEA, UK or Switzerland.

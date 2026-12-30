# Bina & Tzuri - AMIRNET practice

An unofficial web app for practicing AMIRNET, the Israeli English placement test.
Not affiliated with or endorsed by NITE. The questions are original, written with AI, and may
contain mistakes. The score is a rough estimate and is not calibrated to the real test.

## Run it

You need [Node.js](https://nodejs.org) (LTS). In the project folder:

```
npm install        first time only
npm run dev        then open http://localhost:5173
```

If PowerShell refuses to run `npm` ("running scripts is disabled"), type `npm.cmd` instead.

| Command | What it does |
|---|---|
| `npm run dev` | Development server, this computer only |
| `npm run dev:phone` | The same server, also reachable from your Wi-Fi |
| `npm test` | All tests |
| `npm run build` | Type check and static production build into `dist/` |
| `npm run preview` | Serve the production build locally |

## Try local changes on your phone

1. Connect the phone and the computer to the same Wi-Fi.
2. Stop `npm run dev` if it is running (Ctrl+C), then run `npm run dev:phone` and keep the window
   open. It also works on the computer, at http://localhost:5173.
3. On the phone, open the `Network` address it prints, for example `http://192.168.1.20:5173`.
   If there are several, use the one of your Wi-Fi adapter (see `ipconfig`).
4. If Windows Firewall asks, allow **private networks only**.

If the page does not load: check that Windows treats your Wi-Fi as a private network, that a VPN
is off, and that it is not a guest Wi-Fi, which often blocks devices from seeing each other.
The computer's address can change, so check it again if it stops working. Results are saved
separately in each browser.

## How it is built

React and TypeScript, with no backend. Attempts are saved in the browser's localStorage.

- `src/logic/` - exam rules as pure functions: timing, adaptivity, scoring
- `src/data/` - question bank (JSON) and its schema
- `src/ui/` - screens
- `tests/` - Vitest tests

To add questions, edit the JSON files in `src/data/questions/` and run `npm test`.
The rules for the exam and for writing questions are in `CLAUDE.md`.

## Publishing

Every push to `main` runs the tests and the build, and then deploys to GitHub Pages
(`.github/workflows/deploy.yml`). If a test fails, the live site stays as it was.
After the first visit the site also opens offline. Updates appear the next time it is opened.

# Ember Frame | Local development

Extract the ZIP and open the EmberFrame folder in Codex or VS Code. Install Node.js 24 LTS with npm. Internet is required on first install. Open a terminal where package.json lives.

```sh
npm ci
npm run dev
```

On Windows you can also double-click Start-Windows.cmd. If PowerShell blocks npm.ps1, run npm.cmd ci and npm.cmd run dev. Use http://127.0.0.1:3000/ for the website and http://127.0.0.1:3000/admin for the editor. Stop with Ctrl+C. The port must be available.

## Local behaviour

This is a single-user development copy. The dashboard opens directly for anyone on this computer. Keep it on loopback. Do not expose it to a network or deploy it. The original hosted version uses platform sign-in and Cloudflare R2. This version uses a Vite server plugin and local files instead. No cloud setup, tokens or database are required.

- Edit Studio settings to set the name, location, contact details, photo and showreel.
- Add a project, upload a cover, then gallery pictures or a film. Tick Published and save. The first three published covers form the hero slideshow. Refresh an existing homepage tab to see edits.
- Enquiries appear in the dashboard. Reply opens the default email app. No automatic email is sent.
- Back up .studio-data with the project. It contains portfolio.json, uploaded media and messages. Removing a project leaves uploaded files on disk. To restore the sample state, stop the server and move .studio-data outside the project.
- The included stock examples from Unsplash and Pexels are placeholders. Replace them with your client's work before launch.

## Source map

- main.tsx and index.html start React.
- app/page.tsx contains the portfolio, demo content and Dashboard.
- app/globals.css defines layout, typography and responsive styles.
- app/api/route.ts handles media, projects and enquiries. vite.config.ts registers it on both dev and preview servers.
- public contains the sample photos, films, logo and Anton font.
- npm run build type-checks and builds the frontend. npm run preview serves the build locally with its API. A static dist folder alone does not run the dashboard.
- Optional integration test on a fresh extraction only. Run node smoke.mjs with the dev server stopped. It writes test records in .studio-data. Move that test directory aside before continuing.

Changes here do not sync with the hosted version. Keep the hosted backend and sign-in controls if porting UI changes to that version.
"# snb" 

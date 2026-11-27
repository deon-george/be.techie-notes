# Be.Techie Notes — Google Drive-powered Study Portal

Minimal, responsive React/Vite portal for **B.Tech 2019 Scheme**, Computer Science and Cyber Security, with S1 & S2 combined, plus S3–S8. **GATE Study Material** includes GATE CS notes, previous-year question papers, and answer keys.

### The Website is Live at : https://be-techie-notes.vercel.app/

### If you find this website usefull give me a ⭐.  

## Project structure

```text
B.Tech Notes/
├── google-apps-script/
│   └── Code.gs           # Read-only Drive catalog API
├── src/
│   ├── api.js            # JSONP client
│   ├── App.jsx           # UI, semester navigation, folder browser
│   ├── main.jsx          # React entry point
│   └── styles.css        # Minimal black/white/orange design
├── .env.example
├── .gitignore
├── index.html
├── package.json
└── README.md
```

## Google Drive setup

Set `VITE_APPS_SCRIPT_URL` to the `/exec` URL of your Apps Script web app before building the frontend. The account running the web app needs access to both Drive folders configured in `google-apps-script/Code.gs`. Visitors open PDFs using the original Google Drive sharing permissions.

For an existing site, save the updated `Code.gs` in the Apps Script project. Then go to **Deploy → Manage deployments**, edit the existing web app deployment, and select a new version. This keeps the current `/exec` URL. Deploy the updated frontend after publishing the Apps Script version. [Google Apps Script deployment guide](https://developers.google.com/apps-script/concepts/deployments)

## Installable web app

Test the install flow with `npm run build` followed by `npm run preview`. Open the preview on `localhost`, or use an HTTPS deployment. The service worker caches the website interface after the first online visit. Drive folder listings, previews, and downloads require an internet connection.

## Made with ❤️ by Deon George.

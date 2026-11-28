# HIMDAL UI

This repository contains the front-end interface for the HIMDAL breast-cancer clinical decision-support project. It is the web UI only; it does not contain the clinical risk or mammography models, or the backend service.

The interface includes patient sessions, a clinical-data form, and mammography image upload and result cards. API responses are mocked by default, so the displayed estimates and image scores are demo values.

## Structure

```text
himdal/
├── index.html
├── css/styles.css
└── js/
    ├── main.js
    ├── api.js
    ├── sessions.js
    ├── chat.js
    └── tools/
        ├── index.js
        ├── clinical.js
        └── mammography.js
```

## Run locally

ES modules do not work from `file://`. From the `himdal` directory, run:

```sh
python -m http.server 8000
```

Then open `http://localhost:8000`.

## Connect a backend

In `js/api.js`, set `USE_MOCK` to `false` and configure `API_BASE_URL` for the backend host. The app will POST multipart form data to `/api/chat`.

## How to add a new tool

1. Add `js/tools/<tool-name>.js` with a default export object containing `id` and `render(result)`.
2. Register the object in `js/tools/index.js` using its backend tool id.
3. Return results using that id from the API; chat renders registered tools separately.

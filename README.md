# HIMDAL UI

This repository contains the front-end interface for the HIMDAL breast-cancer clinical decision-support project. It is the web UI only; it does not contain the clinical risk or mammography models, or the backend service.

The interface includes patient sessions, a clinical-data form, and mammography image upload and result cards. It calls the HIMDAL backend (`/api/chat`); set `USE_MOCK = true` in `js/api.js` to work on the UI with demo values and no backend.

Sessions are kept in the browser's local storage on this device only (patient name and phone included, not encrypted). Images are not stored; a saved session shows the result cards without the picture.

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

## Run

Normally the HIMDAL launcher serves this UI from the backend on port 8000. To work on the UI alone, set `USE_MOCK = true` in `js/api.js` and serve the folder (ES modules do not work from `file://`):

```sh
python -m http.server 8080
```

## How to add a new tool

1. Add `js/tools/<tool-name>.js` with a default export object containing `id` and `render(result)`.
2. Register the object in `js/tools/index.js` using its backend tool id.
3. Return results using that id from the API; chat renders registered tools separately.

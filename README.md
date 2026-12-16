# Heimdall UI

The doctor-facing interface of Heimdall, the breast-cancer decision-support project. It holds no models and no
backend; it calls the Heimdall backend at `/api/chat`.

## The idea

Heimdall is the watchman who sees trouble coming from far away. The screen works the same way:

- **The horizon.** Every woman seen today is a dot on one strip. The black line is the decision threshold.
  Dots stay below it, quiet and grey, unless a signal crosses its threshold; only then a dot rises into the
  amber band. Horizontal position is the time of the visit.
- **One patient at a time.** Selecting a dot shows a one-line verdict, the two signals and the conversation.
- **Amber means something.** It appears only above the line: the dot, the mammogram score, the region box.
  Below the threshold no region is drawn at all.

| Level | When | Where on the horizon |
| --- | --- | --- |
| Above the line | Mammogram score at or above its decision threshold (the model's own decision) | In the amber band |
| Near the line | Clinical risk above the age reference | Just below the line |
| Below the line | At least one signal, none above its reference | Lower, the lower the signals |
| No signals yet | Nothing entered | At the bottom, dashed |

The **age reference** is the same clinical model's estimate for a woman of the same age with every other factor
unknown (the backend returns it as `age_reference`). It is a reference point, not a population statistic.

The verdicts describe where a patient stands; they never recommend a test or treatment. The physician decides.

## Structure

```text
index.html            header, horizon, selected patient, dialogs
css/styles.css        tokens at the top (fog, paper, ink, horn)
js/main.js            wiring
js/api.js             POST /api/chat  (USE_MOCK = true for demo values without a backend)
js/store.js           patients in localStorage; images in memory only
js/level.js           level, verdict and positions (pure functions)
js/view.js            draws everything from the store (textContent only, no HTML from data)
js/chat.js            sends a question, the clinical form or an image; applies results
js/settings.js        the Groq keys screen
js/demo.js            Load demo day / Remove demo patients
js/tools/             one file per backend tool: clinical.js, mammography.js
```

## Run

The Heimdall launcher serves this folder from the backend on port 8000. To work on the UI alone, set
`USE_MOCK = true` in `js/api.js` and serve the folder (ES modules do not work from `file://`):

```sh
python -m http.server 8080
```

## Settings: Groq keys

The gear button opens the list of Groq keys (up to 10). When a key reaches its limit the backend moves to the next ready
key by itself; a key Groq rejects is set aside. The screen shows only the last four characters of each key. Keys can be
changed only on the computer that runs Heimdall (the backend refuses other computers unless `SETTINGS_FROM_NETWORK=1`).

## Privacy

Patient name, phone, signals and messages are kept in this browser's local storage, unencrypted. The backend also saves
the latest results, under the phone number, on the computer that runs it. **Remove patient** deletes both; if the backend
does not answer, the patient stays and the screen says so. Images are never stored; the last image of a patient stays in
memory until the page is reloaded. Use
synthetic data for demonstrations.

## Arabic and English

The button in the header of every page switches the whole interface; the choice is remembered in the browser. Arabic is
laid out from right to left: the day on the horizon, the risk tracks, the conversation and the drawings turn with it (the
mammogram and the map of Egypt do not).

- `site/i18n.js` holds the Arabic texts. The English text in the pages is the key: add a new text there too, or it stays
  English in the Arabic interface.
- Scripts write text with `t('Age {n}', { n })` and redraw on the `langchange` event.
- Style sheets use logical properties (`inset-inline-start`, `padding-inline`), never left/right, for anything that must turn.
- A form or an image gets its report in the language of the interface; a typed question in the language it was asked in.
- Names are shown as they were entered.

## Welcome music

`site/sound.js` plays the track chosen on the Music screen (`music.html`, from Settings) on the home, contributors and
sign-in pages, never inside the app. Browsers allow no sound before the first click, tap or key, so it starts there with a
3 s fade-in, fades out over the last 4 s of each round, pauses in a hidden tab and continues across pages. The round button
mutes it and the choice is remembered. Nothing is shown when no track is chosen or the music is off.

## Add a tool

1. Add `js/tools/<name>.js` exporting `{ id, apply(patient, data) }`, where `id` is the backend tool id.
2. Register it in `js/tools/index.js`.
3. Show its signal in `js/view.js` and, if it changes the level, in `js/level.js`.

The font is Alexandria (Google Fonts, SIL Open Font License); without internet the system font is used.

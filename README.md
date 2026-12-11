# memo-engagement

Interactive, zero-build static engagement invitation web application located in [`Engagement/`](Engagement/). Designed with a rose-champagne foil scratch-card reveal, animated ring and monogram transitions, live countdown, calendar export, and background music.

---

## Features

- **Interactive Scratch-Off Postcard**
  - HTML5 `<canvas>` metallic foil cover (`Scratch here / to reveal our secret`) supporting pointer/mouse, touch, and keyboard (`Enter` or `Space`) activation.
  - Automatically reveals the couple monogram (`M ♥ M`) once ~36% of the center area is cleared.
- **Animated Reveal & Dynamic Photo Backdrop**
  - Corner rings unite with a glow burst, while the couple's initials and interlocked rings emblem smoothly glide into the invitation header (respects `prefers-reduced-motion`).
  - Transitions from a split solo portrait backdrop (`images/bride.jpg` & `images/groom.jpg`) to the couple photo (`images/couple.jpg`) with configurable blur and floating pastel petals.
- **Live IST Countdown Timer**
  - Real-time `Days / Hours / Minutes / Seconds` countdown targeting `countdownDate` and `time` in `Asia/Kolkata` (IST).
  - Uses the `Temporal` API polyfill (`esm.sh/temporal-polyfill`) with an automatic UTC+05:30 math fallback when offline, and displays `"Today is the big day!"` or `"Happily Engaged"` on/after the event date.
- **Venue, Maps & Add to Calendar**
  - Displays ceremony date, time, venue details, and a direct **Open in Google Maps** link.
  - **Add to Calendar** menu supports **Google Calendar** (pre-filled 3-hour event in `Asia/Kolkata`) and **Apple / Outlook (`.ics`)** file download (`engagement-invitation.ics`) with keyboard navigation.
  - **Replay Postcard** button resets the scratch card and animations.
- **Background Music Controller**
  - Floating **Music On / Music Off** toggle with animated equalizer bars.
  - Plays `audio/until-i-found-you.mp3` with iOS Safari–safe gesture unlocking, smooth volume swells across reveal stages, and a built-in **Web Audio API** synth fallback if the audio file is unavailable.
- **Typography & Font Preview Studio (`font-portal.html`)**
  - Companion workspace bundling 25 self-hosted `.woff2` fonts in [`Engagement/fonts/`](Engagement/fonts/) to compare capital initials and full couple names alongside a live embedded preview of `index.html`, color/gradient presets, and CSS/prompt export.

---

## Project Structure

```text
memo-engagement/
├── .github/
│   └── workflows/
│       └── jekyll-gh-pages.yml      # GitHub Actions workflow deploying ./Engagement to GitHub Pages
├── Engagement/
│   ├── .nojekyll                    # Prevents Jekyll processing on static assets
│   ├── index.html                   # Main engagement invitation page (Stage 1 & Stage 2)
│   ├── config.js                    # Editable invitation content, photos, venue, & music config
│   ├── styles.css                   # Responsive styling, themes, and animations
│   ├── script.js                    # Scratch canvas, animations, countdown, calendar, & audio logic
│   ├── font-portal.html             # Interactive 25-font typography studio & live previewer
│   ├── audio/
│   │   └── until-i-found-you.mp3    # Background music track
│   ├── fonts/
│   │   ├── fonts.css                # @font-face declarations for local .woff2 fonts
│   │   └── *.woff2                  # Self-hosted font files
│   └── images/
│       ├── bride.jpg                # Split backdrop photo (left/top)
│       ├── groom.jpg                # Split backdrop photo (right/bottom)
│       └── couple.jpg               # Revealed invitation backdrop photo
└── README.md
```

---

## Customization

All invitation details are centralized in [`Engagement/config.js`](Engagement/config.js) (`window.INVITATION_CONFIG`):

| Key | Description | Example |
| --- | --- | --- |
| `brideName` / `groomName` | Full names (first letters populate the scratch monogram & flying initials) | `"Meghana Suthraye"` |
| `date` | Display date string shown on the invitation card | `"Saturday, 2nd January 2027"` |
| `countdownDate` | Countdown & calendar target date (`YYYY-MM-DD`, IST) | `"2027-01-02"` |
| `time` | Display time & start time parsed for countdown/calendar | `"11:30 AM Onwards"` |
| `venueName` / `venueAddress` | Ceremony venue name and address | `"KGF Banquets"` / `"Bachupally, Hyderabad"` |
| `mapUrl` | Google Maps link (`http://` or `https://`; leave empty to hide button) | `"https://maps.app.goo.gl/..."` |
| `bridePhoto` / `groomPhoto` / `couplePhoto` | Relative paths to background images | `"images/bride.jpg"` |
| `bgBlurPx` | Background photo blur in pixels (clamped `0–10`) | `4` |
| `subtitle` / `title` / `message` | Invitation header copy and message body | `"Together with their families"` |
| `rsvpNote` | Optional footer note (leave `""` to hide) | `"Kindly bless us with your presence"` |
| `postcardLabel` | Postcard cover label | `"Engagement Invitation"` |
| `music` | `{ enabled, src, volume, fadeInSeconds, startOffsetSeconds }` | `src: "audio/until-i-found-you.mp3"` |

> **Note:** `Engagement/index.html` loads `Cormorant Garamond`, `Playfair Display`, `Alex Brush`, and `Plus Jakarta Sans` from Google Fonts and `temporal-polyfill` from `esm.sh` when online, while gracefully falling back to local system fonts and built-in IST countdown math when offline.

---

## Local Setup & Testing on Same Wi-Fi

No build tools or package installation are required. Serve the [`Engagement/`](Engagement/) directory over HTTP (recommended over opening `index.html` via `file://` so fonts, audio, and the `font-portal.html` live preview iframe work cleanly):

```bash
python3 -m http.server 8000 --bind 0.0.0.0 --directory Engagement
```

- **Main invitation:** `http://localhost:8000`
- **Font preview studio:** `http://localhost:8000/font-portal.html`
- **Mobile / other devices on the same Wi-Fi:** `http://<your-local-ip>:8000`
  - Find your local IP on Linux/macOS with `hostname -I` (or `ipconfig getifaddr en0` on macOS), and `ipconfig` on Windows.

*(You can also use any other static server such as VS Code Live Server or `npx serve Engagement`.)*

---

## Deployment (GitHub Pages)

This repository deploys automatically using GitHub Actions via [`.github/workflows/jekyll-gh-pages.yml`](.github/workflows/jekyll-gh-pages.yml).

### How the Workflow Works
- **Triggers:** Every push to `main`, or manually via **Actions → Run workflow** (`workflow_dispatch`).
- **Build job:** Checks out the repo, configures Pages (`actions/configure-pages@v5`), and uploads `./Engagement` directly (`actions/upload-pages-artifact@v3` with `path: ./Engagement`) without running Jekyll over the repository root.
- **Deploy job:** Publishes the uploaded artifact to the `github-pages` environment (`actions/deploy-pages@v5`).

### One-Time GitHub Setup
1. Push your changes to the `main` branch on GitHub (`kapil-suthraye/memo-engagement`).
2. In your GitHub repository, open **Settings → Pages → Build and deployment → Source** and select **GitHub Actions**.
3. Once the workflow completes in the **Actions** tab, your live site will be available at:
   - `https://kapil-suthraye.github.io/memo-engagement/`

### Troubleshooting Deployment
- **Seeing `README.md` instead of the website:**
  - Verify **Settings → Pages → Build and deployment → Source** is set to **GitHub Actions** (not **Deploy from a branch**, which renders the root `README.md` via Jekyll).
  - Verify [`.github/workflows/jekyll-gh-pages.yml`](.github/workflows/jekyll-gh-pages.yml) uploads `path: ./Engagement` directly and does not run `jekyll-build-pages` against `./`.

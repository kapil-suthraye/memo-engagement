# memo-engagement

Static engagement invitation web page (`Engagement/`).

## Run Locally & on Same Wi-Fi

```bash
python3 -m http.server 8000 --bind 0.0.0.0 --directory Engagement
```

Open `http://localhost:8000` locally, or `http://<your-local-ip>:8000` on other devices on the same Wi-Fi network.

## Deploy to GitHub Pages (Free URL)

This repository includes [`.github/workflows/jekyll-gh-pages.yml`](.github/workflows/jekyll-gh-pages.yml), which deploys the `Engagement/` folder to GitHub Pages on every push to `main`.

### One-time GitHub setup
1. Push your changes to the `main` branch on GitHub (`kapil-suthraye/memo-engagement`).
2. In your GitHub repository, go to **Settings → Pages → Build and deployment → Source** and select **GitHub Actions** (if not enabled automatically).
3. Your live site will be available at:
   `https://kapil-suthraye.github.io/memo-engagement/`

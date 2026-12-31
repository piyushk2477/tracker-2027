# 2027 tracker

A React website for daily habits, goals, rewards, money and notes. It installs on a phone like an app and works offline.

**Live site:** https://piyushk2477.github.io/tracker-2027/

## Run it on your computer

```bash
npm install
```

```bash
npm run dev
```

## Put it on GitHub Pages

1. Push this folder to a GitHub repository, on the `main` branch.
2. In the repository, open Settings > Pages and set Source to **GitHub Actions**.
3. Every push to `main` then tests, builds and publishes the site. If the first run failed before step 2, open Actions and run it again.

## Your data

Everything you enter stays in the browser you use. It is never sent to GitHub. Use Goals > Download backup to keep a copy or to move to another device.

## Where things are

- `src/lib/score.js`: targets, scoring and money sums (`npm test` checks them)
- `src/lib/store.js`: saving in the browser
- `src/pages`, `src/components`: the React pages and parts

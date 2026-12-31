# 2027 tracker

A React website for daily habits, goals, rewards, money and notes. It installs on a phone like an app and works offline.

## Run it on your computer

```bash
npm install
```

```bash
npm run dev
```

## Put it online

The site is hosted on Vercel, on its own address.

1. Sign in at https://vercel.com with GitHub and choose Add New > Project.
2. Import `tracker-2027` and press Deploy. The settings are found automatically.
3. Every push to `main` then updates the site.

## Your data

Everything you enter stays in the browser you use. It is never sent to GitHub. Use Goals > Download backup to keep a copy or to move to another device.

## Where things are

- `src/lib/score.js`: targets, scoring and money sums (`npm test` checks them)
- `src/lib/store.js`: saving in the browser
- `src/pages`, `src/components`: the React pages and parts

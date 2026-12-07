<div align="center">

# Simple Calculator

Everyday sums, done fast. Works offline and installs like an app.

[![Deploy](https://github.com/babatundeawo/simple-calculator/actions/workflows/deploy.yml/badge.svg)](https://github.com/babatundeawo/simple-calculator/actions/workflows/deploy.yml)

[Live site](https://babatundeawo.github.io/simple-calculator/) · [Report an issue](https://github.com/babatundeawo/simple-calculator/issues)

</div>

## About

A small, quick calculator for add, subtract, multiply and divide. Tactile keys, a paper-tape history, light and dark themes, and full keyboard support.

## Features

- Addition, subtraction, multiplication, division, percent, plus/minus, decimal and backspace
- Chained calculations and a clear "Can't divide by 0" message
- History tape saved on your device; tap a result to reuse it
- Copy the result with one tap
- Light and dark themes that follow your system and remember your choice
- Installable on Android, iPhone and desktop; works offline
- Keyboard support, visible focus, screen-reader announcements, reduced-motion support

## How to use it

Open the live site and tap the keys, or type on your keyboard: digits, `+ - * /`, `Enter`, `Backspace`, `Esc`. To install, use **Install app** in the header, or your browser's install option.

## Tech stack

Plain HTML, CSS and JavaScript. No frameworks, no third-party requests. Deployed with GitHub Actions to GitHub Pages.

## Project structure

```
index.html            App page
styles.css            Design tokens and styles
app.js                Calculator logic, history, install and update flow
theme.js              Applies the saved theme before first paint
sw.js                 Service worker (offline support)
manifest.webmanifest  Install settings
offline.html, 404.html
icons/                App icons and social image
docs/                 Notes for the site owner
.github/workflows/    Deployment
```

## Security

See the repository's security settings to report a vulnerability privately.

## License

No license has been chosen yet. Add a `LICENSE` file to set one.

Typography uses your device's system fonts. Icons are original artwork.

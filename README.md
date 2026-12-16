# Quiet Traffic Light · רמזור שקט

Digital Systems · Sapir Academic College · 2026 · Roy Drucker

[Open the project](https://roy3drucker.github.io/quiet-traffic-light/)

Two front-to-rear INMP441 microphones feed a Terasic DE10-Lite. Delaying the front channel and subtracting it from the rear channel attenuates sound coming from the lecturer. The display shows a visual cue for the row behind.

## Development

Use Node 24 and npm.

```sh
npm ci
npm run dev
```

Open the URL printed by Vite, normally http://localhost:5173/quiet-traffic-light/. Run `npm run build` for strict type checking and a production build. Run `npm run preview` to serve that build.

## Interaction

Scroll vertically or use the chapter buttons. Left and right follow the reading direction. The noise slider retains its own arrow keys. EN and HE switch languages. The hero supports pointer drag and pause. Narrow screens load the interactive scene on first interaction with the model. Reduced motion uses a vertical document and a static reference image.

The demo uses illustrative transitions at 35 and 70 on a 0–100 scale. It does not access a microphone. The reported −22 to −26 dB range comes from the project brief. The video slot awaits recorded footage.

## Hardware references

- [Terasic DE10-Lite](https://www.terasic.com.tw/cgi-bin/page/archive.pl?Language=English&No=1021)
- [Board photograph © Terasic](https://www.terasic.com.tw/attachment/archive/1021/image/DE10-Lite_45.jpg)
- [Board layout](https://iynk.tech/en/boards/de10-lite)

The WebGL model and its poster are visual approximations. Follow the JP1 wiring table for this project. Use pin 29 for 3.3 V. Pin 11 supplies 5 V and must not power these microphones.

## Deployment

In Settings → Pages, set Source to GitHub Actions. Every push to main builds and deploys dist. The Vite base is /quiet-traffic-light/.


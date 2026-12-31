# Quiet Traffic Light

A browser-based 3D electronics lab that shows how a noise-level indicator, the "quiet traffic light", responds to sound picked up by the computer's microphone.

[![Deploy](https://github.com/roy3drucker/quiet-traffic-light/actions/workflows/deploy.yml/badge.svg)](https://github.com/roy3drucker/quiet-traffic-light/actions/workflows/deploy.yml)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![Three.js](https://img.shields.io/badge/Three.js-r187-000000?logo=threedotjs&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

**[Open the live demo](https://roy3drucker.github.io/quiet-traffic-light/)**

![The lab view: a 3D model of the assembled system with the parts cabinet on the right](docs/images/lab-view.webp)

## About

Quiet Traffic Light (רמזור שקט, branded _ShhheKet_ in the app) is a Digital Systems course project by Roy Drucker at Sapir Academic College, 2026.

The app models the system as six parts: a Terasic DE10-Lite FPGA board, an MB-102 breadboard, two INMP441 microphones, a VGA monitor, Dupont jumper wires and a VGA cable. You can take the system apart and put it back together, then press Start and let the monitor react to the sound around you. A second tab shows the same system set up on the teacher's desk in a classroom.

The interface is in Hebrew and laid out right to left.

## Features

- **Interactive 3D model.** The lab opens fully assembled. Remove or add parts from the parts cabinet, clear the bench and rebuild it, or press Reset to restore the original setup.
- **Component-level wiring.** Connect or disconnect the jumper wires and the VGA cable by clicking two parts in the model or in the cabinet. Parts that depend on others can only be added once their dependencies are in place.
- **Movable parts.** Drag parts to move them, and the cables follow and reshape. Resize a selected part with the + / − buttons or the scroll wheel, drag the background to orbit the scene, and turn on auto-rotation.
- **Live sound metering.** Start asks for microphone access. The sound level is shown on a 0–100 meter, and a sensitivity slider adjusts the input gain.
- **Expressive monitor.** The monitor shows a face whose eyes follow the pointer. The sound level changes the eye color, the expression and a 21-segment waveform mouth.
- **Classroom view.** A second tab places the system on the teacher's desk. Clicking the classroom zooms in on the desk, and clicking again returns to the wide view.
- **2D fallback.** Browsers without WebGL get a 2D view built from images of the same parts, with the monitor face drawn on a canvas.
- **Local audio only.** Microphone data is processed in the browser with the Web Audio API. It is not stored or sent anywhere, and stopping or changing the wiring releases the microphone.

## How it works

```mermaid
flowchart LR
    Mic["Microphone<br/>(getUserMedia)"] --> Analyser["Web Audio<br/>AnalyserNode"]
    Analyser --> RMS["RMS level in dB<br/>+ sensitivity"]
    RMS --> Smooth["Smoothing<br/>(faster attack)"]
    Smooth --> State{"Thresholds with<br/>hysteresis"}
    State -->|below 35| Quiet["Quiet"]
    State -->|35 to 70| Medium["Medium noise"]
    State -->|70 and above| Loud["Loud noise"]
    Quiet --> Face["Monitor face<br/>and level meter"]
    Medium --> Face
    Loud --> Face
    Pointer["Pointer position"] --> Face
```

**Sound level.** Each frame, the analyser fills a buffer of time-domain samples and the app computes their RMS and converts it to decibels. The result is mapped to a relative 0–100 level, shifted by the sensitivity setting (50% by default). The level rises quickly and falls more slowly, which keeps speech readable.

**States.** The level is split into three states:

| State        | Rises at | Falls back below |
| ------------ | -------- | ---------------- |
| Quiet        | —        | —                |
| Medium noise | 35       | 29               |
| Loud noise   | 70       | 63               |

The lower falling thresholds add hysteresis, so the state does not flicker when the level sits near a boundary.

**Monitor face.** The eyes are green when quiet, amber for medium noise and red for loud noise, and the loud state adds angled brows. The mouth is a mirrored row of 21 curved segments: in silence only their outline is drawn, and as the level rises more segments light up and animate. The pupils follow the pointer even when the microphone is off.

**Scope.** The demo reads the browser's audio input and measures loudness only. It does not do directional detection with two physical microphones, and the wiring is represented at the component level rather than pin by pin.

## Tech stack

| Area    | Tools                                                            |
| ------- | ---------------------------------------------------------------- |
| UI      | React 19, TypeScript (strict), Phosphor Icons, Assistant font    |
| 3D      | Three.js, React Three Fiber, drei                                |
| Audio   | Web Audio API (`getUserMedia`, `AnalyserNode`)                   |
| Styling | CSS, Tailwind CSS 4 (Vite plugin)                                |
| Build   | Vite 8                                                           |
| Hosting | GitHub Pages, deployed by GitHub Actions on every push to `main` |

## Getting started

### Prerequisites

- Node.js 24
- npm

### Install and run

```sh
git clone https://github.com/roy3drucker/quiet-traffic-light.git
cd quiet-traffic-light
npm ci
npm run dev
```

Open the local URL printed by Vite. Microphone access requires `localhost` or HTTPS.

### Build and preview

```sh
npm run build     # type-checks with tsc, then builds to dist/
npm run preview   # serves the production build locally
```

The repository has no automated test suite. `npm run build` runs the TypeScript type check before bundling.

## Project structure

```
.
├── .github/workflows/deploy.yml   # Builds and publishes to GitHub Pages
├── docs/images/                   # Screenshots used in this README
├── public/
│   ├── images/                    # Part images for the cabinet and the 2D fallback
│   └── signal.svg                 # Favicon
├── src/
│   ├── main.tsx                   # App shell: tabs, parts cabinet, controls, sound meter
│   ├── Scene.tsx                  # React Three Fiber canvas, camera, orbit and picking
│   ├── model.ts                   # Procedural 3D models of the parts and flexible cables
│   ├── placement.ts               # Dragging parts and resizing them with the wheel
│   ├── CursorRig.tsx              # Tilts the rig toward the pointer
│   ├── usePointerGaze.ts          # Tracks the pointer outside React renders
│   ├── display.ts                 # Draws the monitor face and animates the gaze
│   ├── audio.ts                   # Microphone capture, level metering and state logic
│   ├── style.css                  # Layout and responsive styles
│   └── images/                    # Logo, classroom and organizer artwork
├── index.html
├── vite.config.ts
└── package.json
```

## Screenshots

| Classroom view                                                                           | Close-up of the teacher's desk                                                       |
| ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| ![Classroom view with the system on the teacher's desk](docs/images/classroom-view.webp) | ![Close-up of the system on the teacher's desk](docs/images/classroom-close-up.webp) |

## Course and credits

- Digital Systems course project, Sapir Academic College, 2026.
- Author: Roy Drucker.
- The DE10-Lite board model is based on [a photo by Terasic](https://www.terasic.com.tw/attachment/archive/1021/image/DE10-Lite_45.jpg).

## License

Released under the [MIT License](LICENSE).

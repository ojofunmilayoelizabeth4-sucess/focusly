# Focusly — Pomodoro Timer

Focusly is a clean, calming Pomodoro timer built to help you focus on one task at a time, take restorative breaks, and keep track of completed focus sessions.

The interface uses a warm off-white background, forest-green accents, a circular countdown ring, and responsive layouts for desktop, tablet, and mobile.

## Features

- **Three timer modes:** Focus (25 minutes), Short Break (5 minutes), and Long Break (15 minutes).
- **Start and pause:** Start a countdown, pause it, and resume from the remaining time.
- **Reset and skip:** Reset the selected mode or move to the next mode in the cycle.
- **Circular progress ring:** A live SVG progress indicator that reflects the remaining time.
- **Focus session tracking:** Completed focus sessions are counted and saved in browser `localStorage`.
- **Completion feedback:** A message appears when a timer reaches zero. The next timer does not start automatically.
- **Mode-specific reminders:** A small motivational reminder changes with the selected mode.
- **Keyboard shortcuts:** Use Space to start/pause and R to reset.
- **Responsive and accessible:** Semantic HTML, accessible button labels, visible focus states, and reduced-motion support.

## Technologies Used

- HTML5
- CSS3
- Vanilla JavaScript
- Browser `localStorage`
- SVG for the circular progress indicator

No frameworks, backend, database, external API, or API key is used. Google Fonts is an optional visual enhancement; the application remains functional if the font service is unavailable.

## How to Run

1. Download or clone this repository.
2. Keep all four project files together in the same folder.
3. Open `index.html` directly in a modern web browser.
4. Select a timer mode and click **Start focusing**.

No installation, build step, package manager, or API key is required.

## Project File Structure

```text
Focusly/
├── index.html
├── style.css
├── script.js
└── README.md
```

All files are located directly in the project root. There are no nested folders.

## Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| `Space` | Start or pause the timer |
| `R` | Reset the current timer |

Keyboard shortcuts are ignored while focus is inside a text input, textarea, select control, or editable content.

## Session Cycle

The Skip button follows this cycle:

1. Focus → Short Break
2. Short Break → Long Break
3. Long Break → Focus

A focus session is counted only when its timer reaches zero naturally. Pausing, resetting, or skipping does not increase the count.

## License

This project is available for personal learning and portfolio use.

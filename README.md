<div align="center">

# Tic Tac Toe

A polished browser version of the classic game, built with plain HTML, CSS and JavaScript.

**No framework, build step or runtime dependencies.**

[Live demo](https://luisteixeira8.github.io/tictactoe/) · [Run locally](#running-the-game) · [Features](#features) · [How the CPU works](#how-the-cpu-works) · [Controls](#controls)

</div>

## About the game

This project turns Tic Tac Toe into a small arcade-style experience. It includes two-player and CPU modes, three difficulty levels, original music, six visual themes, and responsive controls for keyboard, mouse and touch.

The interface, styles and game logic are kept in separate files and run directly in the browser. Open `index.html` or serve the repository with any static file server.

## Features

- Play against another person on the same device or challenge the CPU
- Choose between easy, medium and hard CPU difficulty
- Keep track of wins, draws, streaks and recent results during the session
- Pick one of six themes, from the menu or in the middle of a round
- Hear a different background song and set of sounds in each theme, with separate volumes for music and sounds
- Navigate the board with a keyboard, mouse or touchscreen
- Read how to play from the **?** button, in the menu or in the middle of a round
- Play comfortably on desktop, tablet and mobile screens
- Pause the menu animation, or reduce all animations through the operating system's motion preference

The game does not use cookies or analytics. It keeps two values in `localStorage`: the name of the chosen theme and the music and sound volumes. Scores and other settings reset when the page is reloaded.

## Running the game

The quickest option is to open `index.html` in a modern browser.

For a more representative local setup, start a small static server:

```bash
git clone https://github.com/luisteixeira8/tictactoe.git
cd tictactoe
python3 -m http.server 8000
```

Then visit [http://127.0.0.1:8000](http://127.0.0.1:8000).

There is nothing to install or build.

## Publishing with GitHub Pages

The repository includes a GitHub Actions workflow that publishes the site whenever a change is pushed to `main`. Only `index.html`, `favicon.svg` and `assets/` are published; add any new top-level file the site needs to the **Collect site files** step.

To enable the first deployment:

1. Make sure the repository is public when using GitHub Free.
2. Open **Settings → Pages** in the GitHub repository.
3. Under **Build and deployment**, select **GitHub Actions** as the source.
4. Push the project to `main`, or run **Deploy to GitHub Pages** manually from the **Actions** tab.

The site will be available at:

<https://luisteixeira8.github.io/tictactoe/>

No build command, package installation or paid hosting is required.

## Game modes

| Mode | X | O |
|---|---|---|
| Versus CPU | Player | Computer |
| Local duel | Player 1 | Player 2 |

The starting player alternates between rounds so that neither side always moves first.

### CPU difficulty

| Level | Behaviour |
|---|---|
| Easy | Chooses a random available cell |
| Medium | Mixes random choices with optimal moves |
| Hard | Uses minimax to choose the strongest move |

Easy mode also offers an optional hint for the player's next move.

## How the CPU works

Hard mode uses minimax to explore every possible continuation from the current board. A win scores positively, a loss scores negatively and a draw scores zero. The search also considers depth, so the CPU prefers quicker wins and delays unavoidable losses.

When several moves have the same score, the game chooses between them at random. This adds some variety without weakening the CPU's play. The hint available in easy mode uses a separate minimax evaluation from X's perspective.

## Controls

| Key | Action |
|---|---|
| `Tab` / `Shift + Tab` | Move between controls |
| Arrow keys | Move between board cells |
| `Enter` / `Space` | Place a mark or activate a control |
| `R` | Restart the current round |
| `Escape` | Close the open panel or return to the menu |

The board uses grid semantics and descriptive labels for screen readers. Turn updates are announced politely, while results use a separate assertive live region. Focus moves to the rematch button when a round ends.

## Themes

| Theme | Board | A win |
|---|---|---|
| Toy (default) | Tilted board with thick plastic pieces | The three pieces jump |
| Tile | Portuguese *azulejo* panel | The tiles light up one after another |
| Poster | Flat colour that changes with the turn | The pieces merge into one stripe |
| Notebook | Squared paper, pen and pencil | A hand-drawn stroke |
| Stars | Night sky with stars and planets | A constellation line |
| Console | Old handheld with a green screen | The cells blink in negative |

Changing theme keeps the round and the scores. Each theme loads its own typefaces from Google Fonts, with system fallbacks when the request is unavailable.

If `prefers-reduced-motion` is enabled, animations and transitions are cut to almost nothing.

## Music and sounds

Almost everything is generated at runtime with the Web Audio API. The exception is the Tile theme, which plays a recorded song and recorded guitar notes. The other songs were written for this game.

| Theme | Music | Placing a piece |
|---|---|---|
| Toy | Toy mallets over a bouncing bass | Plastic knocking on the board |
| Tile | "Fado de Jogo", a recorded instrumental that repeats | Ceramic tap and a guitar string |
| Poster | Funk bass, drums and short chords | Kick and clap for X, tom for O |
| Notebook | Slow electric piano with brushes | Pen strokes on paper |
| Stars | Long pads and glass notes with reverb | Glass chimes |
| Console | 8-bit melody, arpeggios and noise | Rising or falling beeps |

Browsers block sound until the first interaction, so the music starts with the first click or key press. It gets quieter while a result plays and stops when the tab is hidden.

The Tile audio is in `assets/js/tile-audio.js` (about 1.6 MB), which loads only when the theme needs it. The guitar notes come from [Spanish classical guitar](https://freepats.zenvoid.org/Guitar/acoustic-guitar.html) by FreePats, CC0 1.0.

## Project structure

```text
tictactoe/
├── .github/workflows/           # GitHub Pages deployment
├── assets/
│   ├── css/styles.css           # Layout and structure shared by all themes
│   ├── css/themes/              # One stylesheet per theme
│   ├── js/themes.js             # Theme list, pieces, switching and storage
│   ├── js/sound.js              # Songs, instruments and effects of each theme
│   ├── js/tile-audio.js         # Recorded song and guitar notes for the Tile theme
│   └── js/game.js               # Game logic, CPU and input
├── favicon.svg                  # Browser icon
├── index.html                   # Accessible page structure
└── README.md                    # Project overview
```

`game.js` is organised by responsibility inside an IIFE:

- game and session state
- move validation and result detection
- CPU strategies and minimax search
- rendering and accessibility labels
- animation triggers
- pointer, touch and keyboard input

## Browser support

The game targets current versions of Chrome, Edge, Firefox and Safari. It relies on modern browser features such as CSS Grid, custom properties, `:is()`, the Web Animations API and the Web Audio API.

## Customisation

### Adding a theme

1. Add an entry to `list` in `assets/js/themes.js` with its `id`, `name`, `fonts`, both pieces and a thumbnail. Pieces are SVG drawn in a 100 × 100 box.
2. Create `assets/css/themes/<id>.css`, scope every rule to `[data-theme="<id>"]` and set the colour, font and radius variables listed at the top of `styles.css`.
3. Link the stylesheet in `index.html`.
4. Add a song to `songs` and a set of effects to `fx` in `assets/js/sound.js`, both under the theme's `id`. Without them the theme has no music and uses the Toy sounds.

### Default theme

Change `DEFAULT_ID` in `assets/js/themes.js`.

### Default CPU difficulty

Change the initial value in the JavaScript state object:

```js
difficulty: 'medium'
```

Valid values are `easy`, `medium` and `hard`.

### Default volume

Keep the state value and range input in sync:

```js
volume: .85
```

```html
<input type="range" value="85">
```
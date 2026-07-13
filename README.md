<div align="center">

# ◼︎ TIC TAC TOE ◻︎

### A classic grid, rebuilt as a premium arcade experience.

**Pure HTML · CSS · JavaScript — no framework, no build step, no dependencies.**

[![HTML5](https://img.shields.io/badge/HTML5-semantic-E34F26?style=for-the-badge&logo=html5&logoColor=white)](./index.html)
[![CSS3](https://img.shields.io/badge/CSS3-motion%20system-1572B6?style=for-the-badge&logo=css3&logoColor=white)](./index.html)
[![JavaScript](https://img.shields.io/badge/JavaScript-vanilla-F7DF1E?style=for-the-badge&logo=javascript&logoColor=111)](./index.html)
[![Zero dependencies](https://img.shields.io/badge/dependencies-zero-CBFF54?style=for-the-badge)](#technical-profile)
[![Responsive](https://img.shields.io/badge/layout-responsive-FF6047?style=for-the-badge)](#responsive-design)

<br>

> Precision. Instinct. Play.

Tic Tac Toe is a small game treated like a real product: bold art direction, expressive motion, tactile sound, a strong light/dark theme system, and an opponent that ranges from forgiving to unbeatable.

[Play locally](#run-it-locally) · [Explore the features](#feature-map) · [Understand the AI](#cpu-intelligence) · [View the architecture](#architecture)

</div>

---

## At a glance

| | |
|---|---|
| **Experience** | Fast, tactile, replayable arcade Tic Tac Toe |
| **Modes** | Player vs CPU · Local player vs player |
| **CPU levels** | Easy · Medium · Hard |
| **Themes** | Warm dark mode · Editorial light mode |
| **Input** | Mouse · Touch · Keyboard |
| **Audio** | Procedural Web Audio with live volume control |
| **Storage** | Session-only state — no `localStorage` |
| **Runtime** | One standalone `index.html` file |

---

## The experience

```text
┌─────────────────────────────────────────────────────────────┐
│  TIC TAC TOE                                   ◖ VOL 85% ◗  │
│                                                             │
│           ┌───────────┬───────────┬───────────┐             │
│           │    TIC    │           │           │             │
│           ├───────────┼───────────┼───────────┤             │
│           │           │    TAC    │           │             │
│           ├───────────┼───────────┼───────────┤             │
│           │           │           │    TOE    │             │
│           └───────────┴───────────┴───────────┘             │
│                                                             │
│       VERSUS CPU                     LOCAL DUEL              │
│       Easy · Medium · Hard           Two players             │
└─────────────────────────────────────────────────────────────┘
```

The opening title becomes the game itself: grid lines draw into place while **TIC**, **TAC**, and **TOE** land across the winning diagonal. That principle continues throughout the interface—every transition explains state, rewards an action, or builds anticipation.

### Design principles

1. **The board is the emotional center.** Supporting UI stays compact so the 3×3 grid always carries the most visual weight.
2. **Motion communicates.** Turns, placements, wins, draws, restarts, and score changes have distinct animation signatures.
3. **Fast rematches beat long menus.** The result panel puts “One more” exactly where keyboard, mouse, and touch users need it.
4. **Sound supports touch.** Audio is short, positional, and procedural—never a looping distraction.
5. **Both themes are first-class.** Light mode is independently color-calibrated rather than mechanically inverted.

---

## Visual identity

The direction combines **premium minimal arcade**, **warm futurism**, and **controlled neo-retro details**.

### Core palette

| Token | Dark theme | Light theme | Purpose |
|---|---:|---:|---|
| Canvas | `#11110F` | `#F6F2E9` | Main environment |
| Primary text | `#F3F0E8` | `#171713` | High-emphasis copy |
| X / coral | `#FF6047` | `#ED4F39` | Player X, action, energy |
| O / acid | `#CBFF54` | `#7CA600` | Player O, focus, guidance |
| Surface | `#1A1A17` | `#E4DED1` | Panels and board frame |
| Cell | `#23231F` | `#FFFDF7` | Playable grid cells |

<table>
  <tr>
    <td align="center" bgcolor="#11110F"><br><strong><code>CANVAS</code></strong><br><br></td>
    <td align="center" bgcolor="#FF6047"><br><strong><code>X / ACTION</code></strong><br><br></td>
    <td align="center" bgcolor="#CBFF54"><br><strong><code>O / FOCUS</code></strong><br><br></td>
    <td align="center" bgcolor="#F6F2E9"><br><strong><code>LIGHT</code></strong><br><br></td>
  </tr>
</table>

### Typography

| Role | Typeface | Character |
|---|---|---|
| Hero title | **Orbitron** | Futuristic arcade display |
| Display UI | **Chakra Petch** | Angular, compact, technical |
| Functional UI | **IBM Plex Mono** | Precise retro-terminal rhythm |

Fonts are loaded through Google Fonts with durable system fallbacks. The game remains usable if the remote font request is unavailable.

### Surface language

- Rounded geometry without generic “floating card” composition
- Fine borders and restrained shadow layers
- Subtle procedural noise over the page
- Cursor-reactive illumination inside the board
- Soft radial ambient color rather than a generic blue-purple gradient
- Acid and coral used as semantic player identities, not decoration

---

## Feature map

### Game fundamentals

- Fully playable 3×3 Tic Tac Toe
- Accurate win and draw detection
- Animated horizontal, vertical, and diagonal winning lines
- Alternating round starter for a fairer session rhythm
- Instant rematch flow
- Manual round restart
- Session scoreboard for X, O, and draws
- Recent result history
- Consecutive-win streak tracking
- Short contextual status messages

### Modes

| Mode | Player X | Player O | Best for |
|---|---|---|---|
| **Versus CPU** | Human | Computer | Solo play and difficulty progression |
| **Local duel** | Player 1 | Player 2 | Two people sharing one screen |

### CPU levels

| Difficulty | Behaviour | Feel |
|---|---|---|
| **Easy** | Selects a random available cell | Forgiving and unpredictable |
| **Medium** | Mixes optimal and random choices | Competitive without being clinical |
| **Hard** | Uses a complete minimax search | Solid play that cannot be beaten |

Easy mode can optionally reveal a subtle recommended cell. The hint uses the same game-tree reasoning as the hard AI, but remains entirely opt-in.

### Theme system

- Dedicated dark and light palettes
- Theme-aware browser color
- Recalibrated X/O colors for light-background contrast
- Theme-specific surfaces, borders, shadows, and result panels
- Sun/moon icon state communicates the available switch
- No persistence: every fresh load starts from the authored default

### Procedural sound

Every effect is synthesized at runtime with the Web Audio API—there are no audio assets to download.

| Event | Sound signature |
|---|---|
| X placement | Dry transient, short low body, precise upper click |
| O placement | Rounded upward glide with a glassy overtone |
| UI action | Compact filtered tick |
| Start | Two-stage rising arcade cue |
| Restart | Quick upward sweep |
| Win | Layered bright arpeggio with a low foundation |
| Loss | Descending triangular phrase |
| Draw | Suspended neutral chord |
| Volume adjustment | Throttled two-note preview |

The audio chain includes dynamic compression to control peaks at high volume. A popover slider offers a range from `0%` to `100%`; zero acts as mute.

---

## Motion system

The animation vocabulary is deliberately short and responsive.

```mermaid
flowchart LR
    A[Menu idle] -->|Start duel| B[Board assembles]
    B -->|Hover / focus| C[Ghost mark preview]
    C -->|Place mark| D[Impact wave]
    D -->|No result| E[Turn handoff]
    E --> C
    D -->|Win| F[Winning cells rise]
    F --> G[Line draws]
    G --> H[Result panel + celebration]
    D -->|Draw| I[Board shake]
    I --> H
    H -->|One more| J[Staggered board restart]
    J --> C
```

### Motion signatures

- **Title:** grid lines draw, then words lock into a winning diagonal
- **Menu:** hero, panel, and mode controls arrive in a staggered sequence
- **Board entrance:** slight scale, lift, and rotation settle into place
- **Cell hover:** elevation, border response, and a translucent current-player preview
- **X placement:** two bars draw independently
- **O placement:** circular pop with overshoot
- **Placement impact:** expanding ring behind the mark
- **CPU thinking:** restrained breathing scale
- **Win:** winning cells lift in sequence, inactive cells recede, line draws over the board
- **Draw:** compact lateral shake with neutral result treatment
- **Score:** number and avatar bump together
- **Restart:** cells collapse and rebuild with a diagonal stagger
- **Result:** emblem, copy, and controls enter in separate beats

The `prefers-reduced-motion` media query collapses animation and transition durations for users who request less motion.

---

## CPU intelligence

Hard mode uses **minimax**, an exhaustive decision algorithm suitable for the small Tic Tac Toe state space.

```mermaid
flowchart TD
    A[Available CPU moves] --> B[Try move as O]
    B --> C{Terminal board?}
    C -->|O wins| D[Score: 10 - depth]
    C -->|X wins| E[Score: depth - 10]
    C -->|Draw| F[Score: 0]
    C -->|Continue| G[Simulate best X response]
    G --> H[Simulate best O response]
    H --> C
    D --> I[Choose highest score]
    E --> I
    F --> I
```

Depth is included in the score so the CPU prefers faster wins and delays unavoidable losses. Equivalent best moves are randomly selected, preventing every hard-mode round from opening identically.

The same engine is inverted for the optional easy-mode hint, where it evaluates the strongest move for X.

---

## Architecture

Everything lives in one standalone document while remaining logically separated.

```text
tictactoe/
├── index.html     # Markup, design system, motion, audio, AI, game state
└── README.md      # Project documentation
```

### Runtime layers

```mermaid
graph TB
    UI[Semantic HTML UI]
    DS[CSS design tokens]
    MOTION[CSS + Web Animations motion]
    STATE[Session game state]
    ENGINE[Rules and result evaluation]
    AI[Random strategy + minimax]
    AUDIO[Web Audio synthesis]

    UI --> STATE
    STATE --> ENGINE
    ENGINE --> AI
    STATE --> MOTION
    STATE --> AUDIO
    DS --> UI
    DS --> MOTION
```

### JavaScript responsibilities

| Area | Key responsibilities |
|---|---|
| State | Board values, current player, mode, difficulty, round, score, streak, history |
| Rules | Move validation, win-line detection, draw detection |
| AI | Easy randomness, medium mixed strategy, hard minimax |
| Rendering | Marks, ARIA labels, score, history, result states |
| Motion | Web Animations for dynamic score/turn moments; CSS classes for authored sequences |
| Audio | Oscillators, noise buffers, envelopes, stereo placement, compression |
| Input | Click, touch, arrow navigation, keyboard shortcuts |

### State lifecycle

```text
MENU
  └─ choose mode + difficulty
       └─ PLAYING
            ├─ human move
            ├─ optional CPU move
            ├─ WIN ────┐
            └─ DRAW ───┤
                       └─ RESULT → REMATCH → PLAYING
                                  └───────→ MENU
```

No global package, framework lifecycle, external state library, or persistence layer is required.

---

## Accessibility

The interface is designed to remain understandable without relying on color or pointer hover.

- Semantic buttons for every action and board cell
- `role="grid"` and `role="gridcell"` board semantics
- Dynamic row, column, occupancy, and player labels
- Polite live region for turn updates
- Assertive live region for game results
- Visible high-contrast focus ring
- Full keyboard navigation
- Comfortable touch targets
- Text labels accompany color-coded player states
- Dedicated reduced-motion handling
- Theme colors selected for strong foreground contrast
- Focus moves to the rematch action when a result appears

### Keyboard controls

| Key | Action |
|---|---|
| `Tab` / `Shift + Tab` | Move between interactive controls |
| Arrow keys | Navigate between board cells |
| `Enter` / `Space` | Place a mark or activate a control |
| `R` | Restart the current round |
| `Escape` | Close the volume panel or return to the menu |

---

## Responsive design

The layout is mobile-first in interaction behaviour and adapts structurally rather than only shrinking.

### Desktop

- Three-column game composition
- Score and session history on the left
- Large central board
- Context and hint controls on the right
- Cursor-reactive board illumination

### Tablet

- Secondary right panel collapses
- Board retains visual priority
- Score remains independently readable

### Mobile

- Game structure becomes a vertical sequence
- Round indicator moves above the board
- Scores become a compact three-column row
- Board fills the useful width without losing square geometry
- History becomes a horizontal strip
- Touch interaction never depends on hover
- Result panel stays above the safe-area inset

Additional rules support short mobile viewports where menu density must be reduced.

---

## Technical profile

### What it uses

- Semantic HTML5
- Modern CSS custom properties
- CSS Grid and Flexbox
- `clamp()` fluid sizing
- `color-mix()` theme effects
- CSS keyframes and transitions
- Web Animations API for state-specific motion
- Web Audio API for procedural sound
- Vanilla JavaScript modules-by-responsibility inside an IIFE

### What it deliberately avoids

- Frameworks
- Build tools
- Runtime packages
- Asset pipelines
- `localStorage`
- Cookies
- Analytics
- Audio files
- Image dependencies
- Unnecessary network requests beyond web fonts

---

## Run it locally

### Fastest option

Open `index.html` directly in a modern browser.

### Local server

Some browsers apply stricter policies to local files. A small static server gives the most representative experience.

```bash
git clone https://github.com/luisteixeira8/tictactoe.git
cd tictactoe
python3 -m http.server 8000
```

Then open:

```text
http://127.0.0.1:8000
```

No install or build command is needed.

---

## Browser support

The game targets current evergreen browsers with support for:

- CSS Grid
- CSS custom properties
- Web Audio API
- Web Animations API
- `color-mix()`
- `aspect-ratio`

System font fallbacks preserve usability if Google Fonts cannot be reached. Visual effects such as `backdrop-filter` enhance the presentation but are not required for gameplay.

---

## Customization guide

The design system lives at the top of `index.html`.

### Change player colors

```css
:root {
  --x: #ff6047;
  --o: #cbff54;
}
```

Remember to define appropriate light-mode variants under `[data-theme="light"]`.

### Change motion timing

```css
:root {
  --fast: 160ms;
  --mid: 360ms;
  --ease: cubic-bezier(.2, .8, .2, 1);
  --snap: cubic-bezier(.16, 1, .3, 1);
}
```

### Change the default CPU level

Update the initial `difficulty` field in the JavaScript state object:

```js
difficulty: 'medium'
```

Valid values are `easy`, `medium`, and `hard`.

### Adjust the default volume

Keep the state value and slider markup synchronized:

```js
volume: .85
```

```html
<input type="range" value="85">
```

---

## Quality checklist

- [x] Two complete play modes
- [x] Three CPU difficulty levels
- [x] Unbeatable hard AI
- [x] Animated winning line for all eight combinations
- [x] Distinct X and O placement motion
- [x] Win, loss, and draw signatures
- [x] Procedural sound system
- [x] Volume control and mute-at-zero
- [x] Light and dark themes
- [x] Keyboard navigation
- [x] Touch-friendly controls
- [x] Reduced-motion support
- [x] Responsive desktop, tablet, and mobile layouts
- [x] Zero runtime dependencies
- [x] Single-file application

---

## Future directions

Ideas that fit the existing product language without compromising its focused scope:

- Installable PWA support
- Optional custom player names
- Alternate visual palettes
- First-to-3 and first-to-5 match formats
- Shareable session summary
- Larger board variants with configurable win length
- Offline-bundled fonts
- Automated game-engine and accessibility tests
- GitHub Pages deployment workflow

---

## Contributing

Small, focused improvements are welcome.

1. Fork the repository.
2. Create a feature branch.
3. Keep the zero-build, dependency-light philosophy intact.
4. Test both themes and all input methods.
5. Verify mobile layouts and reduced motion.
6. Open a pull request describing the visual and behavioural impact.

When changing the AI or game rules, test all eight winning lines and both starting players.

---

## License

No license file has been added yet. Until one is provided, standard copyright rules apply.

---

<div align="center">

### Built around one rule:

## Make every move feel good.

`TIC` · `TAC` · `TOE`

</div>

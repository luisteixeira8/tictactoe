/* Loaded in <head> so the saved theme is applied before the first paint. */
window.Themes = (() => {
  'use strict';

  const STORAGE_KEY = 'tictactoe-theme';
  const DEFAULT_ID = 'toy';

  // Every piece is drawn in a 100 × 100 box.
  const toyPiece = (shape, side, top) => {
    // The board is tilted in CSS, so "up" on screen is (-1, -1) in here.
    const layers = Array.from({ length: 13 }, (_, i) => `<g transform="translate(${-i * 1.5} ${-i * 1.5})">${shape}</g>`);
    const lid = layers.pop();
    return `<g fill="none" stroke-width="25" stroke-linecap="round"><g stroke="${side}">${layers.join('')}</g><g stroke="${top}">${lid}</g></g>`;
  };

  const tileCorners = color => `<path fill="${color}" d="M0 0H23A23 23 0 0 1 0 23ZM100 0H77A23 23 0 0 0 100 23ZM0 100H23A23 23 0 0 0 0 77ZM100 100H77A23 23 0 0 1 100 77Z"/>`;
  const petals = [0, 90, 180, 270].map(a => `<path transform="rotate(${a} 50 50)" d="M50 50C25 47 17 34 19 19C34 17 47 25 50 50Z"/>`).join('');

  const pixels = rows => `<path fill="currentColor" shape-rendering="crispEdges" d="${rows.map((row, y) => [...row].map((on, x) => on === '1' ? `M${x * 12.5} ${y * 12.5}h12.6v12.6h-12.6z` : '').join('')).join('')}"/>`;

  const nest = (piece, x, y, size) => `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="0 0 100 100" overflow="visible">${piece}</svg>`;

  // Upright strokes here: the 45° turn of the board makes them read as an X.
  const toyX = toyPiece('<path d="M50 9V91M9 50H91"/>', '#9C1546', '#F0407A');
  const toyO = toyPiece('<circle cx="50" cy="50" r="32"/>', '#0C5A5E', '#1FA9A9');
  const tileX = `<rect width="100" height="100" fill="#1B43A6"/>${tileCorners('#F2B632')}<g fill="#FFFFFF">${petals}</g>`;
  const tileO = `<rect width="100" height="100" fill="#F2B632"/>${tileCorners('#1B43A6')}<g fill="none"><circle cx="50" cy="50" r="25" stroke="#1B43A6" stroke-width="21"/><circle cx="50" cy="50" r="25" stroke="#FFFFFF" stroke-width="12"/></g><circle cx="50" cy="50" r="6" fill="#1B43A6"/>`;
  const posterX = '<path d="M13 13L87 87M87 13L13 87" stroke="#161616" stroke-width="27" fill="none"/>';
  const posterO = '<circle cx="50" cy="50" r="33" stroke="#FFFFFF" stroke-width="27" fill="none"/>';
  const noteX = '<g fill="none" stroke="#2A3F9D" stroke-width="9" stroke-linecap="round"><path pathLength="1" d="M17 15C38 39 57 60 85 86"/><path pathLength="1" d="M84 14C62 35 41 63 16 85"/></g>';
  const noteO = '<path pathLength="1" fill="none" stroke="#C92F27" stroke-width="9" stroke-linecap="round" d="M58 14C29 9 12 33 15 59C20 84 51 93 72 79C93 62 91 28 67 17C58 13 50 14 43 18"/>';
  const starX = '<path transform="translate(50 50) rotate(45)" fill="#FFD977" d="M0 -55C5 -16 16 -5 55 0C16 5 5 16 0 55C-5 16 -16 5 -55 0C-16 -5 -5 -16 0 -55Z"/>';
  const starO = '<g fill="none"><circle cx="50" cy="50" r="27" stroke="#F58FB0" stroke-width="14"/><ellipse cx="50" cy="50" rx="50" ry="13" transform="rotate(-20 50 50)" stroke="#C3CBFA" stroke-width="3.5"/></g>';
  const pixelX = pixels(['11000011', '11100111', '01111110', '00111100', '00111100', '01111110', '11100111', '11000011']);
  const pixelO = pixels(['00111100', '01111110', '11100111', '11000011', '11000011', '11100111', '01111110', '00111100']);

  // Thumbnails are 120 × 80 and use fixed colours: each shows its own theme, whichever is active.
  const list = [
    {
      id: 'toy', name: 'Toy', fonts: 'Fredoka:wght@500;600',
      piece: { X: toyX, O: toyO },
      thumb: `<rect width="120" height="80" fill="#FFCB3D"/><g transform="matrix(.212 .127 -.212 .127 60 10)"><rect x="16" y="16" width="240" height="240" rx="18" fill="#B9ACDF"/><rect width="240" height="240" rx="18" fill="#D9D0F2"/><path fill="#FFFFFF" d="M8 8h108v108h-108zM124 8h108v108h-108zM8 124h108v108h-108zM124 124h108v108h-108z"/>${nest(toyX, 22, 22, 80)}${nest(toyO, 138, 22, 80)}${nest(toyX, 138, 138, 80)}</g>`
    },
    {
      id: 'tile', name: 'Tile', fonts: 'Young+Serif&family=Alegreya+Sans:wght@500;700',
      piece: { X: tileX, O: tileO },
      thumb: `<rect width="120" height="80" fill="#14317A"/>${nest(tileX, 1, 1, 38.5)}${nest(tileO, 40.7, 1, 38.5)}${nest(tileX, 80.5, 1, 38.5)}${nest(tileO, 1, 40.7, 38.5)}${nest(tileX, 40.7, 40.7, 38.5)}${nest(tileO, 80.5, 40.7, 38.5)}`
    },
    {
      id: 'poster', name: 'Poster', fonts: 'Bowlby+One&family=Archivo:wght@600;800',
      piece: { X: posterX, O: posterO },
      thumb: `<rect width="60" height="80" fill="#F0452F"/><rect x="60" width="60" height="80" fill="#2450E0"/>${nest(posterX, 8, 18, 44)}${nest(posterO, 68, 18, 44)}`
    },
    {
      id: 'notebook', name: 'Notebook', fonts: 'Caveat:wght@700&family=Patrick+Hand',
      wobble: true,
      piece: { X: noteX, O: noteO },
      thumb: `<rect width="120" height="80" fill="#FCFDFD"/><path fill="none" stroke="#C9DAEA" d="M0 10H120M0 25H120M0 40H120M0 55H120M0 70H120M15 0V80M30 0V80M45 0V80M60 0V80M75 0V80M90 0V80M105 0V80"/><path fill="none" stroke="#3B4148" stroke-width="2" stroke-linecap="round" d="M60 8C62 30 58 52 61 73"/>${nest(noteX, 12, 21, 38)}${nest(noteO, 70, 21, 38)}`
    },
    {
      id: 'stars', name: 'Stars', fonts: 'Marcellus&family=Figtree:wght@500;700',
      piece: { X: starX, O: starO },
      thumb: `<rect width="120" height="80" fill="#11163D"/><g fill="#A9B4F5"><circle cx="12" cy="14" r="1"/><circle cx="58" cy="10" r="1.3"/><circle cx="104" cy="16" r="1"/><circle cx="60" cy="66" r="1"/><circle cx="16" cy="68" r="1.2"/><circle cx="108" cy="62" r="1"/></g><path d="M34 40H86" stroke="#FFFFFF" stroke-dasharray="1 4" stroke-linecap="round"/>${nest(starX, 12, 20, 40)}${nest(starO, 68, 20, 40)}`
    },
    {
      id: 'console', name: 'Console', fonts: 'Press+Start+2P&family=VT323',
      piece: { X: pixelX, O: pixelO },
      thumb: `<rect width="120" height="80" fill="#D9D6CE"/><rect x="8" y="7" width="104" height="66" rx="5" fill="#4B4C5C"/><rect x="15" y="13" width="90" height="54" fill="#A6B84F"/><g color="#24330F">${nest(pixelX, 23, 25, 30)}${nest(pixelO, 67, 25, 30)}</g>`
    }
  ];

  const root = document.documentElement;
  const listeners = [];
  const loadedFonts = new Set();
  const find = id => list.find(theme => theme.id === id);

  function readSaved() {
    try { return localStorage.getItem(STORAGE_KEY); } catch { return null; }
  }
  function save(id) {
    try { localStorage.setItem(STORAGE_KEY, id); } catch { /* Storage blocked: the choice lasts until reload. */ }
  }
  function loadFonts(theme) {
    if (loadedFonts.has(theme.id)) return;
    loadedFonts.add(theme.id);
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = `https://fonts.googleapis.com/css2?family=${theme.fonts}&display=swap`;
    document.head.appendChild(link);
  }

  const api = {
    list,
    current: find(readSaved()) || find(DEFAULT_ID),
    set(id) {
      const theme = find(id);
      if (!theme || theme === api.current) return;
      api.current = theme;
      root.dataset.theme = theme.id;
      loadFonts(theme);
      save(theme.id);
      listeners.forEach(fn => fn(theme));
    },
    onChange(fn) { listeners.push(fn); },
    mark(symbol, still = false) {
      return `<span class="mark mark-${symbol.toLowerCase()}${still ? ' still' : ''}" aria-hidden="true"><svg viewBox="0 0 100 100">${api.current.piece[symbol]}</svg></span>`;
    }
  };

  root.dataset.theme = api.current.id;
  loadFonts(api.current);
  return api;
})();

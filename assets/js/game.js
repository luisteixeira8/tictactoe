(() => {
  'use strict';

  const WIN_LINES = [
    [0,1,2], [3,4,5], [6,7,8],
    [0,3,6], [1,4,7], [2,5,8],
    [0,4,8], [2,4,6]
  ];
  const LINE_POINTS = [
    [8,16.7,92,16.7], [8,50,92,50], [8,83.3,92,83.3],
    [16.7,8,16.7,92], [50,8,50,92], [83.3,8,83.3,92],
    [10,10,90,90], [90,10,10,90]
  ];
  const COPY = {
    x: ['Your turn — close the line', 'See the space. Take it.', 'One X changes everything.', 'The line is waiting for you.'],
    oCpu: ['CPU is calculating…', 'The machine found an angle…', 'Silence. The CPU is thinking.'],
    oLocal: ['Player O — your move', 'O enters the arena.', 'The board is yours.'],
    win: ['Perfect line.', 'Three. Clean. Unstoppable.', 'Checkmate, squared.', 'That was surgical.'],
    lose: ['The machine takes this one.', 'Close. It left a crack.', 'Breathe. The next one is yours.'],
    draw: ['Perfect equilibrium.', 'Nobody gave up a pixel.', 'Board locked. Another?']
  };
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];

  const el = {
    menu: $('#menuScreen'), game: $('#gameScreen'), board: $('#board'), shell: $('#boardShell'),
    cells: $$('#board .cell'), winLine: $('#winLine'), result: $('#resultCard'), particles: $('#particles'),
    dock: $('#dock'), tallyX: $('#tallyX'), tallyO: $('#tallyO'),
    turn: $('#turnStatus'), turnCopy: $('#turnCopy'), badge: $('#modeBadge'), round: $('#roundNumber'),
    scoreX: $('#scoreX'), scoreO: $('#scoreO'), scoreD: $('#scoreDraw'), history: $('#history'),
    cardX: $('#scoreCardX'), cardO: $('#scoreCardO'), streakX: $('#streakX'), streakO: $('#streakO'),
    nameX: $('#nameX'), nameO: $('#nameO'), hintLabel: $('#hintLabel'), hint: $('#hintToggle'),
    resultTitle: $('#resultTitle'), resultKicker: $('#resultKicker'), resultEmblem: $('#resultEmblem'),
    announcer: $('#announcer')
  };

  const state = {
    board: Array(9).fill(''), current: 'X', active: false, thinking: false,
    mode: 'cpu', difficulty: 'medium', round: 1, starter: 'X',
    scores: { X: 0, O: 0, D: 0 }, streaks: { X: 0, O: 0 }, history: [],
    result: null,
    aiTimer: null, resetTimer: null, resultTimer: null
  };

  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const cellName = i => `Row ${Math.floor(i/3)+1}, column ${i%3+1}`;

  const audio = window.Sound;

  function clearTimers() { clearTimeout(state.aiTimer); clearTimeout(state.resetTimer); clearTimeout(state.resultTimer); }

  function hideResult() { el.result.classList.remove('show'); el.dock.classList.remove('has-result'); }

  // Themes read data-turn; the browser bar follows the page background.
  function setTurn(turn) {
    document.documentElement.dataset.turn = turn;
    $('meta[name="theme-color"]').content = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();
  }

  function setScreen(name) {
    hideResult();
    el.menu.classList.toggle('active', name === 'menu');
    el.game.classList.toggle('active', name === 'game');
    document.body.dataset.screen = name;
    if (name === 'menu') playDemo(); else stopDemo();
  }

  function startGame() {
    clearTimers();
    state.round = 1; state.starter = 'X'; state.scores = { X:0, O:0, D:0 };
    state.streaks = { X:0, O:0 }; state.history = [];
    el.nameX.textContent = state.mode === 'cpu' ? 'You' : 'Player 1';
    el.nameO.textContent = state.mode === 'cpu' ? 'CPU' : 'Player 2';
    el.badge.textContent = state.mode === 'cpu' ? `CPU · ${labelLevel(state.difficulty)}` : 'LOCAL DUEL';
    el.hintLabel.classList.toggle('hidden', state.mode !== 'cpu' || state.difficulty !== 'easy');
    el.hint.checked = false;
    updateScores(); setScreen('game'); newRound(false);
    setTimeout(() => el.cells[0].focus({ preventScroll: true }), 400);
  }

  function newRound(animate = true) {
    clearTimers(); hideResult(); el.winLine.classList.remove('show'); state.result = null;
    const reset = () => {
      state.board.fill(''); state.current = state.starter; state.active = true; state.thinking = false;
      el.cells.forEach((cell, i) => {
        cell.className = 'cell'; cell.style.setProperty('--i', i);
        cell.setAttribute('aria-label', `${cellName(i)}, empty`);
      });
      el.board.classList.remove('restart-out'); el.board.classList.add('restart-in');
      setTimeout(() => el.board.classList.remove('restart-in'), 650);
      lockCells(false); updateHUD(); maybeHint();
      if (state.mode === 'cpu' && state.current === 'O') cpuTurn();
    };
    if (animate) {
      el.board.classList.add('restart-out');
      state.resetTimer = setTimeout(reset, 310);
    } else reset();
  }

  function resetRound() {
    if (!el.game.classList.contains('active')) return;
    state.active = false; audio.restart(); newRound(true);
  }

  function makeMove(index, mark = state.current) {
    if (!state.active || state.thinking || state.board[index]) return false;
    state.board[index] = mark;
    const cell = el.cells[index];
    cell.classList.remove('recommended'); cell.classList.add('filled');
    cell.innerHTML = Themes.mark(mark); cell.setAttribute('aria-disabled', 'true');
    cell.setAttribute('aria-label', `${cellName(index)}, ${mark}`);
    audio.place(mark);
    const result = evaluate(state.board);
    if (result) { finishRound(result); return true; }
    state.current = mark === 'X' ? 'O' : 'X'; updateHUD();
    if (state.mode === 'cpu' && state.current === 'O') cpuTurn(); else maybeHint();
    return true;
  }

  // aria-disabled instead of disabled keeps keyboard focus on the board.
  function lockCells(locked) {
    el.cells.forEach((cell, i) => cell.setAttribute('aria-disabled', String(locked || Boolean(state.board[i]))));
  }

  // Empty cells carry a faint copy of the piece about to be played.
  function drawGhosts() {
    el.cells.forEach((cell, i) => {
      if (!state.board[i]) cell.innerHTML = `<span class="ghost">${Themes.mark(state.current, true)}</span>`;
    });
  }

  function redrawPieces() {
    el.cells.forEach((cell, i) => { if (state.board[i]) cell.innerHTML = Themes.mark(state.board[i], true); });
    drawGhosts();
    if (state.result?.line) drawWinLine(state.result.lineIndex);
    setTurn(document.documentElement.dataset.turn);
  }

  function evaluate(board) {
    for (let i = 0; i < WIN_LINES.length; i++) {
      const [a,b,c] = WIN_LINES[i];
      if (board[a] && board[a] === board[b] && board[a] === board[c]) return { winner: board[a], line: WIN_LINES[i], lineIndex: i };
    }
    return board.every(Boolean) ? { winner: 'D' } : null;
  }

  function finishRound(result) {
    state.active = false; state.thinking = false; el.board.classList.remove('thinking');
    state.result = result; lockCells(true); setTurn(result.winner);
    state.scores[result.winner]++;
    if (result.winner === 'D') { state.streaks.X = 0; state.streaks.O = 0; }
    else { state.streaks[result.winner]++; state.streaks[result.winner === 'X' ? 'O' : 'X'] = 0; }
    state.history.unshift(result.winner); state.history = state.history.slice(0, 6);
    updateScores(result.winner);

    if (result.winner !== 'D') {
      result.line.forEach((idx, i) => {
        el.cells[idx].classList.add('winner'); el.cells[idx].style.setProperty('--delay', `${i * 110}ms`);
      });
      el.cells.filter((_, i) => !result.line.includes(i)).forEach(c => c.classList.add('loser'));
      drawWinLine(result.lineIndex);
      const humanWin = state.mode === 'local' || result.winner === 'X';
      if (humanWin) { audio.win(); burst(result.winner); } else audio.lose();
      showResult(result.winner, humanWin);
    } else {
      el.shell.classList.add('shake'); setTimeout(() => el.shell.classList.remove('shake'), 450);
      audio.draw(); showResult('D', false);
    }
    state.starter = state.starter === 'X' ? 'O' : 'X';
  }

  function showResult(winner, positive) {
    const isDraw = winner === 'D';
    const title = isDraw ? pick(COPY.draw) : (state.mode === 'cpu' && winner === 'O' ? pick(COPY.lose) : pick(COPY.win));
    const streak = state.streaks[winner];
    el.resultEmblem.textContent = isDraw ? '—' : winner;
    el.resultKicker.textContent = isDraw ? 'Nobody owns this round' : winText(winner) + (streak > 1 ? ` · ${streak} in a row` : '');
    el.resultTitle.textContent = title;
    el.turnCopy.textContent = isDraw ? 'Draw' : winText(winner);
    el.announcer.textContent = isDraw ? `Draw. ${title}` : `${winText(winner)}. ${title}`;
    el.result.dataset.winner = winner;
    state.resultTimer = setTimeout(() => {
      el.result.classList.add('show'); el.dock.classList.add('has-result');
      $('#playAgainBtn').focus({ preventScroll: true });
      el.dock.scrollIntoView({ block: 'nearest' });
    }, isDraw ? 260 : 820);
  }

  function nextRound() {
    state.round++; el.round.textContent = String(state.round).padStart(2,'0');
    if (!calm.matches) el.round.animate([{transform:'translateY(0)',opacity:1},{transform:'translateY(-12px) rotate(-5deg)',opacity:0},{transform:'translateY(10px) rotate(4deg)',opacity:0},{transform:'translateY(0)',opacity:1}], {duration:520,easing:'cubic-bezier(.16,1,.3,1)'});
    audio.restart(); newRound(true);
  }

  function cpuTurn() {
    state.thinking = true; updateHUD(); el.board.classList.add('thinking'); lockCells(true);
    state.aiTimer = setTimeout(() => {
      if (!state.active) return;
      const move = chooseCpuMove(); state.thinking = false; el.board.classList.remove('thinking');
      lockCells(false);
      makeMove(move, 'O');
    }, 420 + Math.random()*360);
  }

  function chooseCpuMove() {
    const empty = state.board.map((v,i) => v ? null : i).filter(v => v !== null);
    if (state.difficulty === 'easy') return pick(empty);
    if (state.difficulty === 'medium' && Math.random() < .38) return pick(empty);
    return bestMove(state.board, 'O');
  }

  function bestMove(board, player) {
    let bestScore = -Infinity, moves = [];
    board.forEach((v,i) => {
      if (!v) {
        board[i] = player;
        const score = minimax(board, false, 0);
        board[i] = '';
        if (score > bestScore) { bestScore = score; moves = [i]; }
        else if (score === bestScore) moves.push(i);
      }
    });
    return pick(moves);
  }

  function minimax(board, maximizing, depth) {
    const result = evaluate(board);
    if (result) return result.winner === 'O' ? 10-depth : result.winner === 'X' ? depth-10 : 0;
    if (maximizing) {
      let best = -Infinity;
      board.forEach((v,i) => { if (!v) { board[i]='O'; best=Math.max(best,minimax(board,false,depth+1)); board[i]=''; } });
      return best;
    }
    let best = Infinity;
    board.forEach((v,i) => { if (!v) { board[i]='X'; best=Math.min(best,minimax(board,true,depth+1)); board[i]=''; } });
    return best;
  }

  function maybeHint() {
    el.cells.forEach(c => c.classList.remove('recommended'));
    if (!state.active || state.mode !== 'cpu' || state.difficulty !== 'easy' || !el.hint.checked || state.current !== 'X') return;
    const hint = bestHumanMove();
    if (hint !== undefined) el.cells[hint].classList.add('recommended');
  }

  function bestHumanMove() {
    let bestScore = -Infinity, choice;
    state.board.forEach((v,i) => {
      if (!v) { state.board[i]='X'; const score = minimaxForX(state.board,false,0); state.board[i]=''; if (score > bestScore) { bestScore=score; choice=i; } }
    });
    return choice;
  }
  function minimaxForX(board, maximizing, depth) {
    const result=evaluate(board); if(result) return result.winner==='X'?10-depth:result.winner==='O'?depth-10:0;
    let best=maximizing?-Infinity:Infinity;
    board.forEach((v,i)=>{ if(!v){ board[i]=maximizing?'X':'O'; const score=minimaxForX(board,!maximizing,depth+1); board[i]=''; best=maximizing?Math.max(best,score):Math.min(best,score); }});
    return best;
  }

  function updateHUD() {
    const cpuThinking = state.mode === 'cpu' && state.current === 'O';
    el.turn.style.setProperty('--turn-color', state.current === 'X' ? 'var(--x)' : 'var(--o)');
    el.turnCopy.textContent = state.current === 'X' ? pick(COPY.x) : pick(cpuThinking ? COPY.oCpu : COPY.oLocal);
    el.cardX.classList.toggle('active', state.active && state.current === 'X');
    el.cardO.classList.toggle('active', state.active && state.current === 'O');
    setTurn(state.current); drawGhosts();
    if (!calm.matches) el.turnCopy.animate([{opacity:0,transform:'translateY(5px)'},{opacity:1,transform:'translateY(0)'}], {duration:300,easing:'cubic-bezier(.16,1,.3,1)'});
  }

  function updateScores(winner) {
    el.scoreX.textContent = state.scores.X; el.scoreO.textContent = state.scores.O; el.scoreD.textContent = state.scores.D;
    el.tallyX.innerHTML = tally(state.scores.X); el.tallyO.innerHTML = tally(state.scores.O);
    el.round.textContent = String(state.round).padStart(2,'0');
    el.streakX.textContent = streakText(state.streaks.X); el.streakO.textContent = streakText(state.streaks.O);
    el.streakX.classList.toggle('hot', state.streaks.X >= 2); el.streakO.classList.toggle('hot', state.streaks.O >= 2);
    el.history.innerHTML = state.history.map(r => `<span class="history-chip ${r.toLowerCase()}" role="img" aria-label="${r === 'D' ? 'Draw' : winText(r)}">${r === 'D' ? '—' : r}</span>`).join('');
    if (winner) {
      const card = winner === 'X' ? el.cardX : winner === 'O' ? el.cardO : $('.score-draw');
      card.classList.remove('bump'); void card.offsetWidth; card.classList.add('bump');
      setTimeout(() => card.classList.remove('bump'), 700);
    }
  }

  // Strokes in groups of five, shown by the notebook theme. Past ten, the number takes over.
  function tally(n) { return n > 10 ? '' : Array.from({ length: Math.ceil(n / 5) }, (_, g) => `<span>${'<i></i>'.repeat(Math.min(5, n - g * 5))}</span>`).join(''); }
  function winText(mark) { const name = playerName(mark); return `${name} ${name === 'You' ? 'win' : 'wins'}`; }
  function streakText(n) { return n >= 3 ? `${n} straight, on fire` : n === 2 ? '2 straight, gaining pulse' : n === 1 ? '1 win, warming up' : 'Waiting for a spark'; }
  function playerName(mark) { if (state.mode === 'cpu') return mark === 'X' ? 'You' : 'CPU'; return mark === 'X' ? 'Player 1' : 'Player 2'; }
  function labelLevel(level) { return ({easy:'EASY',medium:'MEDIUM',hard:'HARD'})[level]; }

  // The menu board plays scripted games one after another. X always wins, because the page colours follow X in the menu.
  // With reduced motion, or a theme change while paused, it shows one finished game and stays still.
  const DEMO_GAMES = [[4,0,2,6,3,8,5], [0,4,6,2,3], [4,1,0,8,6,3,2], [0,4,8,2,6,3,7], [8,4,2,6,5]];
  const DEMO_MOVE = 620, DEMO_REST = 3400;
  const demo = { board: $('#heroBoard'), cells: $$('#heroBoard .cell'), line: $('#heroBoard .win-line'), title: $('#menuTitle'), timers: [], next: 0, paused: false };
  demo.cells.forEach((cell, i) => cell.style.setProperty('--i', i));

  function stopDemo() { demo.timers.forEach(clearTimeout); demo.timers = []; }

  function playDemo() {
    stopDemo();
    const still = calm.matches || demo.paused;
    const moves = DEMO_GAMES[demo.next++ % DEMO_GAMES.length], board = Array(9).fill('');
    const later = (fn, ms) => demo.timers.push(setTimeout(fn, ms));
    demo.line.classList.remove('show'); demo.title.classList.remove('cheer');
    demo.board.classList.remove('restart-out'); demo.board.classList.add('restart-in');
    later(() => demo.board.classList.remove('restart-in'), 600);
    demo.cells.forEach(cell => { cell.className = 'cell'; cell.innerHTML = ''; });
    const place = (index, turn) => {
      board[index] = turn % 2 ? 'O' : 'X';
      demo.cells[index].innerHTML = Themes.mark(board[index], still);
      demo.cells[index].classList.add('filled');
      const result = evaluate(board);
      if (!result) return;
      demo.cells.forEach((cell, i) => {
        const step = result.line.indexOf(i);
        cell.classList.add(step < 0 ? 'loser' : 'winner');
        cell.style.setProperty('--delay', `${Math.max(0, step) * 110}ms`);
      });
      drawWinLine(result.lineIndex, demo.line);
      if (still) return;
      demo.title.classList.add('cheer');
      later(() => { demo.line.classList.remove('show'); demo.board.classList.add('restart-out'); }, DEMO_REST);
      later(playDemo, DEMO_REST + 340);
    };
    moves.forEach((index, turn) => {
      if (still) place(index, turn);
      else later(() => place(index, turn), 700 + turn * DEMO_MOVE);
    });
  }

  function drawWinLine(index, svg = el.winLine) {
    const [x1,y1,x2,y2] = LINE_POINTS[index], path = $('path', svg);
    const curve = Themes.current.wobble ? `C${x1+(x2-x1)*.3+2} ${y1+(y2-y1)*.3-2.5} ${x1+(x2-x1)*.7-2} ${y1+(y2-y1)*.7+2.5} ${x2} ${y2}` : `L${x2} ${y2}`;
    path.setAttribute('d', `M${x1} ${y1}${curve}`); svg.classList.add('show');
  }

  function burst(mark) {
    if (calm.matches) return;
    const colors = mark === 'X' ? ['var(--x)','var(--o)','var(--text)'] : ['var(--o)','var(--x)','var(--text)'];
    for (let i=0;i<28;i++) {
      const p=document.createElement('i'); p.className='confetti'; p.style.setProperty('--c',pick(colors));
      const angle=(Math.PI*2*i/28)+(Math.random()*.35), distance=100+Math.random()*220;
      p.style.setProperty('--dx',`${Math.cos(angle)*distance}px`); p.style.setProperty('--dy',`${Math.sin(angle)*distance-80}px`);
      p.style.setProperty('--rot',`${Math.random()*720-360}deg`); el.particles.appendChild(p); setTimeout(()=>p.remove(),1000);
    }
  }

  function createAmbient() {
    const wrap=$('#ambient');
    for(let i=0;i<14;i++) { const p=document.createElement('i'); p.className='ambient'; p.style.setProperty('--left',`${Math.random()*100}%`); p.style.setProperty('--top',`${Math.random()*100}%`); p.style.setProperty('--speed',`${4+Math.random()*6}s`); p.style.setProperty('--drift',`${Math.random()*50-25}px`); p.style.width=p.style.height=`${3+Math.random()*6}px`; wrap.appendChild(p); }
  }

  function goMenu() { clearTimers(); state.active=false; el.board.classList.remove('thinking'); audio.click(); setTurn('X'); setScreen('menu'); }

  $$('.mode-card').forEach(btn => btn.addEventListener('click', () => {
    audio.click(); state.mode=btn.dataset.mode;
    $$('.mode-card').forEach(b => { const on=b===btn; b.classList.toggle('active',on); b.setAttribute('aria-checked',on); });
    $('#difficultyWrap').classList.toggle('hidden',state.mode!=='cpu');
  }));
  $$('.segment').forEach(btn => btn.addEventListener('click', () => {
    audio.click(); state.difficulty=btn.dataset.level;
    $$('.segment').forEach(b=>{const on=b===btn;b.classList.toggle('active',on);b.setAttribute('aria-checked',on);});
  }));
  el.cells.forEach(cell => cell.addEventListener('click', () => makeMove(Number(cell.dataset.index))));
  el.board.addEventListener('keydown', e => {
    const current=Number(document.activeElement?.dataset?.index); if(Number.isNaN(current)) return;
    const moves={ArrowLeft:-1,ArrowRight:1,ArrowUp:-3,ArrowDown:3}; if(!(e.key in moves)) return;
    e.preventDefault(); let next=current+moves[e.key];
    if(e.key==='ArrowLeft'&&current%3===0) next=current+2; if(e.key==='ArrowRight'&&current%3===2) next=current-2;
    if(next<0) next+=9; if(next>8) next-=9; el.cells[next].focus();
  });
  [$('#startBtn'), $('#heroShell')].forEach(target => target.addEventListener('click',()=>{audio.start();startGame();}));
  $('#restartBtn').addEventListener('click',resetRound); $('#playAgainBtn').addEventListener('click',nextRound);
  $('#menuBtn').addEventListener('click',goMenu); $('#resultMenuBtn').addEventListener('click',goMenu); $('#brandBtn').addEventListener('click',goMenu);
  el.hint.addEventListener('change',()=>{audio.click();maybeHint();});
  const soundBtn = $('#soundBtn'), volumePanel = $('#volumePanel'), sliders = $$('.volume-slider');
  function syncVolume() {
    sliders.forEach(slider => {
      const percent = Math.round(audio.level(slider.name) * 100);
      slider.value = percent; $(`output[for="${slider.id}"]`).textContent = percent ? `${percent}%` : 'Off';
    });
    const silent = sliders.every(slider => !audio.level(slider.name));
    $('.sound-on',soundBtn).classList.toggle('hidden', silent); $('.sound-off',soundBtn).classList.toggle('hidden', !silent);
    soundBtn.setAttribute('aria-label', silent ? 'Music and sounds are off. Adjust' : 'Adjust music and sounds');
  }
  sliders.forEach(slider => slider.addEventListener('input', () => {
    audio.setLevel(slider.name, slider.value / 100); syncVolume();
    if (slider.name === 'effects') audio.preview();
  }));
  syncVolume();

  function buildPicker(picker) {
    const name = `theme-${picker.dataset.picker}`;
    picker.insertAdjacentHTML('beforeend', `<div class="theme-grid">${Themes.list.map(theme => `
      <label class="theme-option"><input class="sr-only" type="radio" name="${name}" value="${theme.id}">
      <svg class="theme-thumb" viewBox="0 0 120 80" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${theme.thumb}</svg><span class="theme-name">${theme.name}</span></label>`).join('')}</div>`);
    picker.addEventListener('change', e => { Themes.set(e.target.value); audio.click(); });
  }
  function syncPickers() {
    $$('.theme-option input').forEach(input => { input.checked = input.value === Themes.current.id; });
    $('#themeName').textContent = Themes.current.name;
  }

  const popovers = [
    { btn: soundBtn, panel: volumePanel, focus: () => sliders[0] },
    { btn: $('#themeBtn'), panel: $('#themePanel'), focus: () => $('#themePanel input:checked') }
  ];
  function togglePopover(target, open) {
    popovers.forEach(p => {
      const on = p === target && open;
      p.panel.classList.toggle('show', on); p.btn.setAttribute('aria-expanded', on);
    });
  }
  popovers.forEach(p => {
    p.btn.addEventListener('click', e => {
      e.stopPropagation(); const open = !p.panel.classList.contains('show');
      togglePopover(p, open);
      if (open) { setTimeout(() => p.focus().focus(), 80); audio.click(); }
    });
    p.panel.addEventListener('click', e => e.stopPropagation());
  });
  document.addEventListener('click', () => togglePopover(null, false));
  const help = $('#helpDialog');
  $$('[data-help]').forEach(btn => btn.addEventListener('click', () => { audio.click(); help.showModal(); help.scrollTop = 0; }));
  $('#helpClose').addEventListener('click', () => { audio.click(); help.close(); });
  // The body fills the dialog, so a click on the dialog itself is on the backdrop.
  help.addEventListener('click', e => { if (e.target === help) help.close(); });

  document.addEventListener('keydown', e => {
    if (help.open) return;
    const openPopover = popovers.find(p => p.panel.classList.contains('show'));
    if (e.key === 'Escape' && openPopover) { togglePopover(null, false); openPopover.btn.focus(); return; }
    if(e.key==='Escape'&&el.game.classList.contains('active')) goMenu();
    if(e.key.toLowerCase()==='r'&&el.game.classList.contains('active')&&!e.metaKey&&!e.ctrlKey) resetRound();
  });

  $('#pauseBtn').addEventListener('click', e => {
    demo.paused = !demo.paused; audio.click();
    document.body.toggleAttribute('data-paused', demo.paused);
    const btn = e.currentTarget;
    btn.setAttribute('aria-label', demo.paused ? 'Play the board animation' : 'Pause the board animation');
    $('.when-playing', btn).classList.toggle('hidden', demo.paused); $('.when-paused', btn).classList.toggle('hidden', !demo.paused);
    // Pausing freezes the game where it is, unless the board is being cleared.
    if (!demo.paused || demo.board.classList.contains('restart-out')) playDemo(); else stopDemo();
  });
  document.addEventListener('visibilitychange', () => {
    if (demo.paused) return;
    if (document.hidden) stopDemo(); else if (document.body.dataset.screen === 'menu') playDemo();
  });

  $$('.theme-picker').forEach(buildPicker); syncPickers();
  Themes.onChange(() => {
    syncPickers(); redrawPieces();
    if (document.body.dataset.screen === 'menu') playDemo();
  });
  createAmbient(); updateScores(); updateHUD(); playDemo();
})();

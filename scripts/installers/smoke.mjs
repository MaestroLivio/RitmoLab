// Smoke test for the actual packaged renderer and its offline assets.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';

const browser = process.argv[2] === '--browser';
const binary = browser ? process.argv[3] : process.argv[2] || (process.platform === 'darwin'
  ? '.build/electron/dist/mac-arm64/RitmoLab.app/Contents/MacOS/RitmoLab'
  : '.build/electron/dist/win-unpacked/RitmoLab.exe');
const profile = mkdtempSync(join(tmpdir(), 'ritmolab-smoke-'));
const listener = createServer();
await new Promise(resolve => listener.listen(0, '127.0.0.1', resolve));
const port = listener.address().port;
await new Promise(resolve => listener.close(resolve));
const child = spawn(resolve(binary), [`--remote-debugging-port=${port}`, `--user-data-dir=${profile}`,
  '--disable-background-networking', '--autoplay-policy=no-user-gesture-required',
  // A runner can open the window behind other windows: without these the
  // renderer stops drawing and animations frames, and timed taps arrive late.
  '--disable-background-timer-throttling', '--disable-renderer-backgrounding',
  '--disable-backgrounding-occluded-windows',
  ...(browser ? ['--headless', 'http://localhost:5173/'] : [])],
  { stdio: ['ignore', 'ignore', 'inherit'] });
child.on('error', error => console.error(error));

async function waitFor(check, description, timeout = 15_000) {
  const end = Date.now() + timeout;
  do {
    const result = await check();
    if (result) return result;
    await delay(100);
  } while (Date.now() < end);
  throw new Error(`Non verificato: ${description}`);
}

let ws;
try {
  const endpoint = await waitFor(async () => {
    try {
      const response = await fetch(`http://127.0.0.1:${port}/json/list`);
      return (await response.json()).find(target => target.url.startsWith(browser ? 'http://localhost:5173/' : 'ritmolab://'))?.webSocketDebuggerUrl;
    } catch { return null; }
  }, 'avvio dell’app impacchettata');
  ws = new WebSocket(endpoint);
  await new Promise((resolve, reject) => {
    ws.addEventListener('open', resolve, { once: true });
    ws.addEventListener('error', reject, { once: true });
  });
  let id = 0;
  const pending = new Map();
  const errors = [];
  ws.addEventListener('message', ({ data }) => {
    const message = JSON.parse(data);
    if (message.method === 'Runtime.exceptionThrown') errors.push(message.params.exceptionDetails);
    if (message.id == null) return;
    pending.get(message.id)?.(message);
    pending.delete(message.id);
  });
  const send = (method, params) => new Promise((resolve, reject) => {
    pending.set(++id, response => response.error ? reject(response.error) : resolve(response.result));
    ws.send(JSON.stringify({ id, method, params }));
  });
  const js = async expression => {
    const response = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (response.exceptionDetails) throw new Error(response.exceptionDetails.exception?.description || response.exceptionDetails.text);
    return response.result.value;
  };
  await send('Runtime.enable');
  await waitFor(() => js(`!!document.querySelector('.studio-shell')`), 'interfaccia');
  await js(`window.findButton = (match) => [...document.querySelectorAll('button')].find(b => b.innerText.includes(match));
    window.press = (match) => window.findButton(match)?.click();`);
  await waitFor(() => js(`!!document.querySelector('.home-menu')`), 'menu principale all’avvio');
  assert.ok(await js(`!!findButton('Palestra musicale e lezioni')`), 'accesso a Impara dal menu principale');
  assert.ok(await js(`!document.querySelector('.exercise-panel')`), 'nessun esercizio avviato automaticamente');
  if (process.env.RITMOLAB_RESPONSIVE === '1') {
    await send('Emulation.setDeviceMetricsOverride', { width: 320, height: 640, deviceScaleFactor: 1, mobile: false });
    await js(`document.documentElement.style.fontSize = '200%';
      new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))`);
    assert.deepEqual(await js(`['.studio-main','.home-menu','.home-hero','.home-card','.home-path']
      .flatMap(selector => [...document.querySelectorAll(selector)])
      .filter(el => el.scrollWidth > el.clientWidth + 2)
      .map(el => [el.className, el.scrollWidth, el.clientWidth])`), [],
      'menu principale a 320×640 con testo al 200%');
    await send('Emulation.clearDeviceMetricsOverride');
    await js(`document.documentElement.style.fontSize = '100%'`);
  }
  if (!browser) {
    assert.equal(await js(`navigator.permissions.query({ name: 'midi', sysex: false }).then(result => result.state)`),
      'granted', 'Permesso MIDI standard nella finestra impacchettata');
    assert.equal(await js(`navigator.permissions.query({ name: 'midi', sysex: true }).then(result => result.state)`),
      'denied', 'Il MIDI SysEx non è richiesto');
    assert.equal(await js(`navigator.requestMIDIAccess({ sysex: false }).then(access => access.sysexEnabled)`),
      false, 'Richiesta effettiva di accesso MIDI standard');
  }
  if (process.platform === 'darwin' && process.env.CI === 'true') {
    // The hosted macOS runner may not expose a physical output device.
    // Keep an actual AudioContext clock, but don't route it to hardware.
    await js(`window.AudioContext = new Proxy(window.AudioContext, {
      construct(target, [options], newTarget) {
        return Reflect.construct(target, [{ ...options, sinkId: { type: 'none' } }], newTarget);
      }
    })`);
  }
  const assets = JSON.stringify(['samples/clap.mp3', 'samples/triangle.mp3', 'samples/flute-60.mp3',
    'samples/piano-60.mp3', 'fonts/Bravura.woff2']);
  assert.ok(await js(`(async () => {
    const context = new AudioContext();
    for (const path of ${assets}) {
      const file = await fetch(path);
      if (!file.ok) return false;
      if (path.endsWith('mp3')) {
        const sample = await context.decodeAudioData(await file.arrayBuffer());
        if (!sample.length || !sample.getChannelData(0).some(value => Math.abs(value) > 0.005)) return false;
      }
    }
    await context.close();
    return true;
  })()`));
  assert.ok(await js(`document.fonts.load('40px Bravura', '\\uE050').then(fonts => fonts.length > 0)`));

  await js(`press('Brani')`);
  await waitFor(() => js(`!!findButton('Rain, Rain, Go Away')`), 'biblioteca');
  await js(`press('Rain, Rain, Go Away')`);
  await waitFor(() => js(`!!document.querySelector('.pieces-tabs')`), 'scelta brano');
  await js(`document.querySelector('.pieces-tabs button:last-child').click()`);
  await waitFor(() => js(`!!document.querySelector('.concert-guide')`), 'concerto con testo');
  await js(`document.querySelector('.mix-head button').click()`);
  await waitFor(() => js(`!!document.querySelector('.mix-rec') && !!document.querySelector('.mix-fader')`), 'mixer e registrazione');
  await js(`document.querySelector('.mix-head button').click(); press('Non convenzionale')`);
  await waitFor(() => js(`!!document.querySelector('.ensemble-blocks span')?.style.backgroundColor`), 'blocchi colorati');
  await js(`document.querySelector('.concert-notation button').click()`);
  await waitFor(() => js(`!!document.querySelector('.ensemble .music-glyph')`), 'ritorno al pentagramma');
  // Il concerto contiene quattro sezioni. Verifica anche il tempo massimo;
  // sul runner macOS il clock audio senza periferica può avanzare lentamente.
  await js(`{
    const tempo = document.querySelector('.pieces-tempo input');
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(tempo, tempo.max);
    tempo.dispatchEvent(new Event('input', { bubbles: true }));
  }`);
  await waitFor(() => js(`document.querySelector('.pieces-tempo output').textContent.includes('150%')`), 'tempo al 150%');
  await js(`document.querySelector('.ensemble .pieces-play').click()`);
  await waitFor(() => js(`document.querySelector('.theatre-cue').textContent.includes('Preparati')`), 'conto alla rovescia');
  await waitFor(() => js(`document.querySelector('.concert-words [aria-current]')?.textContent === 'Rain' &&
    document.querySelector('.concert-info').textContent.includes('Cosce')`), 'testo e gesto sincronizzati');
  await waitFor(() => js(`document.querySelector('.pieces-player').textContent.includes('Fine dell’esecuzione') &&
    !document.querySelector('.ensemble-cursor')`), 'fine senza ripetizione', 240_000);

  await js(`press('Laboratorio')`);
  await waitFor(() => js(`!!findButton('Strumenti')`), 'barra di lavoro');
  await js(`press('Strumenti')`);
  await waitFor(() => js(`!!document.querySelector('select[aria-label="Tipo di laboratorio"]')`), 'laboratorio');
  await js(`{
    const mode = document.querySelector('select[aria-label="Tipo di laboratorio"]');
    mode.value = 'melody';
    mode.dispatchEvent(new Event('change', { bubbles: true }));
  }`);
  await waitFor(() => js(`!!document.querySelector('.score-paper')`), 'pentagramma');
  await js(`window.score = document.querySelector('.score-area'); score.focus();
    window.key = (key, options = {}) => score.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, ...options }));
    key('Enter');`);
  await waitFor(() => js(`document.querySelectorAll('.score-note-hit').length === 1`), 'inserimento da tastiera');
  const firstLeft = await js(`parseFloat(document.querySelector('.score-note-hit').style.left)`);
  await js(`key('ArrowRight', { shiftKey: true })`);
  await waitFor(() => js(`parseFloat(document.querySelector('.score-note-hit')?.style.left) > ${firstLeft + 1}`), 'spostamento');
  await js(`key('z', { ctrlKey: true })`);
  await waitFor(() => js(`parseFloat(document.querySelector('.score-note-hit')?.style.left) === ${firstLeft}`), 'annulla');
  if (process.env.RITMOLAB_SCREENSHOT) {
    const { data } = await send('Page.captureScreenshot', { format: 'png' });
    writeFileSync(process.env.RITMOLAB_SCREENSHOT, Buffer.from(data, 'base64'));
  }
  await js(`{
    const staff = document.querySelector('select[aria-label="Tipo di rigo"]');
    staff.value = 'dual';
    staff.dispatchEvent(new Event('change', { bubbles: true }));
  }`);
  await waitFor(() => js(`!!document.querySelector('[aria-label="Voci visibili"]')`), 'selettore delle voci');
  await js(`{
    const voices = document.querySelector('[aria-label="Voci visibili"]');
    voices.value = 'both';
    voices.dispatchEvent(new Event('change', { bubbles: true }));
  }`);
  await waitFor(() => js(`document.querySelectorAll('.score-paper > g').length === 2`), 'doppio rigo');
  await js(`{
    const bounds = score.getBoundingClientRect();
    const row = document.querySelector('.score-row-button').getBoundingClientRect().height;
    const first = document.querySelector('.score-note-hit').getBoundingClientRect();
    score.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: first.left + first.width / 2, clientY: bounds.top + row * 11.5 }));
  }`);
  await waitFor(() => js(`document.querySelectorAll('.score-note-hit').length === 2`), 'inserimento sulla seconda voce');

  const viewport = async ([width, height, size]) => {
    await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
    await js(`document.documentElement.style.fontSize = '${size}%'; new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))`);
  };
  const noHorizontalOverflow = () => js(`['.studio-header','.studio-main','.score-toolbar','.score-viewport','.exercise-panel','.studio-dialog']
    .flatMap(selector => [...document.querySelectorAll(selector)])
    .filter(el => el.scrollWidth > el.clientWidth + 2).map(el => [el.className, el.scrollWidth, el.clientWidth])`);
  if (process.env.RITMOLAB_RESPONSIVE === '1') {
    const views = [[1920, 1080, 100], [1366, 768, 115], [1024, 600, 130], [540, 420, 130], [320, 640, 200]];
    for (const view of views) {
      await viewport(view);
      assert.deepEqual(await noHorizontalOverflow(), [], `Debordamento a ${view.join('×')}`);
    }
    await waitFor(() => js(`!document.querySelector('[aria-label="Pagina successiva"]').disabled`), 'due pagine su finestra stretta');
    await js(`document.querySelector('[aria-label="Pagina successiva"]').click()`);
    await waitFor(() => js(`document.querySelector('.score-viewport').innerText.includes('Battuta 2') &&
      document.querySelectorAll('.score-note-hit').length === 0`), 'seconda pagina');
    await js(`document.querySelector('[aria-label="Pagina precedente"]').click()`);
    await waitFor(() => js(`document.querySelectorAll('.score-note-hit').length === 2`), 'ritorno alla prima pagina senza perdere note');
    await js(`document.querySelector('[aria-label="Impostazioni"]').click()`);
    await waitFor(() => js(`!!document.querySelector('.studio-dialog')`), 'impostazioni a caratteri grandi');
    assert.deepEqual(await noHorizontalOverflow(), []);
    await js(`document.querySelectorAll('.studio-dialog details').forEach(section => section.open = true)`);
    assert.deepEqual(await noHorizontalOverflow(), []);
    await js(`document.querySelector('[aria-label="Chiudi impostazioni"]').click()`);
    await js(`press('Analizza battuta')`);
    await waitFor(() => js(`!!document.querySelector('.score-inspector[open]')`), 'verifica in una finestra separata');
    assert.deepEqual(await noHorizontalOverflow(), []);
    await js(`document.querySelector('.score-inspector form button').click()`);
    await waitFor(() => js(`!document.querySelector('.score-inspector')`), 'chiusura della verifica');
    await js(`press('Vista essenziale')`);
    await js(`{
      const voices = document.querySelector('[aria-label="Voci visibili"]');
      voices.value = 'auto';
      voices.dispatchEvent(new Event('change', { bubbles: true }));
    }`);
    await viewport(views[2]);
    await waitFor(() => js(`document.querySelectorAll('.score-paper > g').length === 1`), 'voce singola automatica su finestra bassa');
    const editorHeight = await js(`{
      const main = document.querySelector('.studio-main');
      [main.scrollHeight, main.clientHeight, innerWidth, innerHeight, document.querySelector('.studio-header').offsetHeight,
      document.querySelector('.studio-shell').offsetHeight, ...[...document.querySelector('.score-editor').children].map(x => [x.className, Math.round(x.getBoundingClientRect().height)])]
    }`);
    if (process.env.RITMOLAB_SCREENSHOT) {
      const { data } = await send('Page.captureScreenshot', { format: 'png' });
      writeFileSync(process.env.RITMOLAB_SCREENSHOT, Buffer.from(data, 'base64'));
    }
    assert.ok(editorHeight[0] <= editorHeight[1] + 2,
      'editor a doppio rigo senza scorrimento a 1024×600 con testo al 130%: ' + JSON.stringify(editorHeight));
    await viewport(views[3]);
    await js(`press('Ascolta')`);
    await waitFor(() => js(`document.querySelector('.score-page-mode').textContent === 'Segue la riproduzione' &&
      document.querySelector('.score-viewport').innerText.includes('Battuta 2')`), 'paginazione durante la riproduzione');
    await js(`press('Ferma')`);
    await viewport(views[2]);
    await js(`document.querySelector('[aria-label^="Elenco livelli"]').click()`);
    await waitFor(() => js(`!!document.querySelector('.level-area-picker')`), 'selezione per aree');
    assert.deepEqual(await noHorizontalOverflow(), []);
    if (await js(`!!document.querySelector('.level-card .level-lock-note')`)) {
      await js(`document.querySelector('.level-card:has(.level-lock-note)').click()`);
      await waitFor(() => js(`!!document.querySelector('.skip-warning-dialog')`), 'avviso lezione bloccata');
      await js(`press('Torna indietro')`);
      await waitFor(() => js(`!document.querySelector('.skip-warning-dialog')`), 'chiusura avviso');
    }
    await viewport([320, 640, 200]);
    await js(`document.querySelector('[aria-label="Studio audio"]').click()`);
    await waitFor(() => js(`!!document.querySelector('.audio-simple-controls')`), 'studio guidato');
    await js(`press('Montaggio avanzato')`);
    await waitFor(() => js(`!!document.querySelector('.audio-transport')`), 'studio audio');
    assert.deepEqual(await js(`['.audio-studio-dialog','.audio-studio-header','.audio-transport',
      '.audio-studio-body','.audio-studio-footer']
      .flatMap(selector => [...document.querySelectorAll(selector)])
      .filter(el => el.scrollWidth > el.clientWidth + 2)
      .map(el => [el.className, el.scrollWidth, el.clientWidth])`), [],
      'studio audio a 320×640 con testo al 200%');
    await js(`document.querySelector('[aria-label="Chiudi studio audio"]').click()`);
    await waitFor(() => js(`!document.querySelector('.audio-studio-dialog')`), 'chiusura studio audio');
    await viewport([1024, 600, 130]);
  }

  await js(`(findButton('Apprendimento') || findButton('Impara'))?.click()`);
  await waitFor(() => js(`!!findButton('Apri tutte le lezioni')`), 'menu apprendimento');
  await js(`press('Apri tutte le lezioni')`);
  await waitFor(() => js(`!!document.querySelector('.level-card')`), 'elenco delle lezioni');
  await js(`document.querySelector('.level-card').click()`);
  await waitFor(() => js(`!!findButton('Esegui il Ritmo')`), 'attività della lezione');
  await js(`press('Esegui il Ritmo')`);
  await waitFor(() => js(`!!findButton('Suona a tempo') && !!findButton('Ascolta la mia parte')`), 'azioni della missione');
  // Rhythm missions can listen to real percussion. Open the calibration card
  // (no permission prompt until the microphone is switched on) and go back.
  await js(`press('Microfono (Percussione)')`);
  await waitFor(() => js(`!!document.querySelector('.percussion-mic') &&
    document.querySelector('.percussion-mic').innerText.includes('Soglia di attacco')`),
    'scheda microfono per la percussione');
  assert.ok(await js(`findButton('Attiva microfono') != null`), 'attivazione microfono per la percussione');
  assert.ok(await js(`!!document.querySelector('.percussion-mic-meter')`), 'misuratore del livello del microfono');
  assert.ok(await js(`!!document.querySelector('.percussion-mic-gain input[type="range"]')`), 'regolazione del gain del microfono');
  assert.ok(await js(`!!document.querySelector('.percussion-midi-panel')`), 'mappatura MIDI delle percussioni');
  if (process.env.RITMOLAB_RESPONSIVE === '1') {
    await viewport([320, 640, 200]);
    assert.deepEqual(await noHorizontalOverflow(), [], 'scheda microfono a 320×640');
    await viewport([1024, 600, 130]);
  }
  await js(`press('Pad / Tastiera')`);
  await waitFor(() => js(`!document.querySelector('.percussion-mic')`), 'ritorno ai pad');
  await js(`document.querySelector('.lesson-practice:has(.repertoire-card) > summary').click()`);
  await waitFor(() => js(`document.querySelectorAll('.lesson-sheet').length === 2 &&
    [...document.querySelectorAll('.lesson-sheet')].every(sheet => sheet.querySelector('.lesson-dynamic-row b'))`),
    'partitura del brano e parte da eseguire, entrambe con dinamica');
  if (process.env.RITMOLAB_RESPONSIVE === '1') {
    await viewport([320, 640, 200]);
    assert.deepEqual(await noHorizontalOverflow(), []);
    assert.ok(await js(`!document.querySelector('.lesson-sheet .repertoire-sheet').hasAttribute('tabindex')`), 'una battuta su cellulare');
    await viewport([1024, 600, 130]);
    await waitFor(() => js(`document.querySelector('.lesson-sheet .repertoire-sheet').tabIndex === 0`), 'brano completo a scorrimento su tablet');
  }
  // Wait for the renderer to draw steadily: a cold, busy runner has produced
  // count-in beats seconds apart, and no tap can land on time then.
  for (let retry = 0; retry < 6; retry++) {
    const frames = await js(`new Promise(resolve => {
      let frames = 0, done = false;
      const finish = () => { if (!done) { done = true; resolve(frames); } };
      const start = performance.now();
      const tick = () => {
        frames++;
        if (performance.now() - start < 600) requestAnimationFrame(tick); else finish();
      };
      requestAnimationFrame(tick);
      setTimeout(finish, 1500);
    })`);
    if (frames >= 12) break;
    await delay(500);
  }
  await js(`document.querySelector('.backing-toggle input').click()`);
  let judged = false;
  for (let attempt = 1; attempt <= 3; attempt++) {
    await js(`{
      window.tapCleanup?.();
      window.countsSeen = [];
      window.tapReport = { counts: [], taps: [] };
      const pad = () => findButton('BATTI IL TEMPO');
      const tapped = new Set();
      window.tapJudged = false;
      const observer = new MutationObserver(() => {
        const count = Number(document.querySelector('.count-dial')?.textContent.trim());
        if (count > 0 && window.countsSeen.at(-1) !== count) {
          window.countsSeen.push(count);
          window.tapReport.counts.push({ count, at: performance.now() });
          if (count === 4 && pad()) window.padDuringCount = pad().getBoundingClientRect().top;
        }
        if (/PERFETTO|A TEMPO/.test(document.querySelector('.exercise-feedback')?.textContent)) {
          window.tapJudged = true;
        }
        // R1 has one attack at the head of every 16-step bar. Use the
        // transport position rather than wall-clock gaps between painted
        // countdown labels, which can arrive together on a busy runner.
        const step = document.querySelector('.lesson-progress')?.value;
        if (window.tapJudged || document.querySelector('.count-dial') || !Number.isFinite(step)) return;
        const bar = Math.floor(step / 16);
        if (bar >= 4 || step - bar * 16 > 1.5 || tapped.has(bar) || !pad()) return;
        tapped.add(bar);
        window.tapReport.taps.push(step);
        pad().click();
      });
      observer.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true });
      window.tapCleanup = () => observer.disconnect();
      press('Suona a tempo');
    }`);
    // A runner without an audio device can stretch the count-in in wall time.
    await waitFor(() => js(`window.countsSeen[0] === 4`), 'prima pulsazione del conteggio', 30_000);
    await waitFor(() => js(`document.querySelector('.lesson-progress')?.value > 0`), 'trasporto dopo il conteggio', 30_000);
    await waitFor(() => js(`window.tapJudged || !!document.querySelector('.lesson-results')`),
      'risposta ritmica o fine della prova', 45_000);
    judged = await js('window.tapJudged');
    await js('window.tapCleanup?.()');
    if (judged) break;
    console.error(`Tentativo ${attempt} non riuscito:`, JSON.stringify(await js(`({
      report: window.tapReport,
      countsSeen: window.countsSeen,
      dial: document.querySelector('.count-dial')?.textContent ?? null,
      feedback: document.querySelector('.exercise-feedback')?.textContent?.trim() ?? null,
      progress: document.querySelector('.lesson-progress')?.value ?? null,
    })`), null, 1));
    await js(`press('Torna alla prova')`);
    await waitFor(() => js(`!!findButton('Suona a tempo') && !document.querySelector('.count-dial')`),
      'riavvio dopo il tentativo');
    await delay(400);
  }
  assert.ok(judged, 'un attacco di R1 viene valutato a tempo dal motore audio');
  await waitFor(() => js(`document.querySelector('.exercise-chord.is-current')?.textContent.trim().length > 0 &&
    !!document.querySelector('.exercise-lyric-strip .is-current')`),
    'accordo e sillaba in evidenza durante l’esecuzione');
  assert.ok(await js(`Math.abs(findButton('BATTI IL TEMPO').getBoundingClientRect().top - window.padDuringCount) < 1`),
    'i tasti non si spostano al cambio tra conteggio e feedback');
  if (process.env.RITMOLAB_RESPONSIVE === '1') {
    assert.deepEqual(await noHorizontalOverflow(), []);
    assert.ok(await js(`{
      const main = document.querySelector('.studio-main');
      main.scrollHeight <= main.clientHeight + 2
    }`), 'esercizio ritmico senza scorrimento a 1024×600 con testo al 130%');
    await viewport([540, 420, 130]);
    assert.deepEqual(await noHorizontalOverflow(), []);
  }
  await js(`press('Interrompi e torna')`);
  await waitFor(() => js(`!!findButton('Suona a tempo') && !document.querySelector('.count-dial')`), 'annullamento');
  await js(`{
    document.querySelector('.lesson-practice:has(.repertoire-card) > summary').click();
    const notationLabel = [...document.querySelectorAll('.lesson-sheet label')]
      .find(label => label.textContent.includes('Notazione'));
    const notation = notationLabel?.querySelector('select');
    if (!notation) throw new Error('Selettore della notazione non trovato');
    notation.value = 'blocks';
    notation.dispatchEvent(new Event('change', { bubbles: true }));
  }`);
  await waitFor(() => js(`!!document.querySelector('.repertoire-blocks span')`), 'partitura a blocchi');
  await js(`{
    const notation = [...document.querySelectorAll('.lesson-sheet select')].find(el => el.value === 'blocks');
    notation.value = 'conventional';
    notation.dispatchEvent(new Event('change', { bubbles: true }));
  }`);
  await waitFor(() => js(`!document.querySelector('.repertoire-blocks')`), 'ripristino notazione condivisa');
  await js(`{
    const mode = document.querySelector('.lesson-toolbar select');
    mode.value = 'orff';
    mode.dispatchEvent(new Event('change', { bubbles: true }));
    document.querySelector('.lesson-toolbar input').click();
  }`);
  await waitFor(() => js(`document.querySelector('.lesson-toolbar select').value === 'orff' &&
    document.querySelector('.lesson-toolbar input').checked`), 'Orff e modalità classe');
  await js(`press('Suona a tempo')`);
  await waitFor(() => js(`!!document.querySelector('.exercise-class') &&
    !!findButton('Legnetti')?.querySelector('svg')`), 'pad Orff illustrato nella modalità classe');
  await js(`press('Segna come svolto con la classe');`);
  await waitFor(() => js(`document.querySelector('.studio-level-picker')?.textContent.includes('R2')`),
    'avanzamento del maestro durante una prova senza punteggio');
  await js(`document.querySelector('.lesson-toolbar input').click()`);
  if (process.env.RITMOLAB_RESPONSIVE === '1') {
    await viewport([320, 640, 200]);
    await js(`document.querySelector('[aria-label^="Area strumentario"]').click()`);
    await waitFor(() => js(`!!document.querySelector('[aria-label="Chiudi area strumentario"]')`), 'strumentario');
    assert.deepEqual(await noHorizontalOverflow(), []);
    await js(`document.querySelector('[aria-label="Chiudi area strumentario"]').click()`);
  }
  await js(`document.querySelector('[aria-label^="Elenco livelli"]').click()`);
  await waitFor(() => js(`!!findButton('Melodia & Solmisazione')`), 'elenco delle aree melodiche');
  if (process.env.RITMOLAB_RESPONSIVE === '1') assert.deepEqual(await noHorizontalOverflow(), []);
  await js(`press('Melodia & Solmisazione')`);
  await waitFor(() => js(`!!findButton('M1')`), 'primo livello melodico');
  await js(`press('M1')`);
  await waitFor(() => js(`document.querySelector('.studio-level-picker')?.innerText.includes('M1')`), 'livello melodico attivo');
  await js(`press('Esegui la Melodia')`);
  await waitFor(() => js(`!!findButton('Suona a tempo') && !!findButton('Modalità Canto')`), 'preparazione melodica');
  await js(`document.querySelector('.lesson-practice > summary').click()`);
  await js(`document.querySelector('.lesson-practice:has(.repertoire-card) > summary').click()`);
  assert.ok(await js(`!!document.querySelector('.lesson-practice[open] .is-piano .lesson-sharp-key')`),
    'la tastiera di prova ha tasti cromatici');
  await js(`{
    const selector = document.querySelector('.lesson-practice select');
    selector.value = 'xylophone'; selector.dispatchEvent(new Event('change', { bubbles: true }));
    document.querySelector('[aria-label="Impostazioni"]').click();
  }`);
  await waitFor(() => js(`document.querySelector('.note-color-settings select')?.value === 'xylophone'`),
    'scelta dello xilofono condivisa con le impostazioni');
  await js(`{
    const color = [...document.querySelectorAll('.note-color-grid label')].find(label => label.textContent === 'Sol').querySelector('input');
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(color, '#113355');
    color.dispatchEvent(new Event('input', { bubbles: true }));
    color.dispatchEvent(new Event('change', { bubbles: true }));
  }`);
  await waitFor(() => js(`JSON.parse(localStorage.getItem('ritmolab_settings_v1'))?.noteColors?.SOL === '#113355'`),
    'modifica del colore salvata');
  await js(`document.querySelector('[aria-label="Chiudi impostazioni"]').click()`);
  await waitFor(() => js(`document.querySelector('.is-xylophone [data-pitch="SOL"]')?.parentElement.style.getPropertyValue('--note-color') === '#113355' &&
    !!document.querySelector('.lesson-sheet .music-glyph[fill="#113355"]')`), 'colore di Sol su xilofono e partitura');
  await js(`{
    const start = AudioBufferSourceNode.prototype.start;
    window.practiceSamplePlayed = false;
    AudioBufferSourceNode.prototype.start = function (...args) {
      window.practiceSamplePlayed = true;
      AudioBufferSourceNode.prototype.start = start;
      return start.apply(this, args);
    };
    document.querySelector('.is-xylophone [data-pitch="SOL"]').click();
  }`);
  await waitFor(() => js('window.practiceSamplePlayed'), 'la barra dello xilofono riproduce un campione nella prova');
  await js(`press('Suona a tempo')`);
  await waitFor(() => js(`!!document.querySelector('.exercise-live .is-xylophone')`),
    'xilofono disponibile nella sfida');
  await js(`press('Interrompi e torna')`);
  await waitFor(() => js(`!!findButton('Suona a tempo')`), 'ritorno dalla sfida melodica');
  if (process.env.RITMOLAB_RESPONSIVE === '1') {
    assert.deepEqual(await noHorizontalOverflow(), []);
    await js(`window.alert = () => {};
      document.querySelector('[aria-label^="Elenco livelli"]').click();`);
    await waitFor(() => js(`!!findButton('Strumenti Docente')`), 'gestione dei livelli');
    await js(`press('Strumenti Docente')`);
    await waitFor(() => js(`!!findButton('Sblocca Tutti')`), 'gestione docente');
    assert.deepEqual(await noHorizontalOverflow(), []);
    await js(`press('Sblocca Tutti')`);
    await waitFor(() => js(`!document.querySelector('.studio-overlay')`), 'sblocco nel profilo di prova');
    await js(`press('Ritmo & Body Percussion')`);
    await js(`{
      const areas = document.querySelector('.level-area-picker select');
      areas.value = '7'; areas.dispatchEvent(new Event('change', { bubbles:true }));
    }`);
    await waitFor(() => js(`!!findButton('R43')`), 'area dei dettati');
    await js(`press('R43')`);
    await waitFor(() => js(`!!findButton('Ascolta il dettato')`), 'dettato');
    assert.deepEqual(await noHorizontalOverflow(), []);
  }
  assert.deepEqual(errors, []);
  console.log('Smoke test: banco audio/Bravura, editor, conto alla rovescia e interruzione verificati.'
    + (process.env.RITMOLAB_RESPONSIVE === '1' ? ' Verificati anche i layout da 320 a 1920 px.' : ''));
} finally {
  if (child.exitCode == null && child.pid) {
    const exited = new Promise(resolve => child.once('exit', resolve));
    if (ws?.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ id: 999999, method: 'Browser.close' }));
      await Promise.race([exited, delay(2000)]);
    }
    if (child.exitCode == null && child.signalCode == null) {
      child.kill();
      await Promise.race([exited, delay(2000)]);
    }
  }
  ws?.close();
  rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
}

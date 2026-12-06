// EnderCut – Rauschunterdrückung als AudioWorklet (spektrale Subtraktion, adaptive Rauschschätzung)
//
// Eigenschaften:
// - Konstante Latenz von N Samples, auch wenn die Unterdrückung aus ist. Dadurch springt der Ton
//   beim Ein-/Ausschalten nicht, und alle Spuren bleiben gleich verzögert (siehe LATENCY in app.js).
// - Keine Speicher-Allokation im Audio-Thread (alle Puffer werden im Konstruktor angelegt).
// - Weiches Überblenden zwischen trocken und bearbeitet, damit Regler-Änderungen nicht knacken.
// - port.postMessage({type:'reset'}) nach einem Sprung: leert die Puffer, behält das Rauschprofil.
// - port.postMessage({type:'mode', export:true}) beim Export: längeres Schätzfenster, ruhigere Glättung.
const N = 1024, HOP = 256, BINS = N / 2 + 1, SUBW = 16; // SUBW: max. Anzahl Teilfenster der Minimum-Suche

function makeFFT(n) {
  const levels = Math.log2(n) | 0, rev = new Uint32Array(n), cos = new Float32Array(n / 2), sin = new Float32Array(n / 2);
  for (let i = 0; i < n; i++) { let r = 0; for (let b = 0; b < levels; b++) r |= ((i >> b) & 1) << (levels - 1 - b); rev[i] = r; }
  for (let i = 0; i < n / 2; i++) { cos[i] = Math.cos(2 * Math.PI * i / n); sin[i] = Math.sin(2 * Math.PI * i / n); }
  return (re, im, inverse) => {
    for (let i = 0; i < n; i++) { const j = rev[i]; if (j > i) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
    for (let size = 2; size <= n; size <<= 1) {
      const half = size >> 1, step = n / size;
      for (let i = 0; i < n; i += size) for (let j = 0, k = 0; j < half; j++, k += step) {
        const c = cos[k], s = inverse ? sin[k] : -sin[k], a = i + j, b = a + half;
        const tr = re[b] * c - im[b] * s, ti = re[b] * s + im[b] * c;
        re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti;
      }
    }
    if (inverse) for (let i = 0; i < n; i++) { re[i] /= n; im[i] /= n; }
  };
}

class Chan {
  constructor() {
    this.inBuf = new Float32Array(N); this.fill = 0;
    this.ola = new Float32Array(N);                 // Overlap-Add-Akku
    this.wetQ = new Float32Array(2 * N); this.dryQ = new Float32Array(2 * N); this.qr = 0; this.qw = N; // beide N Samples verzögert
    this.ps = new Float32Array(BINS); this.noise = new Float32Array(BINS); this.gain = new Float32Array(BINS).fill(1);
    this.minCur = new Float32Array(BINS).fill(1e9);
    this.mins = Array.from({ length: SUBW }, () => new Float32Array(BINS).fill(1e9)); this.mi = 0; this.mcount = 0;
    this.frames = 0; this.started = false; this.mix = 0; this.warm = 0;
  }
  reset() { this.inBuf.fill(0); this.fill = 0; this.ola.fill(0); this.wetQ.fill(0); this.dryQ.fill(0); this.qr = 0; this.qw = N; this.gain.fill(1); this.started = false; this.warm = 0; this.mix = 0; }
}

class Denoise extends AudioWorkletProcessor {
  static get parameterDescriptors() { return [{ name: 'amount', defaultValue: 0, minValue: 0, maxValue: 1, automationRate: 'k-rate' }]; }
  constructor() {
    super();
    this.fft = makeFFT(N); this.re = new Float32Array(N); this.im = new Float32Array(N);
    this.win = new Float32Array(N); for (let i = 0; i < N; i++) this.win[i] = Math.sqrt(0.5 - 0.5 * Math.cos(2 * Math.PI * i / N));
    this.ch = [new Chan(), new Chan()];
    this.exp = false; this.last = 0; // Export-Modus, letzte Stärke (für das Ausblenden)
    this.port.onmessage = e => {
      const d = e.data || {};
      if (d.type === 'reset') for (const c of this.ch) c.reset();
      else if (d.type === 'mode') this.exp = !!d.export;
    };
  }
  frame(c, amount) {
    const { re, im, win } = this, exp = this.exp;
    for (let i = 0; i < N; i++) { re[i] = c.inBuf[i] * win[i]; im[i] = 0; }
    this.fft(re, im, false);
    // Minimum-Statistik: geglättete Leistung, Minimum je Teilfenster (32 Frames ≈ 0,17 s bei 48 kHz)
    const sm = exp ? 0.9 : 0.85, nwin = exp ? SUBW : 8;
    c.frames++;
    for (let k = 0; k < BINS; k++) {
      const p = re[k] * re[k] + im[k] * im[k] + 1e-18;
      const v = c.started ? sm * c.ps[k] + (1 - sm) * p : p; c.ps[k] = v;
      if (v < c.minCur[k]) c.minCur[k] = v;
    }
    c.started = true;
    if (c.frames % 32 === 0) {
      c.mins[c.mi].set(c.minCur); c.mi = (c.mi + 1) % SUBW; if (c.mcount < SUBW) c.mcount++; c.minCur.fill(1e9);
      const use = Math.min(c.mcount, nwin);
      for (let k = 0; k < BINS; k++) { let m = 1e9; for (let w = 0; w < use; w++) { const x = c.mins[(c.mi - 1 - w + SUBW) % SUBW][k]; if (x < m) m = x; } c.noise[k] = m * 3.2; }
    } else if (c.mcount === 0) {
      for (let k = 0; k < BINS; k++) c.noise[k] = c.minCur[k] * 3.2;
    }
    const alpha = 1 + 2.5 * amount, floor = 0.004 + 0.3 * (1 - amount) * (1 - amount);
    const up = exp ? 0.6 : 0.7, down = exp ? 0.3 : 0.4; // Anstieg schnell, Abfall langsam (weniger "musical noise")
    for (let k = 0; k < BINS; k++) {
      const p = re[k] * re[k] + im[k] * im[k] + 1e-18;
      let gk = 1 - alpha * c.noise[k] / p; if (gk < floor) gk = floor; else if (gk > 1) gk = 1; gk = Math.sqrt(gk);
      const prev = c.gain[k]; gk = gk > prev ? prev + up * (gk - prev) : prev + down * (gk - prev); c.gain[k] = gk;
      re[k] *= gk; im[k] *= gk;
      if (k > 0 && k < N / 2) { re[N - k] = re[k]; im[N - k] = -im[k]; }
    }
    this.fft(re, im, true);
    for (let i = 0; i < N; i++) c.ola[i] += re[i] * win[i] * 0.5; // sqrt-Hann² = Hann, Summe bei 75 % Überlappung = 2
    const L = c.wetQ.length;
    for (let i = 0; i < HOP; i++) { c.wetQ[(c.qw + i) % L] = c.ola[i]; }
    c.ola.copyWithin(0, HOP); c.ola.fill(0, N - HOP);
  }
  process(inputs, outputs, params) {
    const inp = inputs[0], out = outputs[0], amount = params.amount[0];
    if (!out || !out.length) return true;
    const frames = out[0].length, step = 1 / (0.02 * sampleRate), on = amount > 0.001; // ~20 ms Überblendung
    if (on) this.last = amount;
    for (let ch = 0; ch < out.length; ch++) {
      const x = (inp && (inp[ch] || inp[0])) || null, y = out[ch], c = this.ch[ch] || (this.ch[ch] = new Chan()), L = c.dryQ.length;
      let mix = c.mix;
      const active = on || mix > 0;
      if (!active) c.warm = 0;
      for (let i = 0; i < frames; i++) {
        const s = x ? x[i] : 0;
        c.dryQ[(c.qw + c.fill) % L] = s; // trocken: exakt N Samples verzögert, wie der nasse Pfad
        c.inBuf[c.fill++] = s;
        if (c.fill === N) {
          if (active) { this.frame(c, this.last || amount); c.warm = (c.warm || 0) + HOP; }
          c.inBuf.copyWithin(0, HOP); c.qw = (c.qw + HOP) % L; c.fill = N - HOP;
        }
        const tgt = on && (c.warm || 0) >= N + HOP ? 1 : 0; // erst überblenden, wenn der nasse Pfad gefüllt ist
        mix += mix < tgt ? Math.min(step, tgt - mix) : -Math.min(step, mix - tgt);
        y[i] = mix > 0 ? c.dryQ[c.qr] * (1 - mix) + c.wetQ[c.qr] * mix : c.dryQ[c.qr];
        c.wetQ[c.qr] = 0; c.qr = (c.qr + 1) % L;
      }
      c.mix = mix;
    }
    return true;
  }
}
registerProcessor('endercut-denoise', Denoise);

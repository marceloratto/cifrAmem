/* cifrAmem – Afinador: detecção de altura (McLeod Pitch Method, NSDF via FFT).
   Funciona no navegador (window.CifraPitch) e no Node (module.exports) para testes. */
(function (root) {
  'use strict';

  function FFT(n) {
    this.n = n;
    this.levels = Math.round(Math.log2(n));
    this.cos = new Float64Array(n / 2);
    this.sin = new Float64Array(n / 2);
    for (var i = 0; i < n / 2; i++) {
      this.cos[i] = Math.cos(2 * Math.PI * i / n);
      this.sin[i] = Math.sin(2 * Math.PI * i / n);
    }
    this.rev = new Uint32Array(n);
    for (var j = 0; j < n; j++) {
      var x = j, r = 0;
      for (var b = 0; b < this.levels; b++) { r = (r << 1) | (x & 1); x >>>= 1; }
      this.rev[j] = r;
    }
  }
  // In-place complex FFT (forward).
  FFT.prototype.transform = function (re, im) {
    var n = this.n, rev = this.rev, i, j, k, t;
    for (i = 0; i < n; i++) {
      j = rev[i];
      if (j > i) {
        t = re[i]; re[i] = re[j]; re[j] = t;
        t = im[i]; im[i] = im[j]; im[j] = t;
      }
    }
    for (var size = 2; size <= n; size *= 2) {
      var half = size / 2, step = n / size;
      for (i = 0; i < n; i += size) {
        for (j = i, k = 0; j < i + half; j++, k += step) {
          var l = j + half;
          var tre = re[l] * this.cos[k] + im[l] * this.sin[k];
          var tim = -re[l] * this.sin[k] + im[l] * this.cos[k];
          re[l] = re[j] - tre; im[l] = im[j] - tim;
          re[j] += tre; im[j] += tim;
        }
      }
    }
  };

  function Detector(bufferSize) {
    this.N = bufferSize;
    this.M = 1; while (this.M < 2 * bufferSize) this.M *= 2;
    this.fft = new FFT(this.M);
    this.re = new Float64Array(this.M);
    this.im = new Float64Array(this.M);
    this.nsdf = new Float64Array(bufferSize);
    this.x = new Float64Array(bufferSize);
    // Spectral refinement: Hann window, zero-padded 4x
    this.P = 4 * bufferSize;
    this.fft4 = new FFT(this.P);
    this.sre = new Float64Array(this.P);
    this.sim = new Float64Array(this.P);
    this.hann = new Float64Array(bufferSize);
    // 4-term Blackman-Harris (sidelobes ~ -92 dB) to keep strong harmonics from leaking
    for (var i = 0; i < bufferSize; i++) {
      var w = 2 * Math.PI * i / (bufferSize - 1);
      this.hann[i] = 0.35875 - 0.48829 * Math.cos(w) + 0.14128 * Math.cos(2 * w) - 0.01168 * Math.cos(3 * w);
    }
  }

  /* Spectrum peaks (Blackman-Harris, 4x zero padding) of the current frame in this.x.
     Fills this.pk = [{f, a}] (frequency Hz, linear amplitude), strongest first. */
  Detector.prototype.spectrum = function (sr, fmax) {
    var N = this.N, P = this.P, re = this.sre, im = this.sim, x = this.x, h = this.hann, i;
    for (i = 0; i < N; i++) { re[i] = x[i] * h[i]; im[i] = 0; }
    for (i = N; i < P; i++) { re[i] = 0; im[i] = 0; }
    this.fft4.transform(re, im);
    var binHz = sr / P, hiBin = Math.min(P / 2 - 2, Math.floor(fmax / binHz)), loBin = Math.max(2, Math.floor(18 / binHz));
    var maxP = 0;
    for (i = loBin - 1; i <= hiBin + 1; i++) { re[i] = re[i] * re[i] + im[i] * im[i]; if (re[i] > maxP) maxP = re[i]; }
    var floor = maxP * 1e-5; // −50 dB
    var pk = [];
    for (i = loBin; i <= hiBin; i++) {
      var v = re[i];
      if (v > floor && v > re[i - 1] && v >= re[i + 1]) {
        var a = Math.log(re[i - 1] + 1e-30), b = Math.log(v), c = Math.log(re[i + 1] + 1e-30);
        var den = a - 2 * b + c, d = den !== 0 ? 0.5 * (a - c) / den : 0;
        if (d > 1 || d < -1) d = 0;
        pk.push({ f: (i + d) * binHz, a: Math.sqrt(Math.exp(b - 0.25 * (a - c) * d)) });
      }
    }
    pk.sort(function (p1, p2) { return p2.a - p1.a; });
    if (pk.length > 48) pk.length = 48;
    this.pk = pk;
    return pk;
  };

  // strongest spectral peak within ±tol cents of f
  Detector.prototype.peakNear = function (f, tol) {
    var pk = this.pk, r = Math.pow(2, tol / 1200), lo = f / r, hi = f * r, best = null;
    for (var i = 0; i < pk.length; i++) {
      var p = pk[i];
      if (p.f >= lo && p.f <= hi && (!best || p.a > best.a)) best = p;
    }
    return best;
  };
  /* Cordas que já soavam antes do toque: desconta de cada pico o que ele já tinha.
     Assim a decisão de QUAL nota olha só para o que o toque trouxe de novo. */
  Detector.prototype.descontaVelhos = function (velhos) {
    var pk = this.pk, i, k, tot = 0, nov = 0;
    for (i = 0; i < pk.length; i++) {
      var p = pk[i], v = 0;
      if (velhos) for (k = 0; k < velhos.length; k++) if (Math.abs(velhos[k].f - p.f) < 0.015 * p.f + 1.5 && velhos[k].a > v) v = velhos[k].a;
      p.n = Math.max(0, p.a - 1.15 * v); tot += p.a; nov += p.n;
    }
    if (nov < 0.25 * tot) for (i = 0; i < pk.length; i++) pk[i].n = pk[i].a;      // mesma corda tocada mais fraco: vale tudo
  };
  // A nota f não é, na verdade, um harmônico de uma mais grave (f/2, f/3, f/5) de fundamental fraca? Procura os harmônicos que só a grave teria.
  Detector.prototype.maisGrave = function (f, minF) {
    for (var volta = 0; volta < 4; volta++) {
      var trocou = false;
      for (var q = 0; q < 3 && !trocou; q++) {
        var k = [2, 3, 5][q], g = f / k, c = 0, so = 0, base = 0;
        if (g < minF * 0.97) continue;
        for (var h = 1; h <= 12 && h * g < this.fmax; h++) {
          var p = this.peakNear(h * g, h === 1 ? 45 : 28); if (!p) continue;
          if (h % k === 0) base += p.n; else if (p.n > 0) { c++; so += p.n; }
        }
        if (base > 0 && c >= (k === 2 ? 3 : 4) && so > (k === 2 ? 0.15 : 0.22) * base) { f = g; trocou = true; }
      }
      if (!trocou) break;
    }
    return f;
  };

  // Harmonic-sum score: how well a harmonic series on f0 explains the spectrum
  Detector.prototype.score = function (f0, fmax) {
    var s = 0, w = 1, used = [], expl = 0;
    for (var hN = 1; hN <= 10 && hN * f0 < fmax; hN++, w *= 0.84) {
      var p = this.peakNear(hN * f0, 22 + 4 * hN);
      if (p && used.indexOf(p) < 0) { used.push(p); s += w * (p.n === undefined ? p.a : p.n); expl += p.a; }
    }
    return { s: s, expl: expl };
  };

  /* Returns {freq, clarity, rms}; freq = 0 when no clear note.
     opts: sampleRate, minFreq, maxFreq, minClarity (0..1), minRms */
  Detector.prototype.detect = function (input, opts) {
    var N = this.N, x = this.x, i;
    var sr = opts.sampleRate;
    var mean = 0;
    for (i = 0; i < N; i++) mean += input[i];
    mean /= N;
    var energy = 0;
    for (i = 0; i < N; i++) { x[i] = input[i] - mean; energy += x[i] * x[i]; }
    var rms = Math.sqrt(energy / N);
    var none = { freq: 0, clarity: 0, rms: rms };
    if (rms < (opts.minRms || 0)) return none;

    // 1) MPM (autocorrelation) estimate: good candidate for clean single notes
    var mpm = this.mpm(sr, opts);

    // 2) Spectrum + harmonic-sum decision: robust when other strings ring along
    var fmax = Math.min(sr * 0.46, opts.maxFreq * 10);
    this.fmax = fmax;
    var pk = this.spectrum(sr, fmax);
    if (!pk.length) return none;
    this.descontaVelhos(opts.velhos);
    var cands = [];
    if (mpm) cands.push(mpm, mpm / 2, mpm * 2, mpm / 3);
    for (i = 0; i < Math.min(8, pk.length); i++) for (var hN = 1; hN <= 4; hN++) cands.push(pk[i].f / hN);
    var best = 0, bestS = null;
    for (i = 0; i < cands.length; i++) {
      var f = cands[i];
      if (f < opts.minFreq * 0.97 || f > opts.maxFreq * 1.03) continue;
      var sc = this.score(f, fmax);
      if (!bestS || sc.s > bestS.s * 1.0001) { best = f; bestS = sc; }
    }
    if (!bestS || bestS.s <= 0) return none;
    if (opts.grave) { var bg = this.maisGrave(best, opts.minFreq); if (bg !== best) { best = bg; bestS = this.score(bg, fmax); } }
    var total = 0;
    for (i = 0; i < pk.length; i++) total += pk[i].a;
    var clarity = total > 0 ? bestS.expl / total : 0;

    // 3) Precise frequency: the fundamental partial, or the 2nd partial / 2 if the fundamental is weak
    var p1 = this.peakNear(best, 30), p2 = this.peakNear(2 * best, 34), freq = best;
    if (p1 && (!p2 || p1.a >= 0.3 * p2.a)) freq = p1.f;
    else if (p2) freq = p2.f / 2;
    else if (mpm && Math.abs(1200 * Math.log2(mpm / best)) < 30) freq = mpm;
    if (!p1 && !p2) return { freq: 0, clarity: clarity, rms: rms };
    if (clarity < (opts.minClarity || 0)) return { freq: 0, clarity: clarity, rms: rms };
    if (freq < opts.minFreq * 0.97 || freq > opts.maxFreq * 1.03) return { freq: 0, clarity: clarity, rms: rms };
    return { freq: freq, clarity: clarity, rms: rms, score: bestS.s };
  };

  /* Follows a known note in the last analysed frame: looks for its fundamental
     (or 2nd partial) within ±tol cents of f. Returns {freq, s} or null. */
  Detector.prototype.track = function (f, tol) {
    if (!this.pk || !this.pk.length) return null;
    var p1 = this.peakNear(f, tol), p2 = this.peakNear(2 * f, tol + 4), f0 = 0;
    if (p1 && (!p2 || p1.a >= 0.3 * p2.a)) f0 = p1.f;
    else if (p2) f0 = p2.f / 2;
    if (!f0) return null;
    return { freq: f0, s: this.score(f0, this.fmax).s };
  };

  // McLeod Pitch Method on this.x; returns frequency or 0
  Detector.prototype.mpm = function (sr, opts) {
    var N = this.N, x = this.x, i, energy = 0;
    for (i = 0; i < N; i++) energy += x[i] * x[i];
    var re = this.re, im = this.im, M = this.M;
    for (i = 0; i < N; i++) { re[i] = x[i]; im[i] = 0; }
    for (i = N; i < M; i++) { re[i] = 0; im[i] = 0; }
    this.fft.transform(re, im);
    for (i = 0; i < M; i++) { re[i] = re[i] * re[i] + im[i] * im[i]; im[i] = 0; }
    this.fft.transform(re, im); // P is real & symmetric -> forward FFT == M * IFFT
    var minTau = Math.max(2, Math.floor(sr / opts.maxFreq));
    var maxTau = Math.min(Math.floor(N / 2), Math.ceil(sr / opts.minFreq) + 2);
    var nsdf = this.nsdf, m = 2 * energy, tau;
    nsdf[0] = 1;
    for (tau = 1; tau <= maxTau; tau++) {
      m -= x[tau - 1] * x[tau - 1] + x[N - tau] * x[N - tau];
      nsdf[tau] = m > 1e-12 ? 2 * (re[tau] / M) / m : 0;
    }
    var peaks = [], curMaxTau = -1, curMax = -Infinity;
    tau = 1;
    while (tau < maxTau && nsdf[tau] > 0) tau++;
    while (tau < maxTau && nsdf[tau] <= 0) tau++;
    for (; tau < maxTau; tau++) {
      if (nsdf[tau] > 0) {
        if (nsdf[tau] > curMax && nsdf[tau] >= nsdf[tau - 1] && nsdf[tau] >= nsdf[tau + 1]) { curMax = nsdf[tau]; curMaxTau = tau; }
      } else if (curMaxTau > 0) { peaks.push(curMaxTau); curMax = -Infinity; curMaxTau = -1; }
    }
    if (curMaxTau > 0) peaks.push(curMaxTau);
    if (!peaks.length) return 0;
    var top = 0;
    for (i = 0; i < peaks.length; i++) if (nsdf[peaks[i]] > top) top = nsdf[peaks[i]];
    if (top < 0.5) return 0;
    var k = opts.threshold || 0.9, chosen = -1;
    for (i = 0; i < peaks.length; i++) if (peaks[i] >= minTau && nsdf[peaks[i]] >= k * top) { chosen = peaks[i]; break; }
    if (chosen < 0) return 0;
    var a = nsdf[chosen - 1], b = nsdf[chosen], c = nsdf[chosen + 1], den = a - 2 * b + c, shift = 0;
    if (den !== 0) { shift = 0.5 * (a - c) / den; if (shift > 1 || shift < -1) shift = 0; }
    return sr / (chosen + shift);
  };

  /* ===================================================================
     ESTÁGIO DE PRECISÃO — "estroboscópio digital"
     - Lock-in (demodulação síncrona) em h·fRef, h = 1..H, com fase
       referida ao contador ABSOLUTO de amostras.
     - Janela de Hann com número INTEIRO de períodos de fRef (como a
       IEC 61000-4-7): os harmônicos vizinhos caem nos zeros da janela.
     - Frequência de cada harmônico pela rotação de fase entre medidas:
       f_h = h·fRef + Δφ·sr / (2π·Δn)   (Δn = amostras exatas entre medidas)
     - Ajuste da série harmônica com inarmonicidade, ponderado pela
       energia de cada harmônico:  f_h/h = f0·√(1+B·h²) ≈ a + b·h²
       → devolve f1 = a + b  (frequência da fundamental real).
     =================================================================== */
  function Fine(sr) {
    this.sr = sr; this.fRef = 0; this.W = 0; this.H = 0;
    this.win = null; this.prev = null; this.prevEnd = -1;
  }
  // Prepara a janela sincronizada para uma frequência de referência
  Fine.prototype.setRef = function (fRef, maxW) {
    var sr = this.sr, per = sr / fRef;
    var k = Math.max(8, Math.ceil(0.2 * fRef));               // ≥ 8 períodos e ≈ 200 ms
    while (k > 8 && k * per > (maxW || 16384)) k--;
    var W = Math.round(k * per);
    if (W > (maxW || 16384)) W = maxW || 16384;
    this.fRef = fRef; this.W = W; this.periods = k;
    this.H = Math.max(1, Math.min(5, Math.floor(Math.min(sr * 0.42, 5000) / fRef)));
    var w = new Float64Array(W), s = 0;
    for (var i = 0; i < W; i++) { w[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * (i + 0.5) / W); s += w[i]; }
    this.win = w; this.wsum = s;
    this.reset();
  };
  Fine.prototype.reset = function () {
    this.prev = null; this.prevEnd = -1; this.dropH1 = false; this.devAvg = 0; this.devCnt = 0;
    // média e variância recentes de cada harmônico (em cents) → peso pela confiabilidade
    this.mu = new Float64Array(6); this.va = new Float64Array(6).fill(4); this.cnt = new Int32Array(6);
  };
  /* ring: Float32Array circular; mask = tamanho-1; endIdx = índice absoluto
     (exclusivo) da última amostra disponível. Devolve null ou a medida. */
  Fine.prototype.measure = function (ring, mask, endIdx) {
    var W = this.W, sr = this.sr, H = this.H, start = endIdx - W, win = this.win;
    var TWO_PI = 2 * Math.PI, Z = [], energy = 0, i, h;
    for (i = 0; i < W; i++) { var v = ring[(start + i) & mask]; energy += v * v; }
    for (h = 1; h <= H; h++) {
      var om = TWO_PI * h * this.fRef / sr;
      var ph = (om * start) % TWO_PI;                        // fase da referência na 1ª amostra (absoluta)
      var cr = Math.cos(ph), ci = -Math.sin(ph);             // e^{-jφ}
      var dr = Math.cos(om), di = -Math.sin(om);
      var re = 0, im = 0;
      for (i = 0; i < W; i++) {
        var x = ring[(start + i) & mask] * win[i];
        re += x * cr; im += x * ci;
        var nr = cr * dr - ci * di; ci = cr * di + ci * dr; cr = nr;
        if ((i & 1023) === 1023) { var m = 1 / Math.sqrt(cr * cr + ci * ci); cr *= m; ci *= m; }
      }
      Z.push({ re: re, im: im, a: 2 * Math.sqrt(re * re + im * im) / this.wsum });
    }
    var out = null;
    if (this.prev && this.prevEnd >= 0) {
      var dn = endIdx - this.prevEnd;
      if (dn > 0 && dn < sr * 0.25) {
        var fh = [], maxA = 0, capt = 0;
        for (h = 0; h < H; h++) if (Z[h].a > maxA) maxA = Z[h].a;
        for (h = 0; h < H; h++) {
          var p = this.prev[h], z = Z[h];
          // Δφ = arg(z · conj(p))
          var xr = z.re * p.re + z.im * p.im, xi = z.im * p.re - z.re * p.im;
          var dphi = Math.atan2(xi, xr);
          var f = (h + 1) * this.fRef + dphi * sr / (TWO_PI * dn);
          var a = Math.min(z.a, p.a);                         // energia confiável nas duas medidas
          capt += z.a * z.a / 2;
          // confiabilidade: harmônico cuja medida oscila (batimento, outra corda na mesma frequência) perde peso
          var cc = 1200 * Math.log2(f / ((h + 1) * this.fRef));
          if (this.cnt[h] === 0) { this.mu[h] = cc; this.va[h] = 4; }
          else { var d = cc - this.mu[h]; this.mu[h] += 0.25 * d; this.va[h] += 0.25 * (d * d - this.va[h]); }
          this.cnt[h]++;
          var rel = 1 / (this.va[h] + 0.05);
          if (a > 0.03 * maxA) fh.push({ h: h + 1, f: f, w: a * a * rel });
        }
        if (fh.length) out = this.robustFit(fh);
        if (out) {   // variância recente média dos harmônicos usados (ponderada pela energia)
          var vs = 0, ws = 0;
          for (h = 0; h < fh.length; h++) { var hh = fh[h].h - 1, e2 = Z[hh].a * Z[hh].a; vs += e2 * this.va[hh]; ws += e2; }
          out.vavg = ws > 0 ? vs / ws : 4;
          // incerteza sugerida para o Kalman (cents²)
          out.r = Math.max(0.02, (0.1 + out.resid) * (0.1 + out.resid) + 0.5 * out.vavg);
        }
        if (out) {
          out.amps = Z.map(function (q) { return q.a; });
          out.captured = energy > 0 ? Math.min(1, capt / (energy / W)) : 0;   // fração da potência que está nos harmônicos
          out.rms = Math.sqrt(energy / W);
          out.dn = dn;
        }
      }
    }
    this.prev = Z; this.prevEnd = endIdx;
    return out;
  };
  // Fundamental "puxada" pelo corpo (ressonância do ar/tampo): se h1 discorda dos harmônicos superiores
  // em mais de 3 cents, o ajuste passa a usar só h≥2 (histerese: volta quando a diferença cai abaixo de 2)
  Fine.prototype.robustFit = function (fh) {
    var all = fitSeries(fh), up = [], h1 = null, i;
    if (this.exato) return all;                              // arco, sopro e voz: harmônicos exatos, sem puxão do corpo
    for (i = 0; i < fh.length; i++) { if (fh[i].h === 1) h1 = fh[i]; else up.push(fh[i]); }
    if (!h1 || up.length < 2) { this.dropH1 = false; all.h1dev = 0; all.h1drop = false; return all; }
    var hi = fitSeries(up), dev = 1200 * Math.log2(h1.f / hi.f1);
    // decide pela média recente do desvio: puxão do corpo é constante; batimento oscila e se anula
    this.devAvg = this.devCnt ? this.devAvg + 0.12 * (dev - this.devAvg) : dev; this.devCnt++;
    var lim = this.dropH1 ? 2 : 3;
    this.dropH1 = this.devCnt >= 4 && Math.abs(this.devAvg) > lim;
    var out = this.dropH1 ? hi : all;
    out.h1dev = this.devAvg; out.h1drop = this.dropH1;
    return out;
  };
  // Ajuste ponderado y_h = f_h/h = a + b·h²  (b = a·B/2), b ≥ 0
  function fitSeries(fh) {
    var Sw = 0, Sx = 0, Sy = 0, Sxx = 0, Sxy = 0, i;
    for (i = 0; i < fh.length; i++) {
      var w = fh[i].w, x = fh[i].h * fh[i].h, y = fh[i].f / fh[i].h;
      Sw += w; Sx += w * x; Sy += w * y; Sxx += w * x * x; Sxy += w * x * y;
    }
    var a, b = 0, den = Sw * Sxx - Sx * Sx;
    if (fh.length >= 2 && den > 1e-12 * Sw * Sxx) {
      b = (Sw * Sxy - Sx * Sy) / den; a = (Sy - b * Sx) / Sw;
      if (b < 0 || b > a * 1e-3) { b = Math.max(0, Math.min(b, a * 1e-3)); a = (Sy - b * Sx) / Sw; }
    } else a = Sy / Sw;
    // resíduo ponderado (consistência entre harmônicos), em cents
    var r = 0;
    for (i = 0; i < fh.length; i++) {
      var pred = a + b * fh[i].h * fh[i].h, e = 1200 * Math.log2((fh[i].f / fh[i].h) / pred);
      r += fh[i].w * e * e;
    }
    return { f1: a + b, B: a > 0 ? 2 * b / a : 0, resid: Math.sqrt(r / Sw), n: fh.length, wsum: Sw };
  }

  /* ===================================================================
     SEGUIDOR — mede a CORDA, não um harmônico
     Em violões reais o corpo (ressonância do ar perto de 100 Hz e do tampo
     perto de 200 Hz) "puxa" os harmônicos graves de 1 a 10 cents para cima ou
     para baixo, cada um de um jeito; os de cima de ~350 Hz quase não são
     afetados. Se a leitura segue o harmônico mais forte, ela passeia conforme
     eles se apagam em tempos diferentes. Aqui um filtro de Kalman separa:
        medida_h(t) = c(t) + κ·E(t) + β·(h²−1) + δ_h + ruído
     c  altura da corda (o que vai para a tela)      v  velocidade (tarraxa)
     κ  deslize do ataque: corda tocada forte sobe em proporção à energia E
     β  rigidez da corda (inarmonicidade)            δ_h puxão do corpo em cada harmônico
     δ, β e κ são aprendidos e guardados por corda: no toque seguinte a
     leitura já sai certa.
     Cada medida: lock-in em h·fRef em duas janelas de Hann (nº inteiro de
     períodos) separadas por D amostras; a rotação de fase entre elas dá f_h.
     =================================================================== */
  var CENT = 1200 / Math.LN2;
  function puxaoTipico(f) { return f < 260 ? 4 : f < 480 ? 2 : f < 700 ? 1.2 : 0.8; }   // desvio-padrão (cents) por região
  function Seguidor(sr) {
    this.sr = sr; this.mem = {}; this.wins = {}; this.nw = 0; this.on = false;
    this.buf = new Float64Array(32768);
  }
  Seguidor.prototype.janela = function (W) {
    var w = this.wins[W]; if (w) return w;
    if (++this.nw > 40) { this.wins = {}; this.nw = 1; }
    w = new Float64Array(W); for (var i = 0; i < W; i++) w[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * (i + 0.5) / W);
    return (this.wins[W] = w);
  };
  /* key: nota/corda; fT: frequência certa; c0: desvio aproximado (cents);
     o: {beta, sbeta: rigidez típica e incerteza; kappa, skappa: deslize típico do ataque (0 = nota sustentada: arco, sopro, voz);
         puxao: quanto do puxão do corpo esperar (1 = corda dedilhada; pequeno = arco e sopro, que são harmônicos exatos); livre: instrumento desconhecido} */
  Seguidor.prototype.start = function (key, fT, c0, o) {
    this.guarda();
    o = o || {};
    var H = Math.max(1, Math.min(12, Math.floor(Math.min(this.sr * 0.42, 8000) / fT))), n = 4 + H, h, i;
    this.key = key; this.fT = fT; this.H = H; this.n = n; this.on = true; this.cRef = c0;
    var m = this.mem[key];
    if (m && (m.H !== H || Math.abs(CENT * Math.log(m.fT / fT)) > 60)) m = null;
    this.x = m ? m.x.slice() : new Float64Array(n); this.P = m ? m.P.slice() : new Float64Array(n * n);
    this.s2 = m ? m.s2.slice() : new Float64Array(H); this.Eref = m ? m.Eref : 0;
    this.pri = new Float64Array(n);                       // variância de partida (e limite) de cada termo lento
    this.pri[2] = Math.pow(o.sbeta || 0.04, 2); var sk = o.skappa === undefined ? 3 : o.skappa; this.pri[3] = sk * sk; this.mu2 = o.beta || 0.035;
    var fp = o.puxao === undefined ? 1 : o.puxao; this.livre = this.livre0 = !!o.livre;
    for (h = 1; h <= H; h++) { var s = Math.max(0.3, puxaoTipico(h * fT) * fp); this.pri[3 + h] = s * s; if (!m) this.s2[h - 1] = Math.pow(s * 0.4, 2); }
    if (!m) {
      this.x[2] = this.mu2; this.x[3] = o.kappa === undefined ? 1 : o.kappa;
      for (i = 2; i < n; i++) this.P[i * n + i] = this.pri[i];
      if (H < 3) { this.P[2 * n + 2] = 1e-8; this.x[2] = 0; this.pri[2] = 1e-8; for (i = 4; i < n; i++) { this.P[i * n + i] = 0.04; this.pri[i] = 0.04; } }
    }
    for (i = 0; i < n; i++) { this.P[i] = this.P[i * n] = 0; this.P[n + i] = this.P[i * n + 1] = 0; }
    this.x[0] = c0; this.x[1] = 0; this.P[0] = 225; this.P[n + 1] = 100;
    this.env = new Float64Array(H); this.vira = 0; this.sinal = 0; this.exc = 0; this.nMed = 0; this.ruim = 0; this.last = null; this.tEnd = -1;
    this.eMax = this.enMax = 0; this.eMin = Infinity; this.talvez = !(sk > 0); this.curto = 0; this.desac = 0;
    this.relogio = 0; this.voltas = []; this.sentido = 0; this.treme = false;
  };
  Seguidor.prototype.guarda = function () {
    if (!this.on || this.nMed < 8) return;
    this.mem[this.key] = { H: this.H, fT: this.fT, x: this.x.slice(), P: this.P.slice(), s2: this.s2.slice(), Eref: this.Eref };
  };
  Seguidor.prototype.stop = function () { this.guarda(); this.on = false; };
  Seguidor.prototype.esquece = function (key) { if (key === undefined) this.mem = {}; else { delete this.mem[key]; } this.on = false; };
  // distância (cents) entre uma leitura independente da fundamental e o que o Seguidor prevê para o 1º (ou o 2º) harmônico
  Seguidor.prototype.confere = function (c) {
    var g = this.x[0] + (this.last ? this.last.e * this.x[3] : 0), a = Math.abs(c - g - this.x[4]);
    return this.H > 1 ? Math.min(a, Math.abs(c - g - 3 * this.x[2] - this.x[5])) : a;
  };
  // Mesma corda tocada de novo: mantém tudo o que já sabe, só abre um pouco a incerteza da altura
  Seguidor.prototype.toque = function () {
    if (!this.on) return;
    var n = this.n; this.P[0] += 36; this.x[1] = 0;
    for (var i = 0; i < n; i++) { this.P[n + i] = this.P[i * n + 1] = 0; } this.P[n + 1] = 25;
    for (i = 4; i < n; i++) this.P[i * n + i] = Math.min(this.pri[i], this.P[i * n + i] + 0.02);
    for (i = 0; i < this.H; i++) this.env[i] = 0;
    this.vira = 0; this.exc = 0; this.ruim = 0; this.eMax = this.enMax = 0; this.eMin = Infinity;
  };
  /* ring/mask/end: buffer circular e índice absoluto do fim; onset: índice absoluto do último ataque;
     ruido: rms do ambiente. Devolve null enquanto não há som limpo suficiente depois do ataque. */
  Seguidor.prototype.update = function (ring, mask, end, onset, ruido) {
    var sr = this.sr, H = this.H, n = this.n, x = this.x, P = this.P, i, j, h, k;
    var fRef = this.fT * Math.pow(2, this.cRef / 1200), per = sr / fRef;
    var ini = onset + Math.round(0.012 * sr), disp = end - ini;
    this.curto = Math.max(0, (this.curto || 0) - 0.033);
    var Kmax = Math.max(8, Math.ceil((this.curto > 0 ? 0.11 : 0.2) * fRef)), Kmin = Math.min(Kmax, Math.max(6, Math.ceil(0.055 * fRef)));
    var maxAm = Math.min(0.3 * sr, 26000);                                        // cabe no buffer em qualquer taxa de amostragem
    while (Kmax > 8 && Kmax * per > maxAm) Kmax--;
    if (Kmax * per > 26000) Kmax = Kmin = Math.floor(26000 / per);
    var D = Math.round((this.nMed < 10 ? 0.03 : 0.045) * sr), K = Math.min(Kmax, Math.floor((disp - D) / per));
    if (K < Kmin) { D = Math.round(0.025 * sr); K = Math.min(Kmax, Math.floor((disp - D) / per)); }
    if (K < Kmin) return null;
    var W = Math.round(K * per), L = W + D, st = end - L, w = this.janela(W), b = this.buf, en = 0;
    for (i = 0; i < L; i++) { b[i] = ring[(st + i) & mask]; en += b[i] * b[i]; }
    en /= L;
    var A = this.amp || (this.amp = []), F = this.fr || (this.fr = []), maxA = 0, soma = 0, TP = 2 * Math.PI, ws = 0.5 * W;
    A.length = F.length = H;
    for (h = 1; h <= H; h++) {
      var om = TP * h * fRef / sr, cr = 1, ci = 0, dr = Math.cos(om), di = -Math.sin(om), r1 = 0, i1 = 0, r2 = 0, i2 = 0, p, q, t;
      for (i = 0; i < L; i++) {
        p = b[i] * cr; q = b[i] * ci;
        if (i < W) { t = w[i]; r1 += p * t; i1 += q * t; }
        if (i >= D) { t = w[i - D]; r2 += p * t; i2 += q * t; }
        t = cr * dr - ci * di; ci = cr * di + ci * dr; cr = t;
        if ((i & 2047) === 2047) { t = 1 / Math.sqrt(cr * cr + ci * ci); cr *= t; ci *= t; }
      }
      var a1 = 2 * Math.sqrt(r1 * r1 + i1 * i1) / ws, a2 = 2 * Math.sqrt(r2 * r2 + i2 * i2) / ws;
      A[h - 1] = Math.min(a1, a2); F[h - 1] = Math.atan2(i2 * r1 - r2 * i1, r2 * r1 + i2 * i1);   // Δφ
      soma += a2 * a2 / 2; if (A[h - 1] > maxA) maxA = A[h - 1];
    }
    var capt = en > 0 ? Math.min(1, soma / en) : 0;
    // ---- previsão
    var tm = end - L / 2, dt = this.tEnd >= 0 ? Math.min(0.5, (tm - this.tEnd) / sr) : 0.033; this.tEnd = Math.max(this.tEnd, tm);
    if (dt <= 0) dt = 1e-3;
    if (this.vira > 0 && Math.abs(x[1]) > 5) this.vira = Math.max(this.vira, 0.12);   // continua girando enquanto a velocidade não zera
    var girando = this.vira > 0; this.vira = Math.max(0, this.vira - dt);
    var qv = girando ? 6400 : 40, qc = girando ? 4 : (this.qc || 0.02), fv = girando ? 1 : Math.exp(-dt / 0.12);
    x[0] += x[1] * dt; x[1] *= fv;
    for (j = 0; j < n; j++) P[j] += dt * P[n + j];
    for (j = 0; j < n; j++) P[j * n] += dt * P[j * n + 1];
    for (j = 0; j < n; j++) P[n + j] *= fv;
    for (j = 0; j < n; j++) P[j * n + 1] *= fv;
    P[0] += qc * dt; P[n + 1] += qv * dt;
    /* β e δ voltam bem devagar para o valor típico (memória de ~50 s): a divisão entre "altura da corda" e
       "puxão de cada harmônico" fica sempre a mais provável para o som recente, e não presa ao que se viu no ataque */
    var ro = Math.min(0.2, (this.ro || 0.02) * dt), fo = 1 - ro;
    for (i = 2; i < n; i++) {
      if (i === 3 || !(this.pri[i] > 0)) continue;
      x[i] = i === 2 ? this.mu2 + (x[2] - this.mu2) * fo : x[i] * fo;
      for (j = 0; j < n; j++) { P[i * n + j] *= fo; P[j * n + i] *= fo; }
      P[i * n + i] += this.pri[i] * (1 - fo * fo);
    }
    // ---- energia relativa (deslize do ataque)
    var E = 0; for (h = 0; h < H; h++) E += A[h] * A[h];
    if (E > this.Eref) {
      if (this.Eref > 0) { var rr = E / this.Eref; x[3] = Math.min(20, x[3] * rr); for (j = 0; j < n; j++) { P[3 * n + j] *= rr; P[j * n + 3] *= rr; } if (P[3 * n + 3] > 16) { var qq = Math.sqrt(16 / P[3 * n + 3]); for (j = 0; j < n; j++) { P[3 * n + j] *= qq; P[j * n + 3] *= qq; } } }
      this.Eref = E;
    }
    var e = this.Eref > 0 ? E / this.Eref : 0, passou = (st - onset) / sr;
    if (this.livre && passou > 0.35 && passou < 0.6 && E > 0.7 * this.eMax) {
      this.livre = false;
      for (h = 1; h <= H; h++) { i = 3 + h; x[i] = 0; for (j = 0; j < n; j++) P[i * n + j] = P[j * n + i] = 0; this.pri[i] = Math.min(this.pri[i], 0.25); P[i * n + i] = this.pri[i]; }
      P[0] += 4;
    }
    /* O deslize só existe em corda solta que vai se apagando. Se a energia volta a crescer sem um toque novo
       (arco, sopro, voz), não há deslize; se a nota "sustentada" se apaga depressa, era uma corda dedilhada. */
    if (E > this.eMax) this.eMax = E; if (en > this.enMax) this.enMax = en;
    if (passou > 0.12) { if (E < this.eMin) this.eMin = E; }
    if (x[3] > 0 || P[3 * n + 3] > 0) { if (E > 3 * this.eMin) { x[3] = 0; for (j = 0; j < n; j++) P[3 * n + j] = P[j * n + 3] = 0; } }
    else if (this.talvez && passou < 0.8 && E < 0.35 * this.eMax) { this.talvez = false; P[3 * n + 3] = 4; this.pri[3] = 4; }
    // ---- medidas de cada harmônico
    var z = [], idade = (st - onset) / sr, ra = 2.45 * (ruido || 2e-4) * 3 / Math.sqrt(W), soW = 0, NC = Math.max(1, W / sr / dt * 0.4), amb = sr / D;
    for (h = 1; h <= H; h++) {
      var a = A[h - 1]; if (a > this.env[h - 1]) this.env[h - 1] = a; else this.env[h - 1] = Math.max(a, this.env[h - 1] * Math.exp(-dt / 0.35));
      if (a < 3 * ra || a < 0.0015 * maxA) continue;
      var dip = this.env[h - 1] / a, fq = h * this.fT;
      var sn = 1731 / fq * 0.53 * ra / (1.41 * a) / (TP * D / sr), tr = (fq < 300 ? 8 : 3) * Math.exp(-idade / (fq < 300 ? 0.05 : 0.03));
      z.push({ h: h, a: a, fq: fq, df: F[h - 1] * sr / (TP * D), R: 0.02 + sn * sn + tr * tr + this.s2[h - 1] * Math.min(200, dip * dip), z: NaN });
    }
    if (!z.length) { this.ruim++; return null; }
    // desvio medido (cents); a rotação de fase é ambígua a cada `amb` Hz: escolhe a volta mais perto do previsto
    var ler = function (q) {
      var hb = q.h * q.h - 1; q.pred = x[0] + e * x[3] + x[2] * hb + x[3 + q.h];
      var fp = q.fq * Math.pow(2, q.pred / 1200), f = q.h * fRef + q.df; f += amb * Math.round((fp - f) / amb);
      q.z = f > 0 ? CENT * Math.log(f / q.fq) : NaN; return q.z - q.pred;
    };
    // ---- todos os harmônicos indo para o mesmo lado = a corda mudou (tarraxa), não o corpo
    var ord = [], vmin = Infinity;
    for (i = 0; i < z.length; i++) {
      if (z[i].fq > 1300 && ord.length) break;
      h = z[i].h; var hb1 = h * h - 1, inn = ler(z[i]); if (!isFinite(inn)) continue;
      // incerteza da PREVISÃO deste harmônico (c e o puxão dele são incertos separados, mas a soma é bem conhecida)
      var q0 = P[0] + e * P[3 * n] + hb1 * P[2 * n] + P[(3 + h) * n], q3 = P[3] + e * P[3 * n + 3] + hb1 * P[2 * n + 3] + P[(3 + h) * n + 3],
        q2 = P[2] + e * P[3 * n + 2] + hb1 * P[2 * n + 2] + P[(3 + h) * n + 2], qh = P[3 + h] + e * P[3 * n + 3 + h] + hb1 * P[2 * n + 3 + h] + P[(3 + h) * n + 3 + h],
        vp = Math.max(0, q0 + e * q3 + hb1 * q2 + qh);
      vmin = Math.min(vmin, vp);
      ord.push({ inn: inn, wt: 1 / (z[i].R + vp) }); soW += ord[ord.length - 1].wt;
    }
    if (!ord.length) { this.ruim++; return null; }
    ord.sort(function (u, v) { return u.inn - v.inn; });
    var ac = 0, med = ord[0].inn, sc = Math.sqrt(1 / soW + vmin);            // mediana ponderada: um harmônico só não engana
    for (i = 0; i < ord.length; i++) { ac += ord[i].wt; if (ac >= soW / 2) { med = ord[i].inn; break; } }
    var lim = Math.max(this.lim || 0.7, 2.2 * sc), sg = med > lim ? 1 : med < -lim ? -1 : 0;
    if (sg && ord.length >= 3) { var juntos = 0; for (i = 0; i < ord.length; i++) if (ord[i].inn * sg > 0.6 * lim) juntos++; if (juntos < 0.6 * ord.length) sg = 0; }
    if (sg && sg === this.sinal) this.exc++; else this.exc = sg ? 1 : 0; this.sinal = sg;
    // vai e volta depressa (vibrato, arco): não é tarraxa
    this.relogio += dt;
    var sv = Math.abs(x[1]) > 12 ? (x[1] > 0 ? 1 : -1) : 0;
    if (sv && sv === -this.sentido) this.voltas.push(this.relogio); if (sv) this.sentido = sv;
    while (this.voltas.length && this.voltas[0] < this.relogio - 0.9) this.voltas.shift();
    this.treme = this.voltas.length >= 2;
    if (this.treme) { this.exc = 0; if (Math.abs(med) < 15) sg = 0; }
    if (this.exc >= 2 || (sg && Math.abs(med) > 6 * Math.max(0.5, sc))) {
      if (!(this.vira > 0)) { P[0] += med * med; P[n + 1] += 400; }
      this.vira = 0.3; this.curto = 0.5; this.exc = 0;
    }
    for (i = 0; i < z.length; i++) { ler(z[i]); z[i].pred0 = z[i].pred; }
    // ---- atualização, um harmônico de cada vez, do grave para o agudo (cada um deixa a previsão do próximo mais certa)
    var g = this.g || (this.g = new Float64Array(64));
    for (k = 0; k < z.length; k++) {
      h = z[k].h; var hb = h * h - 1, y = ler(z[k]); z[k].uso = 0;
      if (!isFinite(y)) continue;
      for (i = 0; i < n; i++) g[i] = P[i * n] + e * P[i * n + 3] + hb * P[i * n + 2] + P[i * n + 3 + h];
      var hph = g[0] + e * g[3] + hb * g[2] + g[3 + h];
      if (k > 0 && (3 * Math.sqrt(hph) * z[k].fq / 1731 > amb / 2 || Math.abs(y) * z[k].fq / 1731 > 0.3 * amb)) continue;   // previsão ainda incerta: não dá para saber em que volta a fase está
      var S = z[k].R * NC, lm = 2.5 * Math.sqrt(hph + z[k].R);
      if (Math.abs(y) > lm) S *= Math.pow(Math.abs(y) / lm, this.livre0 ? 2 : 4);                    // medida fora do padrão pesa pouco
      var iS = 1 / (S + hph); z[k].uso = 1;
      for (i = 0; i < n; i++) x[i] += g[i] * iS * y;
      for (i = 0; i < n; i++) for (j = i; j < n; j++) { P[i * n + j] -= g[i] * iS * g[j]; P[j * n + i] = P[i * n + j]; }
    }
    // ---- quanto cada harmônico oscila em volta do que se espera dele
    for (k = 0; k < z.length; k++) {
      if (!z[k].uso) continue;
      h = z[k].h; var rs = ler(z[k]);
      this.s2[h - 1] += Math.min(0.5, dt * 2.5) * (Math.min(400, rs * rs) - this.s2[h - 1]); if (this.s2[h - 1] < 0.004) this.s2[h - 1] = 0.004;
      // desvio impossível para o puxão do corpo (volta de fase errada, outra corda): recomeça este harmônico
      if (Math.abs(x[3 + h]) > 4.5 * Math.sqrt(this.pri[3 + h])) { x[3 + h] = 0; for (j = 0; j < n; j++) P[(3 + h) * n + j] = P[j * n + 3 + h] = 0; P[(3 + h) * n + 3 + h] = this.pri[3 + h]; }
    }
    if (x[2] < 0) x[2] = 0; if (x[3] < 0) x[3] = 0; if (x[3] > 20) x[3] = 20;
    // desacordo entre os harmônicos: numa corda solta é de décimos de cent; com vibrato (arco, voz, sopro) passa de vários cents
    if (z.length > 1) {
      var ds = []; for (i = 0; i < z.length; i++) if (isFinite(z[i].z)) ds.push(Math.abs(z[i].z - z[i].pred0 - med));
      ds.sort(function (u, v) { return u - v; }); if (ds.length) this.desac += Math.min(1, dt * 6) * (ds[ds.length >> 1] - this.desac);
    }
    this.nMed++; this.ruim = capt < 0.1 ? this.ruim + 1 : 0;
    var atraso = (end - tm) / sr, ca = x[0] + x[1] * atraso * Math.max(0, Math.min(1, (Math.abs(x[1]) - 2) / 4));   // compensa o atraso da janela quando a altura está andando
    if (Math.abs(ca + e * x[3] - this.cRef) > 0.7) this.cRef = ca + e * x[3];
    this.last = { c: x[0], agora: ca, v: x[1], e: e, kappa: x[3], beta: x[2], sig: Math.sqrt(Math.max(0, P[0])), firme: sc, girando: girando, captured: capt, amps: A.slice(), z: z, W: W, K: K, desac: this.desac, treme: this.treme, med: med, lim: lim, som: this.enMax > 0 ? en / this.enMax : 1 };
    return this.last;
  };

  /* Filtro de Kalman para o valor mostrado (cents): estado = [desvio, velocidade].
     q: quanto o desvio pode mudar (suavização); r: incerteza de cada medida. */
  function Kalman() { this.reset(0); }
  Kalman.prototype.reset = function (c) { this.c = c; this.v = 0; this.P = [[25, 0], [0, 100]]; this.init = false; this.bad = 0; };
  Kalman.prototype.step = function (z, r, dt, q) {
    if (!this.init) { this.reset(z); this.init = true; this.P = [[r, 0], [0, 50]]; return this.c; }
    var P = this.P;
    // previsão (velocidade constante)
    this.c += this.v * dt;
    var p00 = P[0][0] + dt * (P[1][0] + P[0][1]) + dt * dt * P[1][1] + q * dt * dt * dt / 3;
    var p01 = P[0][1] + dt * P[1][1] + q * dt * dt / 2;
    var p11 = P[1][1] + q * dt;
    // atualização
    var S = p00 + r, inn = z - this.c;
    if (inn * inn > 25 * S) { if (++this.bad >= 3) { this.reset(z); this.init = true; this.P = [[r, 0], [0, 50]]; return this.c; } }
    else this.bad = 0;
    var k0 = p00 / S, k1 = p01 / S;
    this.c += k0 * inn; this.v += k1 * inn;
    this.P = [[(1 - k0) * p00, (1 - k0) * p01], [p01 - k1 * p00, p11 - k1 * p01]];
    return this.c;
  };

  /* Média no tempo ponderada pela ENERGIA (teorema da frequência média):
     cada medida pesa pelo quadrado da amplitude dos harmônicos e pela
     confiabilidade. Remove o efeito de batimentos lentos.
     Detector de mudança: se as medidas novas ficam seguidamente do mesmo
     lado (tarraxa girando), descarta as antigas para não atrasar. */
  function EnergyAvg() { this.reset(); }
  EnergyAvg.prototype.reset = function () { this.buf = []; this.env = 0; };
  EnergyAvg.prototype.push = function (t, c, e, T) {
    // energia RELATIVA ao volume do momento: pesa os vales do batimento, mas não favorece o início (mais forte) da nota
    this.env = this.env ? this.env * 0.85 + e * 0.15 : e;
    var w = this.env > 0 ? e / this.env : 1;
    this.buf.push({ t: t, c: c, e: w });
    while (this.buf.length > 1 && this.buf[0].t < t - T) this.buf.shift();
    // detector de mudança: últimas 4 medidas × trecho anterior a elas
    var n = this.buf.length;
    if (n >= 6) {
      var old = this.stats(0, n - 4), rm = 0;
      for (var i = n - 4; i < n; i++) rm += this.buf[i].c / 4;
      if (Math.abs(rm - old.m) > Math.max(1.3, 3.5 * old.sd)) this.buf = this.buf.slice(-4);
    }
    return this.value();
  };
  // descarta as medidas anteriores a t0 (ex.: o ataque, mais agudo, depois que a nota assentou)
  EnergyAvg.prototype.trimBefore = function (t0) {
    var k = 0; while (k < this.buf.length - 1 && this.buf[k].t < t0) k++;
    if (k) this.buf = this.buf.slice(k);
  };
  EnergyAvg.prototype.stats = function (a, b) {
    var se = 0, sc = 0, sv = 0, i;
    for (i = a; i < b; i++) { se += this.buf[i].e; sc += this.buf[i].e * this.buf[i].c; }
    var m = se > 0 ? sc / se : 0;
    for (i = a; i < b; i++) { var d = this.buf[i].c - m; sv += this.buf[i].e * d * d; }
    return { m: m, sd: se > 0 ? Math.sqrt(sv / se) : 0 };
  };
  EnergyAvg.prototype.value = function () {
    var se = 0, sc = 0;
    for (var i = 0; i < this.buf.length; i++) { se += this.buf[i].e; sc += this.buf[i].e * this.buf[i].c; }
    return se > 0 ? sc / se : null;
  };
  EnergyAvg.prototype.spread = function () {
    var m = this.value(); if (m === null) return 0;
    var se = 0, sv = 0;
    for (var i = 0; i < this.buf.length; i++) { var d = this.buf[i].c - m; se += this.buf[i].e; sv += this.buf[i].e * d * d; }
    return se > 0 ? Math.sqrt(sv / se) : 0;
  };

  var api = { Detector: Detector, FFT: FFT, Fine: Fine, Kalman: Kalman, EnergyAvg: EnergyAvg, fitSeries: fitSeries, Seguidor: Seguidor };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.CifraPitch = api;
})(this);

{
  // e-mail link, assembled here so scrapers don't read it from the HTML
  const m = document.getElementById('mail');
  if (m) {
    const a = m.dataset.u + '@' + m.dataset.d;
    m.href = 'mailto:' + a;
    m.textContent = a;
  }

  // hide the CV button until files/Yifei_Hu_CV.pdf has been uploaded
  const cv = document.querySelector('a[href="files/Yifei_Hu_CV.pdf"]');
  if (cv && location.protocol.startsWith('http')) {
    fetch(cv.href, { method: 'HEAD' }).then(r => { if (!r.ok) cv.remove(); }).catch(() => {});
  }

  // small seeded random generator so the decorative thumbnails look the same on every load
  const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const gauss = r => { let u = 0; for (let i = 0; i < 4; i++) u += r(); return (u - 2) / 0.58; };
  const put = (id, html) => { const el = document.getElementById(id); if (el) el.innerHTML = html; };
  const dot = (x, y, r, fill, op) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${fill}"${op ? ` fill-opacity="${op}"` : ''}/>`;

  // Manhattan-style plot (GenSalt)
  {
    const r = rng(7), out = [];
    const n = 22, x0 = 14, w = 212, base = 128;
    for (let c = 0; c < n; c++) {
      const xa = x0 + c * w / n, xb = xa + w / n - 2;
      const col = c % 2 ? 'var(--blue-pale)' : 'var(--blue)';
      for (let i = 0; i < 26; i++) {
        const y = base - (-Math.log10(r() + 1e-4)) * 17;
        out.push(dot(xa + r() * (xb - xa), Math.max(y, 56), 1.6, col));
      }
      if (c === 9) for (let i = 0; i < 14; i++) {
        const t = i / 13, x = xa + (xb - xa) * t;
        out.push(dot(x, base - 20 - 86 * Math.sin(Math.PI * t) * (0.6 + 0.4 * r()), 2, 'var(--red)'));
      }
    }
    out.push(`<path d="M10 40 H230" stroke="var(--red)" stroke-dasharray="3 4" stroke-width="1"/>`);
    out.push(`<path d="M10 132 H230" stroke="var(--line)" stroke-width="1.5"/>`);
    out.push(`<text x="14" y="146">chromosomes 1–22</text>`);
    put('t-gwas', out.join(''));
  }

  // SHAP beeswarm (SHAPTrack)
  {
    const r = rng(11), out = [];
    const rows = [24, 47, 70, 93, 116], spread = [62, 48, 36, 26, 16];
    out.push(`<path d="M120 10 V132" stroke="var(--line)" stroke-width="1.5"/>`);
    rows.forEach((y, k) => {
      for (let i = 0; i < 40; i++) {
        const v = gauss(r), x = 120 + v * spread[k];
        const hi = (v > 0) !== (r() < 0.15);
        out.push(dot(Math.min(228, Math.max(12, x)), y + (r() - 0.5) * 9, 2.2, hi ? 'var(--red)' : 'var(--blue)', 0.85));
      }
    });
    out.push(`<text x="14" y="146">SHAP value</text><text class="r" x="226" y="146">high · low feature</text>`);
    put('t-shap', out.join(''));
  }

  // tissue section with a highlighted neighbourhood (spatial omics)
  {
    const r = rng(23), out = [];
    out.push(`<circle cx="150" cy="72" r="38" fill="var(--red-pale)" stroke="var(--red)" stroke-dasharray="4 4"/>`);
    for (let y = 14; y < 136; y += 11) for (let x = 12; x < 232; x += 11) {
      const px = x + (r() - 0.5) * 6 + (y % 22 ? 5 : 0), py = y + (r() - 0.5) * 6;
      const d = Math.hypot(px - 150, py - 72);
      const fill = d < 34 && r() < 0.55 ? 'var(--red)' : r() < 0.35 ? 'var(--blue)' : 'var(--blue-pale)';
      out.push(dot(px, py, 3.2, fill));
    }
    put('t-spatial', out.join(''));
  }

  // perturbation -> expression response heat map (Virtual Cell Challenge)
  {
    const r = rng(5), out = [];
    out.push(`<circle cx="34" cy="75" r="16" fill="var(--red)"/><path d="M56 75 H82" stroke="var(--ink)" stroke-width="2"/><path d="M78 69 L86 75 L78 81" fill="none" stroke="var(--ink)" stroke-width="2"/>`);
    for (let i = 0; i < 7; i++) for (let j = 0; j < 9; j++) {
      const v = gauss(r) * 0.5 + (j < 3 && i < 4 ? 0.9 : 0);
      const fill = v > 0 ? 'var(--red)' : 'var(--blue)';
      const op = Math.min(0.9, 0.12 + Math.abs(v) * 0.5).toFixed(2);
      out.push(`<rect x="${96 + j * 14.5}" y="${22 + i * 15}" width="13" height="13.5" rx="2" fill="${fill}" fill-opacity="${op}"/>`);
    }
    out.push(`<text x="16" y="110">perturbation</text><text class="r" x="226" y="140">genes</text>`);
    put('t-vcc', out.join(''));
  }
}

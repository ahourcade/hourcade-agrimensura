// Nube de puntos animada: simula el barrido del escáner láser SLAM
(() => {
  const cv = document.getElementById('nube');
  if (!cv) return;
  const ctx = cv.getContext('2d');
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Generador pseudoaleatorio fijo para que la escena sea siempre igual
  let s = 7;
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const P = [];
  const add = (x, y, z) => P.push([x, y, z]);

  // Terreno con ondulación suave
  for (let i = 0; i < 9000; i++) {
    const x = r() * 16 - 8, z = r() * 12 - 6;
    add(x, Math.sin(x * .5) * .18 + Math.cos(z * .7) * .12, z);
  }
  // Edificio con ventanas (fachadas sin puntos en los vanos)
  const bx = -3.2, bz = -1.5, bw = 4.2, bd = 3, bh = 4.4;
  const vano = (u, v) => (u % 1.05) > .35 && (u % 1.05) < .8 && (v % 1.1) > .45 && (v % 1.1) < .95 && v > .4;
  for (let i = 0; i < 9000; i++) {
    const v = r() * bh, cara = r();
    if (cara < .35) { const u = r() * bw; if (!vano(u, v)) add(bx + u, v, bz + bd); }
    else if (cara < .6) { const u = r() * bd; if (!vano(u, v)) add(bx + bw, v, bz + u); }
    else if (cara < .8) { add(bx + r() * bw, bh, bz + r() * bd); }
    else { const u = r() * bw; if (!vano(u, v)) add(bx + u, v, bz); }
  }
  // Árboles
  [[3.2, 1.8, 1.3], [5, -1.8, 1.1], [-5.6, 2.6, 1.2]].forEach(([tx, tz, rad]) => {
    for (let i = 0; i < 1300; i++) {
      const a = r() * 6.283, b = Math.acos(2 * r() - 1), k = rad * (.75 + r() * .25);
      add(tx + k * Math.sin(b) * Math.cos(a), 2.4 + k * Math.cos(b) * .9, tz + k * Math.sin(b) * Math.sin(a));
    }
    for (let i = 0; i < 160; i++) add(tx + (r() - .5) * .16, r() * 1.6, tz + (r() - .5) * .16);
  });
  // Ducto sobre el terreno
  for (let i = 0; i < 2200; i++) {
    const x = r() * 14 - 7, a = r() * 6.283;
    add(x, .55 + Math.sin(a) * .28, 4 + Math.cos(a) * .28);
  }

  // Color por altura: monte → trigo → hueso
  const col = y => {
    const t = Math.min(1, Math.max(0, y / 4.6));
    const c = t < .5
      ? [[46, 98, 66], [201, 162, 74]].reduce((a, b) => a.map((v, i) => v + (b[i] - v) * t * 2))
      : [[201, 162, 74], [243, 240, 232]].reduce((a, b) => a.map((v, i) => v + (b[i] - v) * (t - .5) * 2));
    return `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`;
  };
  // Orden de aparición: distancia al recorrido del escáner (de izquierda a derecha)
  P.forEach(p => { p.push(col(p[1]), (p[0] + 8) / 16 + r() * .06); });
  const pal = {};
  P.forEach(p => (pal[p[3]] ||= []).push(p));
  const grupos = Object.entries(pal);

  let W, H, dpr, ang = .6, prog = quieto ? 1.2 : .7, visible = true, ult = 0;
  const medir = () => {
    dpr = Math.min(2, devicePixelRatio || 1);
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr;
  };
  const dibujar = () => {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const ca = Math.cos(ang), sa = Math.sin(ang), esc = Math.min(W, H * 1.6) / 15;
    const tam = Math.max(1.1, esc / 38);
    for (const [c, pts] of grupos) {
      ctx.fillStyle = c;
      for (const p of pts) {
        if (p[4] > prog) continue;
        const x = p[0] * ca - p[2] * sa, z = p[0] * sa + p[2] * ca + 14;
        const y = p[1] - 1.6;
        const k = 14 / z;
        const px = W / 2 + x * esc * k, py = H * .74 - (y * .92 - (z - 14) * .22) * esc * k;
        ctx.globalAlpha = Math.min(1, .35 + (p[4] > prog - .05 ? 1 : .6));
        ctx.fillRect(px, py, tam, tam);
      }
    }
    ctx.globalAlpha = 1;
    // Línea de barrido del escáner
    if (prog < 1.06) {
      const sx = W * (.08 + Math.min(prog, 1) * .84);
      const g = ctx.createLinearGradient(sx - 60, 0, sx, 0);
      g.addColorStop(0, 'rgba(201,162,74,0)'); g.addColorStop(1, 'rgba(201,162,74,.35)');
      ctx.fillStyle = g; ctx.fillRect(sx - 60, 0, 60, H);
      ctx.fillStyle = '#C9A24A'; ctx.fillRect(sx, 0, 1.5, H);
    }
  };
  const loop = t => {
    if (!visible) return;
    const dt = Math.min(50, t - (ult || t)); ult = t;
    ang += dt * .00012;
    prog = prog > 1.6 ? 0 : prog + dt * .00016;
    dibujar();
    requestAnimationFrame(loop);
  };
  medir(); dibujar();
  addEventListener('resize', () => { medir(); dibujar(); });
  if (quieto) return;
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible) { ult = 0; requestAnimationFrame(loop); }
  }).observe(cv);
})();

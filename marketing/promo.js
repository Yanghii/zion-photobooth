// Kịch bản video quảng cáo Zion Photobooth — 1080×1920, 30 fps, 25 giây
(() => {
  const Z = window.__zion, W = 1080, H = 1920, FPS = 30, DUR = 25;
  const C = { pink: '#ff4fa0', lime: '#c6f35c', lav: '#b9a5ff', butter: '#ffe066', ink: '#15111c', paper: '#fffdf8', bg: '#f1eaff', sky: '#7cd4ff', zalo: '#0068ff' };
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d');
  const R = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const eo = t => 1 - Math.pow(1 - clamp(t), 3);              // ease out
  const back = t => { t = clamp(t); const c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
  const EMO = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';

  /* Ảnh mẫu đẹp hơn cho quảng cáo: chân dung cách điệu, không có chữ */
  function portrait(i) {
    const c = document.createElement('canvas'); c.width = 900; c.height = 1100; const g = c.getContext('2d'), r = R(i * 31 + 3);
    const pals = [['#ffb3c7', '#7b5cd6'], ['#a5f0ff', '#2f6bd6'], ['#ffe08a', '#ff5c8a'], ['#c8ffb0', '#1fa37a'], ['#f3c4ff', '#8a3ffc'], ['#ffd2b0', '#e8573f']];
    const [a, b] = pals[i % pals.length], gr = g.createLinearGradient(0, 0, 900, 1100); gr.addColorStop(0, a); gr.addColorStop(1, b); g.fillStyle = gr; g.fillRect(0, 0, 900, 1100);
    for (let k = 0; k < 16; k++) { g.globalAlpha = .1 + r() * .2; g.fillStyle = '#fff'; g.beginPath(); g.arc(r() * 900, r() * 760, 30 + r() * 120, 0, 7); g.fill(); }
    g.globalAlpha = 1; const n = i % 3 === 1 ? 2 : 1;
    for (let p = 0; p < n; p++) { const s = n === 1 ? 1 : .8, cx = (n === 1 ? 450 : p ? 610 : 290), base = 1100 + (p ? 24 : 0), sh = base - 330 * s;
      g.fillStyle = 'rgba(25,18,38,.58)'; g.beginPath(); g.ellipse(cx, base, 300 * s, 330 * s, 0, Math.PI, 0); g.fill();
      g.beginPath(); g.arc(cx, sh - 120 * s, 138 * s, 0, 7); g.fill();
      g.fillStyle = 'rgba(255,255,255,.9)'; g.font = `${120 * s}px ${EMO}`; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(['✌️', '🫶', '😎', '🥳'][(i + p) % 4], cx + (p ? -150 : 150) * s, sh - 20 * s); }
    return { img: c, prev: c, zoom: 1, ox: 0, oy: 0, filter: null, sample: false };
  }
  const PH = Array.from({ length: 9 }, (_, i) => portrait(i));

  function print(themeId, w, h, layout) {
    const th = Z.THEMES[themeId], c = document.createElement('canvas'); c.width = w; c.height = h;
    const st = { W: w, H: h, layout, theme: themeId, pad: th.pad, gap: th.gap, radius: th.radius, borderW: th.borderW, borderColor: th.borderColor, filter: th.filter, footer: true, brand: true, bgOverride: null, photos: PH.slice(0, Z.LAYOUTS[layout].cells.length), items: [] };
    st.items = Z.themeItems(th, st); Z.render(c.getContext('2d'), st); return c;
  }
  const SHOW = ['wedding', 'birthdayPop', 'love', 'tet', 'disco', 'kpop', 'grad', 'newyear', 'yep', 'beach', 'magazine', 'candy'];
  const catName = Object.fromEntries(Z.CATS);
  const P = {}; SHOW.forEach(id => P[id] = print(id, 800, 1200, '2x2'));
  const strip = print('film', 400, 1200, '1x4'), four = print('weddingRose', 800, 1200, '2x3'), sq = print('birthday', 900, 900, '2x2');

  /* ---------- Công cụ vẽ ---------- */
  function rr(X, Y, w, h, r) { x.beginPath(); x.roundRect(X, Y, w, h, r); }
  function dots(bg, dot) { x.fillStyle = bg; x.fillRect(0, 0, W, H); x.fillStyle = dot; for (let yy = 0; yy < H; yy += 36) for (let xx = 0; xx < W; xx += 36) { x.beginPath(); x.arc(xx + 18, yy + 18, 2.6, 0, 7); x.fill(); } }
  function hardText(t, X, Y, size, fill, shadow = C.ink, font = 'Bungee', off = 8, align = 'center', stroke = C.ink) {
    x.font = `${size}px "${font}", sans-serif`; x.textAlign = align; x.textBaseline = 'middle';
    x.lineJoin = 'round'; x.lineWidth = size * .09;
    x.fillStyle = shadow; x.strokeStyle = shadow; x.strokeText(t, X + off, Y + off); x.fillText(t, X + off, Y + off);
    x.strokeStyle = stroke; x.strokeText(t, X, Y); x.fillStyle = fill; x.fillText(t, X, Y);
  }
  function pill(t, X, Y, size, bg, fg, font = 'Be Vietnam Pro', weight = 800, padX = .7) {
    x.font = `${weight} ${size}px "${font}", sans-serif`; const w = x.measureText(t).width + size * padX * 2, h = size * 1.9;
    x.fillStyle = C.ink; rr(X - w / 2 + 7, Y - h / 2 + 7, w, h, h / 2); x.fill();
    x.fillStyle = bg; rr(X - w / 2, Y - h / 2, w, h, h / 2); x.fill(); x.lineWidth = 5; x.strokeStyle = C.ink; x.stroke();
    x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, X, Y + size * .04); return w;
  }
  function card(img, X, Y, w, rot, shadow = C.lav, sc = 1) {
    const h = w * img.height / img.width; x.save(); x.translate(X, Y); x.rotate(rot); x.scale(sc, 1);
    x.fillStyle = C.ink; x.fillRect(-w / 2 + 18, -h / 2 + 18, w + 6, h + 6); x.fillStyle = shadow; x.fillRect(-w / 2 + 14, -h / 2 + 14, w, h);
    x.drawImage(img, -w / 2, -h / 2, w, h); x.lineWidth = 6; x.strokeStyle = C.ink; x.strokeRect(-w / 2, -h / 2, w, h); x.restore(); return h;
  }
  function star(X, Y, r, color, rot) { x.save(); x.translate(X, Y); x.rotate(rot); x.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, rad = i % 2 ? r * .38 : r; x.lineTo(Math.cos(a) * rad, Math.sin(a) * rad); } x.closePath();
    x.fillStyle = color; x.fill(); x.lineWidth = r * .12; x.strokeStyle = C.ink; x.stroke(); x.restore(); }
  function ticker(t, Y, bg, fg, speed = 220) {
    x.fillStyle = bg; x.fillRect(0, Y, W, 92); x.fillStyle = C.ink; x.fillRect(0, Y, W, 6); x.fillRect(0, Y + 86, W, 6);
    const msg = 'ZION PHOTOBOOTH ✦ CHỤP LÀ DÍNH ✦ 56 CONCEPT ✦ ZALO 0888 191 504 ✦ '; x.font = '44px "Bungee", sans-serif'; x.textBaseline = 'middle'; x.textAlign = 'left';
    const mw = x.measureText(msg).width; let ox = -((t * speed) % mw); x.fillStyle = fg; for (; ox < W; ox += mw) x.fillText(msg, ox, Y + 48);
  }

  /* ---------- Các cảnh ---------- */
  function s1(t) { // 0–3s: logo
    dots(C.lime, 'rgba(21,17,28,.14)');
    star(170, 380, 90 * back(t * 2), C.butter, t * 1.2); star(910, 520, 60 * back(t * 2 - .3), C.pink, -t); star(880, 1500, 80 * back(t * 2 - .5), C.sky, t * .8);
    const a = back((t - .15) * 1.8), b = back((t - .45) * 1.8);
    x.save(); x.translate(W / 2, 800); x.scale(a, a); x.rotate(-.05); hardText('ZION', 0, 0, 260, C.pink, C.ink, 'Bungee', 14); x.restore();
    x.save(); x.translate(W / 2, 1010); x.scale(b, b); x.rotate(.03); hardText('PHOTOBOOTH', 0, 0, 124, C.paper, C.ink, 'Bungee', 10); x.restore();
    if (t > 1.1) { x.save(); x.translate(W / 2, 1210); const k = back((t - 1.1) * 2.5); x.scale(k, k); x.rotate(-.04); pill('chụp là dính ✦', 0, 0, 64, C.butter, C.ink); x.restore(); }
    if (t > 1.6) { x.globalAlpha = eo((t - 1.6) * 2); x.font = '700 44px "Space Mono", monospace'; x.fillStyle = C.ink; x.textAlign = 'center'; x.fillText('photobooth cho mọi bữa tiệc', W / 2, 1360); x.globalAlpha = 1; }
    ticker(t, 1700, C.pink, C.ink);
  }
  function s2(t) { // 3–12s: lật qua các concept
    dots(C.bg, 'rgba(21,17,28,.12)'); ticker(t, 0, C.lime, C.ink);
    const k = back(t * 2.2); x.save(); x.translate(W / 2, 250); x.scale(k, k); hardText('56 CONCEPT', 0, 0, 120, C.pink, C.ink, 'Bungee', 9); x.restore();
    x.font = '800 50px "Be Vietnam Pro", sans-serif'; x.fillStyle = C.ink; x.textAlign = 'center'; x.globalAlpha = eo(t * 2 - .3); x.fillText('Cưới · Sinh nhật · Tết · Tất niên…', W / 2, 375); x.globalAlpha = 1;
    const per = .72, idx = Math.min(SHOW.length - 1, Math.floor(t / per)), ph = (t % per) / per, id = SHOW[idx];
    const flip = ph < .22 ? Math.abs(Math.cos(eo(ph / .22) * Math.PI / 2 + Math.PI / 2)) : 1;
    const sway = Math.sin(t * 2.2) * .035;
    card(P[id], W / 2, 1050, 720, sway, [C.lav, C.pink, C.sky, C.butter][idx % 4], Math.max(.04, idx === 0 && t < per * .22 ? eo(ph / .22) : flip));
    const th = Z.THEMES[id];
    x.save(); x.translate(W / 2, 1720); x.rotate(-.03); pill(th.name, 0, 0, 60, C.butter, C.ink); x.restore();
    x.font = '700 38px "Space Mono", monospace'; x.fillStyle = C.ink; x.textAlign = 'center'; x.fillText('✦ ' + (catName[th.cat] || '') + ' ✦', W / 2, 1830);
    star(110, 600, 54, C.butter, t); star(980, 1480, 44, C.lime, -t * 1.3);
  }
  const FEATS = [['📸', 'Chụp bằng camera', 'đếm ngược 3 · 2 · 1, chụp cả bộ', C.butter], ['✍️', '29 phông chữ Việt', 'chữ thư pháp, chữ tròn, chữ đậm', C.lime], ['✨', '80+ icon kéo thả', 'thêm chữ, sticker, đổi màu tuỳ ý', C.sky], ['🖨️', 'Nét tới 900 dpi', 'in sắc nét, tải về một chạm', C.paper]];
  function s3(t) { // 12–17s: tính năng
    dots(C.pink, 'rgba(21,17,28,.16)');
    hardText('XỊN CỠ NÀO?', W / 2, 230, 108, C.paper, C.ink, 'Bungee', 9);
    FEATS.forEach(([e, a, b, bg], i) => { const tt = t - .25 - i * .7; if (tt < 0) return; const k = back(tt * 3), Y = 470 + i * 330, rot = (i % 2 ? .03 : -.03);
      x.save(); x.translate(W / 2 + (1 - eo(tt * 3)) * (i % 2 ? 600 : -600), Y); x.rotate(rot); x.scale(k, k);
      x.fillStyle = C.ink; rr(-450 + 12, -130 + 12, 900, 260, 40); x.fill(); x.fillStyle = bg; rr(-450, -130, 900, 260, 40); x.fill(); x.lineWidth = 6; x.strokeStyle = C.ink; x.stroke();
      x.font = `130px ${EMO}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(e, -310, 8);
      x.textAlign = 'left'; x.fillStyle = C.ink; x.font = '58px "Bungee", sans-serif'; x.fillText(a.toUpperCase(), -200, -38);
      x.font = '600 38px "Be Vietnam Pro", sans-serif'; x.fillText(b, -200, 48); x.restore(); });
    ticker(t, 1800, C.lime, C.ink);
  }
  function s4(t) { // 17–21s: các khổ in
    dots(C.butter, 'rgba(21,17,28,.14)'); ticker(t, 0, C.ink, C.lime);
    hardText('ĐỦ KHỔ IN', W / 2, 250, 120, C.pink, C.ink, 'Bungee', 9);
    x.font = '800 46px "Be Vietnam Pro", sans-serif'; x.fillStyle = C.ink; x.textAlign = 'center'; x.fillText('dải 2×6" · 4×6" · vuông · story · A5', W / 2, 370);
    const items = [[strip, 230, 1080, 290, -.08, C.pink, '2×6"', 500], [four, 650, 950, 500, .04, C.lav, '4×6"', -430], [sq, 760, 1530, 380, .1, C.sky, '1:1', 250]];
    items.forEach(([img, X, Y, w, rot, sh, lab, ly], i) => { const tt = t - i * .35; if (tt < 0) return; const k = back(tt * 2.4); x.save(); x.translate(X, Y + (1 - eo(tt * 2.4)) * 900); x.scale(k, k); card(img, 0, 0, w, rot + Math.sin(t * 2 + i) * .015, sh); x.restore();
      if (tt > .5) { x.save(); x.translate(X, Y + ly); x.rotate(-.04); pill(lab, 0, 0, 44, C.paper, C.ink, 'Bungee', 400); x.restore(); } });
  }
  function s5(t) { // 21–25s: kêu gọi liên hệ
    dots(C.ink, 'rgba(255,255,255,.08)');
    star(150, 300, 70, C.butter, t); star(930, 420, 50, C.pink, -t); star(170, 1550, 46, C.lime, t * 1.4);
    const a = back(t * 2.5); x.save(); x.translate(W / 2, 520); x.scale(a, a); x.rotate(-.03);
    hardText('ĐẶT PHOTOBOOTH', 0, -80, 96, C.lime, C.pink, 'Bungee', 8, 'center', C.ink); hardText('CHO SỰ KIỆN', 0, 50, 96, C.lime, C.pink, 'Bungee', 8, 'center', C.ink); x.restore();
    if (t > .5) { x.save(); x.translate(W / 2, 830); x.globalAlpha = eo((t - .5) * 3); x.font = '700 44px "Be Vietnam Pro", sans-serif'; x.fillStyle = '#e9e3ff'; x.textAlign = 'center'; x.fillText('Cưới · Sinh nhật · Tất niên · Khai trương', 0, 0); x.restore(); }
    if (t > .8) { const k = back((t - .8) * 2.4) * (1 + Math.sin(t * 6) * .02); x.save(); x.translate(W / 2, 1060); x.scale(k, k);
      x.fillStyle = C.pink; rr(-430 + 12, -110 + 12, 860, 220, 110); x.fill(); x.fillStyle = C.paper; rr(-430, -110, 860, 220, 110); x.fill(); x.lineWidth = 7; x.strokeStyle = C.ink; x.stroke();
      x.fillStyle = C.zalo; rr(-400, -70, 210, 140, 70); x.fill(); x.fillStyle = '#fff'; x.font = '800 62px "Be Vietnam Pro", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('Zalo', -295, 4);
      x.fillStyle = C.ink; x.font = '82px "Bungee", sans-serif'; x.fillText('0888 191 504', 105, 6); x.restore(); }
    if (t > 1.4) { x.save(); x.translate(W / 2, 1320); x.globalAlpha = eo((t - 1.4) * 3); x.rotate(.02); pill('yanghii.github.io/zion-photobooth', 0, 0, 40, C.lime, C.ink, 'Space Mono', 700, .6); x.restore(); }
    if (t > 1.9) { x.save(); x.globalAlpha = eo((t - 1.9) * 3); x.font = '600 40px "Be Vietnam Pro", sans-serif'; x.fillStyle = '#cfc6e8'; x.textAlign = 'center'; x.fillText('Dùng thử miễn phí trên web · có app Windows & Mac', W / 2, 1450); x.restore(); }
    ticker(t, 1720, C.lime, C.ink);
  }
  const SC = [[0, 3, s1], [3, 12, s2], [12, 17, s3], [17, 21, s4], [21, 25, s5]];
  window.__promo = f => {
    const T = f / FPS; const [a, b, fn] = SC.find(([a, b]) => T >= a && T < b) || SC[SC.length - 1];
    x.save(); fn(T - a); x.restore();
    // chuyển cảnh: dải màu quét chéo
    const out = T - (b - .32), inn = (T - a);
    if (out > 0 && b < DUR) { const p = eo(out / .32); x.save(); x.fillStyle = C.ink; x.beginPath(); x.moveTo(-400, H); x.lineTo(-400 + p * (W + 800), H); x.lineTo(-400 + p * (W + 800) + 400, 0); x.lineTo(-400, 0); x.fill(); x.restore(); }
    if (inn < .32 && a > 0) { const p = eo(inn / .32); x.save(); x.fillStyle = C.ink; x.beginPath(); x.moveTo(p * (W + 800) - 400, H); x.lineTo(W + 400, H); x.lineTo(W + 400, 0); x.lineTo(p * (W + 800), 0); x.fill(); x.restore(); }
    return cv.toDataURL('image/jpeg', .93);
  };
  window.__promoFrames = DUR * FPS;
})();

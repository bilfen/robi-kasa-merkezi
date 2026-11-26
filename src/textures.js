import * as THREE from 'three';

/* ==========================================================================
   Prosedürel dokular — dış dosya gerektirmez, çevrimdışı çalışır.
   Her doku bir canvas'ta çizilir; gerçekçilik için ince ayrıntı (yol izleri,
   lehim maskesi, serigrafi, barkod) eklenir.
   ========================================================================== */

function tuval(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')];
}

function doku(canvas, { tekrar = 1, aniso = 8 } = {}) {
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = aniso;
  if (tekrar !== 1) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(tekrar, tekrar);
  }
  return t;
}

function gurultu(ctx, w, h, miktar = 0.05, boyut = 2) {
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = (Math.random() - 0.5) * 255 * miktar;
    d[i] += n;
    d[i + 1] += n;
    d[i + 2] += n;
  }
  ctx.putImageData(img, 0, 0);
}

/* --------------------------------------------------------------- anakart PCB */
export function pcbDokusu() {
  const W = 1024, H = 1024;
  const [c, x] = tuval(W, H);

  // lehim maskesi (koyu yeşil)
  const g = x.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, '#061711');
  g.addColorStop(0.45, '#092018');
  g.addColorStop(1, '#05120e');
  x.fillStyle = g;
  x.fillRect(0, 0, W, H);

  // bakır güç yolları (ince, düzgün)
  x.globalAlpha = 0.55;
  for (let i = 0; i < 34; i++) {
    x.strokeStyle = Math.random() > 0.6 ? '#1a5a43' : '#103b2c';
    x.lineWidth = 1.6 + Math.random() * 3.4;
    x.beginPath();
    let px = Math.random() * W, py = Math.random() * H;
    x.moveTo(px, py);
    for (let s = 0; s < 4; s++) {
      px += (Math.random() - 0.5) * 140;
      py += (Math.random() - 0.5) * 140;
      x.lineTo(px, py);
    }
    x.stroke();
  }
  x.globalAlpha = 1;

  // ince yol izleri (45° kırıklı)
  for (let i = 0; i < 260; i++) {
    x.strokeStyle = `rgba(${30 + Math.random() * 26},${96 + Math.random() * 40},${70 + Math.random() * 26},${0.18 + Math.random() * 0.35})`;
    x.lineWidth = 0.5 + Math.random() * 1.2;
    let px = Math.random() * W, py = Math.random() * H;
    x.beginPath();
    x.moveTo(px, py);
    const adim = 2 + ((Math.random() * 5) | 0);
    for (let s = 0; s < adim; s++) {
      const yon = Math.random();
      const uz = 20 + Math.random() * 90;
      if (yon < 0.45) px += uz;
      else if (yon < 0.9) py += uz;
      else { px += uz * 0.7; py += uz * 0.7; }
      x.lineTo(px, py);
    }
    x.stroke();
  }

  // altın kaplama pedler ve geçiş delikleri
  for (let i = 0; i < 420; i++) {
    const px = Math.random() * W, py = Math.random() * H;
    const r = 1 + Math.random() * 3.4;
    x.beginPath();
    x.arc(px, py, r, 0, Math.PI * 2);
    x.fillStyle = Math.random() > 0.35 ? 'rgba(196,160,74,0.55)' : 'rgba(20,20,18,0.9)';
    x.fill();
  }

  // serigrafi: parça adları
  x.strokeStyle = 'rgba(228,240,235,0.55)';
  x.fillStyle = 'rgba(228,240,235,0.55)';
  x.lineWidth = 1.6;
  x.font = '600 15px "Segoe UI", sans-serif';
  const etiketler = [
    ['CPU_FAN', 60, 70], ['DDR4_A1', 700, 120], ['DDR4_B1', 790, 120],
    ['M2_1', 300, 800], ['ATX_PWR', 830, 300], ['SATA3', 120, 900],
    ['ROBI-B450M  REV 2.0', 60, 990], ['PCIE_X16', 380, 700],
  ];
  for (const [t, ex, ey] of etiketler) x.fillText(t, ex, ey);

  // SMD direnç/kondansatör dikdörtgenleri
  for (let i = 0; i < 120; i++) {
    const px = Math.random() * W, py = Math.random() * H;
    const w = 4 + Math.random() * 9, h = 3 + Math.random() * 5;
    x.fillStyle = Math.random() > 0.5 ? 'rgba(190,180,150,0.7)' : 'rgba(60,55,50,0.85)';
    x.fillRect(px, py, w, h);
  }

  gurultu(x, W, H, 0.022);
  return doku(c);
}

/* ---------------------------------------------------------------- işlemci IHS */
export function islemciDokusu() {
  const [c, x] = tuval(512, 512);
  const g = x.createLinearGradient(0, 0, 512, 512);
  g.addColorStop(0, '#c3c8cd');
  g.addColorStop(0.35, '#9aa1a8');
  g.addColorStop(0.62, '#b7bdc3');
  g.addColorStop(1, '#868d94');
  x.fillStyle = g;
  x.fillRect(0, 0, 512, 512);

  // fırçalanmış metal
  for (let i = 0; i < 900; i++) {
    x.strokeStyle = `rgba(255,255,255,${Math.random() * 0.05})`;
    x.lineWidth = 0.6;
    const y = Math.random() * 512;
    x.beginPath();
    x.moveTo(0, y);
    x.lineTo(512, y + (Math.random() - 0.5) * 4);
    x.stroke();
  }

  // lazer gravür
  x.fillStyle = 'rgba(72,78,84,0.9)';
  x.textAlign = 'center';
  x.font = '700 40px "Segoe UI", sans-serif';
  x.fillText('ROBI CORE X4', 256, 226);
  x.font = '500 21px "Segoe UI", sans-serif';
  x.fillStyle = 'rgba(80,86,92,0.85)';
  x.fillText('3.6 GHz   ·   8 ÇEKİRDEK', 256, 262);
  x.font = '400 16px "Segoe UI", sans-serif';
  x.fillText('SR-2026  ·  65 W  ·  ÜRETİM: MALEZYA', 256, 300);

  // köşe işareti
  x.strokeStyle = 'rgba(90,96,102,0.85)';
  x.lineWidth = 4;
  x.beginPath();
  x.moveTo(56, 76);
  x.lineTo(76, 56);
  x.lineTo(96, 76);
  x.stroke();

  return doku(c);
}

/* ------------------------------------------------------------ RAM soğutucu */
export function ramDokusu() {
  const [c, x] = tuval(1024, 256);
  x.fillStyle = '#14171c';
  x.fillRect(0, 0, 1024, 256);

  // yatay kaburgalar
  for (let i = 0; i < 256; i += 8) {
    x.fillStyle = i % 16 === 0 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.25)';
    x.fillRect(0, i, 1024, 3);
  }

  // kırmızı vurgu
  x.fillStyle = '#c8352c';
  x.fillRect(0, 0, 1024, 7);
  x.fillStyle = 'rgba(255,255,255,0.06)';
  x.fillRect(0, 7, 1024, 2);

  x.fillStyle = '#f2f5f7';
  x.font = '800 62px "Segoe UI", sans-serif';
  x.fillText('ROBI', 46, 104);
  x.font = '500 26px "Segoe UI", sans-serif';
  x.fillStyle = '#9fb2bf';
  x.fillText('DDR4  ·  16 GB  ·  3200 MHz  ·  CL16', 48, 148);

  x.fillStyle = '#4fe3ff';
  x.fillRect(46, 176, 120, 4);
  x.fillStyle = 'rgba(200,220,230,0.5)';
  x.font = '400 15px "Consolas", monospace';
  x.fillText('RBI16G32D4-2R  ·  1.35V', 46, 214);

  // etiket barkodu
  x.fillStyle = '#dfe7ec';
  for (let i = 0; i < 46; i++) {
    const w = 1 + (i % 3);
    x.fillRect(820 + i * 4, 190, w, 40);
  }
  return doku(c);
}

/* ------------------------------------------------------------------- SSD etiketi */
export function ssdDokusu() {
  const [c, x] = tuval(1024, 256);
  const g = x.createLinearGradient(0, 0, 1024, 256);
  g.addColorStop(0, '#0c1a2b');
  g.addColorStop(0.6, '#0f2438');
  g.addColorStop(1, '#0a1522');
  x.fillStyle = g;
  x.fillRect(0, 0, 1024, 256);

  x.strokeStyle = 'rgba(79,227,255,0.45)';
  x.lineWidth = 2;
  x.strokeRect(24, 24, 976, 208);

  x.fillStyle = '#eef8ff';
  x.font = '800 52px "Segoe UI", sans-serif';
  x.fillText('ROBI NVMe SSD', 54, 108);
  x.fillStyle = '#4fe3ff';
  x.font = '600 30px "Segoe UI", sans-serif';
  x.fillText('1 TB', 54, 154);
  x.fillStyle = '#93b3c6';
  x.font = '400 20px "Segoe UI", sans-serif';
  x.fillText('PCIe 4.0  ·  7000 MB/s okuma  ·  3D NAND', 54, 194);

  // kare kod
  x.fillStyle = '#e8f6ff';
  for (let i = 0; i < 9; i++) {
    for (let j = 0; j < 9; j++) {
      if (Math.random() > 0.45) x.fillRect(820 + i * 11, 70 + j * 11, 8, 8);
    }
  }
  return doku(c);
}

/* ---------------------------------------------------------------- güç kaynağı */
export function psuDokusu() {
  const [c, x] = tuval(512, 512);
  x.fillStyle = '#101418';
  x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 512; i += 6) {
    x.strokeStyle = 'rgba(255,255,255,0.02)';
    x.beginPath();
    x.moveTo(0, i);
    x.lineTo(512, i);
    x.stroke();
  }
  x.fillStyle = '#dfe8ee';
  x.font = '800 44px "Segoe UI", sans-serif';
  x.fillText('ROBI', 40, 92);
  x.fillStyle = '#ffb454';
  x.font = '700 26px "Segoe UI", sans-serif';
  x.fillText('650 W  ·  80+ BRONZE', 40, 132);
  x.fillStyle = 'rgba(200,215,225,0.5)';
  x.font = '400 16px "Segoe UI", sans-serif';
  x.fillText('MODEL RBI-650B   ·   220 V AC', 40, 166);
  return doku(c);
}

/* ------------------------------------------------------------ kasa metal dokusu */
export function kasaDokusu() {
  const [c, x] = tuval(512, 512);
  x.fillStyle = '#1a1e23';
  x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) {
    const px = Math.random() * 512, py = Math.random() * 512;
    x.fillStyle = `rgba(255,255,255,${Math.random() * 0.045})`;
    x.fillRect(px, py, 1 + Math.random() * 40, 0.7);
  }
  for (let i = 0; i < 90; i++) {
    x.fillStyle = `rgba(0,0,0,${Math.random() * 0.3})`;
    x.beginPath();
    x.arc(Math.random() * 512, Math.random() * 512, Math.random() * 2.5, 0, 6.283);
    x.fill();
  }
  return doku(c, { tekrar: 2 });
}

/* ------------------------------------------------------------------ parıltı */
export function pariltiDokusu(renk = '#7fefff') {
  const [c, x] = tuval(128, 128);
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, renk);
  g.addColorStop(0.28, `${renk}cc`);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

/* ------------------------------------------------------------- fan kanat izi */
export function fanDokusu() {
  const [c, x] = tuval(256, 256);
  x.fillStyle = '#0d1014';
  x.fillRect(0, 0, 256, 256);
  x.translate(128, 128);
  for (let i = 0; i < 9; i++) {
    x.rotate((Math.PI * 2) / 9);
    x.fillStyle = 'rgba(70,86,96,0.75)';
    x.beginPath();
    x.ellipse(0, -78, 26, 46, 0.5, 0, Math.PI * 2);
    x.fill();
  }
  x.beginPath();
  x.arc(0, 0, 34, 0, Math.PI * 2);
  x.fillStyle = '#2a333a';
  x.fill();
  return doku(c);
}

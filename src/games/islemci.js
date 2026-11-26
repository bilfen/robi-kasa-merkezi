/* ==========================================================================
   İŞLEMCİ · KOMUT AKIŞI
   Robi komut kapılarından geçer. Her kapı bir komuttur; işlemci hepsini
   arka arkaya yürütür. 8 komut = görev tamam, 3 çarpma = tekrar.
   ========================================================================== */

const KOMUTLAR = ['3 + 4', 'KARŞILAŞTIR', 'FOTOĞRAFI AÇ', 'PARLAKLIĞI AYARLA', 'KAYDET', '12 > 18?', 'HESAPLA', 'OKU', 'SIRALA'];

export function baslat(kap, bitir) {
  kap.innerHTML = `
    <div class="oyun-ic">
      <div class="oyun-satir">
        <span>KOMUT <b id="is-sk">0</b> / 8</span>
        <span id="is-can" class="can-satir">❤ ❤ ❤</span>
      </div>
      <canvas id="is-tuval" width="900" height="520"></canvas>
      <div class="oyun-not">Boşluk / dokun: itici roket · Her kapı bir komuttur</div>
    </div>`;

  const tuval = kap.querySelector('#is-tuval');
  const ctx = tuval.getContext('2d');
  const skEl = kap.querySelector('#is-sk');
  const canEl = kap.querySelector('#is-can');

  const W = 900, H = 520;
  let robot = { x: 200, y: 260, vy: 0, r: 20 };
  let gates = [];
  let score = 0, lives = 3, spawn = 1.2, t = 0, calisiyor = true;
  let basladi = false, bitti = false, invuln = 0, flash = 0;
  let raf = 0;

  const izler = Array.from({ length: 26 }, () => ({
    x: Math.random() * W, y: Math.random() * H,
    w: 40 + Math.random() * 220, h: Math.random() > 0.5,
  }));

  const uc = () => {
    if (bitti) return;
    if (!basladi) basladi = true;
    robot.vy = -520;
  };

  function tus(e) {
    if (e.code === 'Space' || e.code === 'ArrowUp') { e.preventDefault(); uc(); }
  }
  const dokun = (e) => { e.preventDefault(); uc(); };
  window.addEventListener('keydown', tus);
  tuval.addEventListener('pointerdown', dokun);

  function yeniKapi() {
    gates.push({
      x: W + 40,
      gapY: 130 + Math.random() * (H - 260),
      gecti: false,
      ad: KOMUTLAR[Math.floor(Math.random() * KOMUTLAR.length)],
    });
  }

  function kare() {
    raf = requestAnimationFrame(kare);
    if (!calisiyor) return;

    const dt = 1 / 60;
    t += dt;

    if (basladi && !bitti) {
      robot.vy += 1500 * dt;
      robot.y += robot.vy * dt;
      if (robot.y < 30) { robot.y = 30; robot.vy = 0; }
      if (robot.y > H - 30) { robot.y = H - 30; robot.vy = 0; }

      spawn -= dt;
      if (spawn <= 0) { yeniKapi(); spawn = 1.55; }

      for (const g of gates) g.x -= 200 * dt;

      gates = gates.filter((g) => g.x > -120);

      if (invuln > 0) invuln -= dt;
      if (flash > 0) flash -= dt;

      const kapak = 74, yariBosluk = 78;
      for (const g of gates) {
        const carpti = robot.x + robot.r > g.x && robot.x - robot.r < g.x + kapak
          && (robot.y - robot.r < g.gapY - yariBosluk || robot.y + robot.r > g.gapY + yariBosluk);
        if (carpti && invuln <= 0 && !bitti) {
          lives -= 1;
          invuln = 1.3;
          flash = 0.3;
          robot.y = g.gapY;
          robot.vy = -260;
          canEl.textContent = '❤ '.repeat(Math.max(0, lives)) + '♡ '.repeat(3 - Math.max(0, lives));
          if (lives <= 0) bitirGame(false);
        }
        if (!g.gecti && g.x + kapak < robot.x - robot.r) {
          g.gecti = true;
          score += 1;
          skEl.textContent = String(score);
          if (score >= 8) bitirGame(true);
        }
      }
    }

    ciz();
  }

  function bitirGame(basarili) {
    if (bitti) return;
    bitti = true;
    setTimeout(() => bitir({
      basarili,
      puan: score,
      toplam: 8,
      mesaj: basarili
        ? '8 komutu arka arkaya yürüttün. İşlemci tam da bunu yapar: komutları hızla uygular.'
        : `3 kez çarptın. ${score}/8 komut yürütüldü. Tekrar dene!`,
    }), 700);
  }

  function ciz() {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#04121a');
    g.addColorStop(1, '#021019');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = 'rgba(45,120,110,0.35)';
    ctx.lineWidth = 1.2;
    for (const i of izler) {
      ctx.beginPath();
      if (i.h) {
        ctx.moveTo(i.x, i.y);
        ctx.lineTo(i.x + i.w, i.y);
        ctx.lineTo(i.x + i.w, i.y + 26);
      } else {
        ctx.moveTo(i.x, i.y);
        ctx.lineTo(i.x, i.y + 80);
        ctx.lineTo(i.x + 40, i.y + 80);
      }
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(200,240,255,0.06)';
    for (const i of izler) ctx.fillRect(i.x + 8, i.y + 8, 3, 3);

    for (const g of gates) {
      const kapak = 74, yari = 78;
      const ustH = g.gapY - yari;
      const altH = H - (g.gapY + yari);
      for (const [y, h] of [[0, ustH], [g.gapY + yari, altH]]) {
        const grd = ctx.createLinearGradient(g.x, 0, g.x + kapak, 0);
        grd.addColorStop(0, '#0d3a2c');
        grd.addColorStop(0.5, '#155c44');
        grd.addColorStop(1, '#0a2a21');
        ctx.fillStyle = grd;
        ctx.fillRect(g.x, y, kapak, h);
        ctx.strokeStyle = 'rgba(120,255,200,0.35)';
        ctx.lineWidth = 2;
        ctx.strokeRect(g.x + 3, y + 3, kapak - 6, h - 6);
        ctx.fillStyle = 'rgba(216,172,74,0.8)';
        for (let k = 0; k < h; k += 26) {
          ctx.fillRect(g.x + 6, y + 10 + k, kapak - 12, 3);
        }
      }

      ctx.save();
      ctx.fillStyle = g.gecti ? 'rgba(88,230,163,0.9)' : 'rgba(180,240,255,0.95)';
      ctx.font = '700 12px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(g.ad, g.x + kapak / 2, g.gapY + 4);
      ctx.restore();
    }

    if (flash > 0) {
      ctx.fillStyle = `rgba(255,80,80,${flash})`;
      ctx.fillRect(0, 0, W, H);
    }

    // Robi
    ctx.save();
    ctx.translate(robot.x, robot.y);
    if (invuln > 0 && Math.floor(t * 20) % 2 === 0) ctx.globalAlpha = 0.45;
    const alev = 10 + Math.sin(t * 30) * 4;
    ctx.fillStyle = 'rgba(79,227,255,0.7)';
    ctx.beginPath();
    ctx.moveTo(-18, 6);
    ctx.lineTo(-30 - alev, 0);
    ctx.lineTo(-18, -6);
    ctx.fill();

    ctx.fillStyle = '#e9f0f6';
    ctx.beginPath();
    ctx.arc(0, 0, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#111a24';
    ctx.beginPath();
    ctx.arc(4, -3, 14, -0.9, 0.9);
    ctx.fill();
    ctx.fillStyle = '#4fe3ff';
    ctx.beginPath();
    ctx.arc(8, -4, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffb454';
    ctx.beginPath();
    ctx.arc(-6, -19, 3.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = 'rgba(200,235,250,0.55)';
    ctx.font = '600 12px "Segoe UI", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('İŞLEMCİ · KOMUT AKIŞI', 18, H - 14);
  }

  if (!basladi) {
    ctx.fillStyle = 'rgba(4,10,18,0.6)';
    ctx.fillRect(0, 0, W, H);
  }

  kare();

  return {
    temizle() {
      calisiyor = false;
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown', tus);
      tuval.removeEventListener('pointerdown', dokun);
    },
  };
}

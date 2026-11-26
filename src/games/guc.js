/* ==========================================================================
   GÜÇ KAYNAĞI · GÜÇ DENGESİ
   Elektrik dalgalanırken çıkışı yeşil bölgede tut. 25 saniye dayan.
   Dengesizlik birikirse elektrik kesilir: RAM boşalır.
   ========================================================================== */

const SURE = 25;
const TOLERANS = 12;

export function baslat(kap, bitir) {
  kap.innerHTML = `
    <div class="oyun-ic">
      <div class="oyun-satir">
        <span>SÜRE <b id="gc-sure">25</b> sn</span>
        <span>DENGE <b id="gc-denge">%100</b></span>
      </div>
      <canvas id="gc-tuval" width="900" height="520"></canvas>
      <div class="oyun-not">Fareyi yukarı/aşağı kaydır (veya ↑ ↓): gücü dalgalanan talebe göre ayarla.</div>
    </div>`;

  const tuval = kap.querySelector('#gc-tuval');
  const ctx = tuval.getContext('2d');
  const sureEl = kap.querySelector('#gc-sure');
  const dengeEl = kap.querySelector('#gc-denge');

  const W = 900, H = 520;
  let output = 50;
  let demand = 50;
  let t = 0;
  let dis = 0;
  let bitti = false;
  let kesinti = false;
  let raf = 0;
  let son = performance.now();

  function konumToGuc(y) {
    const r = tuval.getBoundingClientRect();
    const py = ((y - r.top) / r.height) * H;
    return Math.max(0, Math.min(100, ((430 - py) / 340) * 100));
  }

  const fare = (e) => {
    if (bitti) return;
    output = konumToGuc(e.clientY);
  };
  const tus = (e) => {
    if (bitti) return;
    if (e.code === 'ArrowUp') { e.preventDefault(); output = Math.min(100, output + 4); }
    if (e.code === 'ArrowDown') { e.preventDefault(); output = Math.max(0, output - 4); }
  };
  tuval.addEventListener('pointermove', fare);
  tuval.addEventListener('pointerdown', fare);
  window.addEventListener('keydown', tus);

  function kare() {
    raf = requestAnimationFrame(kare);
    const simdi = performance.now();
    const dt = Math.min((simdi - son) / 1000, 0.05);
    son = simdi;

    if (!bitti) {
      t += dt;
      demand = 50 + Math.sin(t * 0.85) * 30 + Math.sin(t * 2.2) * 8;
      const fark = Math.abs(output - demand);
      if (fark > TOLERANS) dis += dt;
      else dis = Math.max(0, dis - dt * 0.6);

      dengeEl.textContent = `%${Math.max(0, Math.round(100 - (dis / 3) * 100))}`;
      sureEl.textContent = String(Math.max(0, Math.ceil(SURE - t)));

      if (dis >= 3) {
        bitti = true;
        kesinti = true;
        setTimeout(() => bitir({
          basarili: false,
          puan: Math.round(t),
          toplam: SURE,
          mesaj: 'Güç dengesi bozuldu ve elektrik kesildi. RAM’deki kaydedilmemiş çalışma kayboldu. Tekrar dene!',
        }), 1500);
      } else if (t >= SURE) {
        bitti = true;
        setTimeout(() => bitir({
          basarili: true,
          puan: SURE,
          toplam: SURE,
          mesaj: '25 saniye boyunca elektriği dengede tuttun. Güç kaynağı tüm parçalara düzenli enerji verir; kesinti olursa RAM boşalır.',
        }), 700);
      }
    }

    ciz();
  }

  function ciz() {
    ctx.fillStyle = kesinti ? '#050505' : '#050b12';
    ctx.fillRect(0, 0, W, H);

    if (kesinti) {
      ctx.fillStyle = 'rgba(255,60,60,0.1)';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#ff6b6b';
      ctx.font = '700 34px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('⚡ ELEKTRİK KESİLDİ', W / 2, 210);
      ctx.fillStyle = '#ffd7d7';
      ctx.font = '500 16px "Segoe UI", sans-serif';
      ctx.fillText('RAM boşaldı — kaydedilmemiş çalışma verisi silindi.', W / 2, 250);
      return;
    }

    // kablo ve parçalar
    const parcalar = [
      { ad: 'İŞLEMCİ', x: 300, y: 120 },
      { ad: 'RAM', x: 470, y: 120 },
      { ad: 'SSD', x: 640, y: 120 },
    ];
    const dengede = Math.abs(output - demand) <= TOLERANS;

    ctx.strokeStyle = 'rgba(120,180,210,0.25)';
    ctx.lineWidth = 3;
    for (const p of parcalar) {
      ctx.beginPath();
      ctx.moveTo(560, 350);
      ctx.bezierCurveTo(560, 260, p.x, 260, p.x, 175);
      ctx.stroke();
    }

    for (const p of parcalar) {
      ctx.fillStyle = dengede ? 'rgba(88,230,163,0.14)' : 'rgba(255,107,107,0.12)';
      ctx.strokeStyle = dengede ? 'rgba(88,230,163,0.6)' : 'rgba(255,107,107,0.5)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(p.x - 60, p.y - 40, 120, 80, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = dengede ? '#bff7dd' : '#ffc9c9';
      ctx.font = '700 12px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(p.ad, p.x, p.y + 4);
      ctx.fillStyle = dengede ? 'rgba(88,230,163,0.8)' : 'rgba(255,107,107,0.8)';
      ctx.beginPath();
      ctx.arc(p.x - 44, p.y - 24, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    // PSU
    ctx.fillStyle = '#161c24';
    ctx.strokeStyle = 'rgba(150,190,215,0.4)';
    ctx.beginPath();
    ctx.roundRect(470, 350, 180, 110, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f2f6f9';
    ctx.font = '800 16px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('GÜÇ KAYNAĞI', 560, 388);
    ctx.fillStyle = '#ffb454';
    ctx.font = '600 12px "Segoe UI", sans-serif';
    ctx.fillText('650 W · 80+', 560, 410);
    ctx.fillStyle = dengede ? '#58e6a3' : '#ff6b6b';
    ctx.beginPath();
    ctx.arc(560, 436, 6, 0, Math.PI * 2);
    ctx.fill();

    // gösterge
    const gx = 90, gy = 80, gh = 350;
    ctx.fillStyle = '#0b141d';
    ctx.fillRect(gx, gy, 70, gh);
    ctx.strokeStyle = 'rgba(120,180,210,0.3)';
    ctx.strokeRect(gx, gy, 70, gh);

    const gucY = (p) => gy + gh - (Math.max(0, Math.min(100, p)) / 100) * gh;
    const dy = gucY(demand);

    ctx.fillStyle = 'rgba(88,230,163,0.18)';
    ctx.fillRect(gx + 4, dy - (TOLERANS / 100) * gh, 62, (TOLERANS * 2 / 100) * gh);
    ctx.strokeStyle = 'rgba(88,230,163,0.7)';
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(gx + 4, dy);
    ctx.lineTo(gx + 66, dy);
    ctx.stroke();
    ctx.setLineDash([]);

    const oy = gucY(output);
    ctx.strokeStyle = '#4fe3ff';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(gx - 12, oy);
    ctx.lineTo(gx + 82, oy);
    ctx.stroke();
    ctx.fillStyle = '#4fe3ff';
    ctx.beginPath();
    ctx.arc(gx + 82, oy, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(200,235,250,0.55)';
    ctx.font = '600 11px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.save();
    ctx.translate(gx - 34, gy + gh / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText('GÜÇ ÇIKIŞI', 0, 0);
    ctx.restore();

    ctx.fillStyle = 'rgba(200,235,250,0.5)';
    ctx.font = '600 12px "Segoe UI", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('GÜÇ KAYNAĞI · GÜÇ DENGESİ', 18, 502);

    ctx.textAlign = 'right';
    ctx.fillStyle = dengede ? '#58e6a3' : '#ffb454';
    ctx.fillText(dengede ? 'SİSTEM DENGEDE' : 'GÜÇ DALGALANIYOR', 882, 502);

    // denge çubuğu
    const oran = Math.max(0, 1 - dis / 3);
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fillRect(200, 470, 500, 6);
    ctx.fillStyle = oran > 0.5 ? '#58e6a3' : oran > 0.25 ? '#ffb454' : '#ff6b6b';
    ctx.fillRect(200, 470, 500 * oran, 6);
  }

  kare();

  return {
    temizle() {
      bitti = true;
      cancelAnimationFrame(raf);
      tuval.removeEventListener('pointermove', fare);
      tuval.removeEventListener('pointerdown', fare);
      window.removeEventListener('keydown', tus);
    },
  };
}

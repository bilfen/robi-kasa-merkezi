/* ==========================================================================
   ANAKART · VERİ YOLU
   Boru parçalarını döndürerek işlemciyi RAM'e ve SSD'ye bağla.
   Anakart hesaplama yapmaz; yalnızca parçalar arasındaki yolu kurar.
   ========================================================================== */

const N = 1, E = 2, S = 4, W = 8;
// [satır, sütun] farkı: kuzey yukarı, doğu sağa.
const YON = { [N]: [-1, 0], [E]: [0, 1], [S]: [1, 0], [W]: [0, -1] };
const TERS = { [N]: S, [E]: W, [S]: N, [W]: E };

const BOY = 5;
const HUCRE = 84;
const X0 = 240;
const Y0 = 50;

export function baslat(kap, bitir) {
  kap.innerHTML = `
    <div class="oyun-ic">
      <div class="oyun-satir">
        <span>BAĞLANTI <b id="an-durum">0</b> / 2</span>
        <span class="can-satir">🔧 Döndürmek için tıkla</span>
      </div>
      <canvas id="an-tuval" width="900" height="520"></canvas>
      <div class="oyun-not">İşlemciden RAM’e ve SSD’ye kesintisiz bir yol kur. Parçalar ancak bu yolla konuşur.</div>
    </div>`;

  const tuval = kap.querySelector('#an-tuval');
  const ctx = tuval.getContext('2d');
  const durumEl = kap.querySelector('#an-durum');

  const taslar = {
    '2,0': { mask: E, sabit: true, ad: 'CPU' },
    '2,1': { mask: E | W, hareketli: true },
    '2,2': { mask: N | E | S, hareketli: true },
    '1,2': { mask: N | S, hareketli: true },
    '0,2': { mask: S | E, hareketli: true },
    '0,3': { mask: E | W, hareketli: true },
    '0,4': { mask: W, sabit: true, ad: 'RAM' },
    '3,2': { mask: N | S, hareketli: true },
    '4,2': { mask: N | E, hareketli: true },
    '4,3': { mask: E | W, hareketli: true },
    '4,4': { mask: W, sabit: true, ad: 'SSD' },
  };

  let bitti = false;
  let cozuldu = false;

  function dondur(mask) {
    let r = 0;
    if (mask & N) r |= E;
    if (mask & E) r |= S;
    if (mask & S) r |= W;
    if (mask & W) r |= N;
    return r;
  }

  function erisim() {
    const set = new Set();
    const kuyruk = ['2,0'];
    set.add('2,0');
    while (kuyruk.length) {
      const k = kuyruk.pop();
      const [r, c] = k.split(',').map(Number);
      const t = taslar[k];
      if (!t) continue;
      for (const y of [N, E, S, W]) {
        if (!(t.mask & y)) continue;
        const [dr, dc] = YON[y];
        const nr = r + dr, nc = c + dc;
        if (nr < 0 || nc < 0 || nr >= BOY || nc >= BOY) continue;
        const k2 = `${nr},${nc}`;
        const t2 = taslar[k2];
        if (!t2 || !(t2.mask & TERS[y])) continue;
        if (!set.has(k2)) { set.add(k2); kuyruk.push(k2); }
      }
    }
    return set;
  }

  function kazandiMi() {
    const set = erisim();
    return set.has('0,4') && set.has('4,4');
  }

  function karistir() {
    Object.values(taslar).forEach((t) => {
      if (t.hareketli) {
        const n = 1 + Math.floor(Math.random() * 3);
        for (let i = 0; i < n; i++) t.mask = dondur(t.mask);
      }
    });
    if (kazandiMi()) {
      const t = taslar['2,1'];
      t.mask = dondur(t.mask);
    }
  }

  function merkez(r, c) {
    return [X0 + c * HUCRE + HUCRE / 2, Y0 + r * HUCRE + HUCRE / 2];
  }

  function ciz() {
    ctx.fillStyle = '#04120f';
    ctx.fillRect(0, 0, 900, 520);

    // PCB dokusu
    ctx.strokeStyle = 'rgba(46,120,90,0.22)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 90; i++) {
      const x = (i * 137) % 900;
      const y = (i * 89) % 520;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 60, y);
      ctx.lineTo(x + 60, y + 22);
      ctx.stroke();
    }

    const eris = erisim();

    // zemin hücreleri
    for (let r = 0; r < BOY; r++) {
      for (let c = 0; c < BOY; c++) {
        const x = X0 + c * HUCRE;
        const y = Y0 + r * HUCRE;
        ctx.fillStyle = 'rgba(8,32,26,0.6)';
        ctx.fillRect(x + 2, y + 2, HUCRE - 4, HUCRE - 4);
        ctx.strokeStyle = 'rgba(80,160,130,0.16)';
        ctx.strokeRect(x + 2, y + 2, HUCRE - 4, HUCRE - 4);
      }
    }

    // borular
    for (const [k, t] of Object.entries(taslar)) {
      const [r, c] = k.split(',').map(Number);
      const [cx, cy] = merkez(r, c);
      const bagli = eris.has(k);
      const renk = t.ad ? '#ffd166' : bagli ? '#58e6a3' : '#5c7a72';
      ctx.lineCap = 'round';
      for (const y of [N, E, S, W]) {
        if (!(t.mask & y)) continue;
        const [dr, dc] = YON[y];
        const ex = cx + dc * (HUCRE / 2 - 4);
        const ey = cy + dr * (HUCRE / 2 - 4);
        ctx.strokeStyle = 'rgba(0,0,0,0.55)';
        ctx.lineWidth = 17;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(ex, ey);
        ctx.stroke();
        ctx.strokeStyle = renk;
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(ex, ey);
        ctx.stroke();
      }
      ctx.fillStyle = renk;
      ctx.beginPath();
      ctx.arc(cx, cy, 8, 0, Math.PI * 2);
      ctx.fill();

      if (t.ad) {
        ctx.fillStyle = 'rgba(6,16,14,0.9)';
        ctx.fillRect(cx - 30, cy - 14, 60, 28);
        ctx.strokeStyle = 'rgba(255,209,102,0.6)';
        ctx.strokeRect(cx - 30, cy - 14, 60, 28);
        ctx.fillStyle = '#ffe3a3';
        ctx.font = '700 11px "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(t.ad, cx, cy + 4);
      }
    }

    ctx.fillStyle = 'rgba(200,235,250,0.5)';
    ctx.font = '600 12px "Segoe UI", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('ANAKART · VERİ YOLU', 18, 502);

    ctx.textAlign = 'right';
    ctx.fillStyle = eris.has('0,4') && eris.has('4,4') ? '#58e6a3' : 'rgba(200,235,250,0.45)';
    ctx.fillText(eris.has('0,4') && eris.has('4,4') ? 'BAĞLANTI TAMAM' : 'CPU → RAM · CPU → SSD', 882, 502);

    if (cozuldu) {
      ctx.fillStyle = 'rgba(88,230,163,0.12)';
      ctx.fillRect(0, 0, 900, 520);
    }
  }

  tuval.addEventListener('pointerdown', (e) => {
    if (bitti || cozuldu) return;
    const r = tuval.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 900;
    const y = ((e.clientY - r.top) / r.height) * 520;
    const c = Math.floor((x - X0) / HUCRE);
    const rr = Math.floor((y - Y0) / HUCRE);
    const t = taslar[`${rr},${c}`];
    if (!t || !t.hareketli) return;
    t.mask = dondur(t.mask);
    ciz();
    const set = erisim();
    const adet = (set.has('0,4') ? 1 : 0) + (set.has('4,4') ? 1 : 0);
    durumEl.textContent = String(adet);
    if (adet === 2) {
      cozuldu = true;
      ciz();
      setTimeout(() => {
        if (bitti) return;
        bitti = true;
        bitir({
          basarili: true,
          puan: 2,
          toplam: 2,
          mesaj: 'İşlemciyi hem RAM’e hem SSD’ye bağladın. Anakart parçalar arasındaki veri yolunu kurar; hesaplamayı yapmaz.',
        });
      }, 900);
    }
  });

  karistir();
  ciz();

  return {
    temizle() { bitti = true; },
  };
}

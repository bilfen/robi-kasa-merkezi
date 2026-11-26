/* ==========================================================================
   RAM · HAFIZA MASASI
   Veri kartlarının sırası gösterilir, oyuncu tekrarlar. 3 tur sonunda
   elektrik kesilir: RAM boşalır. Geçici bellek fikri oyunun kuralıdır.
   ========================================================================== */

const KARTLAR = [
  { ad: 'FOTO', ikon: '▣', renk: '#4fe3ff' },
  { ad: 'MÜZİK', ikon: '♪', renk: '#ffb454' },
  { ad: 'OYUN', ikon: '◉', renk: '#58e6a3' },
  { ad: 'YAZI', ikon: '≡', renk: '#c58cff' },
  { ad: 'RESİM', ikon: '◇', renk: '#ff7b7b' },
  { ad: 'AYAR', ikon: '⚙', renk: '#9db3c4' },
];

const TURLAR = [3, 4, 5];

export function baslat(kap, bitir) {
  kap.innerHTML = `
    <div class="oyun-ic">
      <div class="oyun-satir">
        <span>TUR <b id="ram-tur">1</b> / 3</span>
        <span id="ram-durum" class="durum-yazi">İZLE</span>
      </div>
      <div class="kart-izgara" id="ram-izgara">
        ${KARTLAR.map((k, i) => `<button class="veri-kart" data-i="${i}" style="--kart:${k.renk}">
          <b>${k.ikon}</b><span>${k.ad}</span></button>`).join('')}
      </div>
      <div class="oyun-not" id="ram-not">Kartların yanma sırasını aklında tut. RAM de veriyi böyle tutar.</div>
      <div class="ram-kesinti" id="ram-kesinti">
        <b>⚡ ELEKTRİK KESİLDİ</b>
        <span>RAM boşaldı. Kaydedilmemiş çalışma verisi silindi.</span>
      </div>
    </div>`;

  const izgara = kap.querySelector('#ram-izgara');
  const kartlar = [...kap.querySelectorAll('.veri-kart')];
  const turEl = kap.querySelector('#ram-tur');
  const durumEl = kap.querySelector('#ram-durum');
  const notEl = kap.querySelector('#ram-not');

  let tur = 0, sira = [], adim = 0, gosteriyor = false, bitti = false;
  const zamanlar = [];

  const bekle = (ms) => new Promise((r) => { zamanlar.push(setTimeout(r, ms)); });

  function uret(uzunluk) {
    const dizi = [];
    for (let i = 0; i < uzunluk; i++) {
      let x;
      do { x = Math.floor(Math.random() * KARTLAR.length); } while (dizi.length && x === dizi[dizi.length - 1]);
      dizi.push(x);
    }
    return dizi;
  }

  function isaretle(i, sinif, ms = 420) {
    kartlar[i].classList.add(sinif);
    zamanlar.push(setTimeout(() => kartlar[i].classList.remove(sinif), ms));
  }

  async function goster() {
    gosteriyor = true;
    durumEl.textContent = 'İZLE';
    adim = 0;
    await bekle(500);
    for (const i of sira) {
      isaretle(i, 'yan', 480);
      await bekle(620);
    }
    gosteriyor = false;
    durumEl.textContent = 'SIRA SENDE';
    notEl.textContent = 'Aynı sırayla dokun. Yanlış olursa tekrar izle.';
  }

  async function turBaslat() {
    if (bitti) return;
    sira = uret(TURLAR[tur]);
    turEl.textContent = String(tur + 1);
    adim = 0;
    await bekle(300);
    goster();
  }

  async function kesintiYap() {
    bitti = true;
    const k = kap.querySelector('#ram-kesinti');
    k.classList.add('gorunur');
    durumEl.textContent = 'BOŞ';
    for (const kart of kartlar) kart.classList.add('sonuk');
    await bekle(1900);
    bitir({
      basarili: true,
      puan: 3,
      toplam: 3,
      mesaj: '3 turu tamamladın. Elektrik kesilince kartların hepsi söndü: RAM geçicidir, kaydedilmemiş veri kaybolur.',
    });
  }

  izgara.addEventListener('click', (e) => {
    const b = e.target.closest('.veri-kart');
    if (!b || gosteriyor || bitti) return;
    const i = Number(b.dataset.i);
    if (i === sira[adim]) {
      isaretle(i, 'dogru', 300);
      adim += 1;
      if (adim >= sira.length) {
        gosteriyor = true;
        durumEl.textContent = 'TAMAM';
        notEl.textContent = 'Sıra doğru! RAM veriyi doğru tuttu.';
        tur += 1;
        if (tur >= TURLAR.length) setTimeout(kesintiYap, 900);
        else setTimeout(turBaslat, 1100);
      }
    } else {
      isaretle(i, 'yanlis', 420);
      durumEl.textContent = 'TEKRAR İZLE';
      notEl.textContent = 'Sıra karıştı. Aynı turu yeniden izle.';
      gosteriyor = true;
      setTimeout(() => { gosteriyor = false; goster(); }, 900);
    }
  });

  turBaslat();

  return {
    temizle() {
      bitti = true;
      zamanlar.forEach(clearTimeout);
    },
  };
}

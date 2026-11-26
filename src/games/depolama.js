/* ==========================================================================
   DEPOLAMA · ARŞİV SANDIĞI
   Kahoot tarzı: 4 renkli cevap, 20 saniye, doğru cevap bir sandık açar.
   6 sorudan 4 doğru = görev tamam. Ana fikir: kaydetmek kalıcıdır.
   ========================================================================== */

import { DEPOLAMA_SORULARI } from '../content.js';

const RENKLER = ['#e2454c', '#3d7bf0', '#e8b22f', '#3aa657'];
const SEKILLER = ['▲', '◆', '●', '■'];

export function baslat(kap, bitir) {
  kap.innerHTML = `
    <div class="oyun-ic">
      <div class="oyun-satir">
        <span>SORU <b id="dp-soru">1</b> / 6</span>
        <span>SANDIK <b id="dp-sandik">0</b></span>
      </div>
      <div class="sandik-sira" id="dp-sandiklar">
        ${Array.from({ length: 6 }, (_, i) => `<div class="sandik" data-s="${i}"><span>▣</span></div>`).join('')}
      </div>
      <div class="yarisma">
        <div class="yarisma-ust">
          <div class="soru-metin" id="dp-metin"></div>
          <div class="sure-cubuk"><i id="dp-sure"></i></div>
        </div>
        <div class="kahoot-izgara" id="dp-secenekler"></div>
        <div class="cevap-alan" id="dp-cevap"></div>
      </div>
      <div class="oyun-not" id="dp-not">Doğru cevap sandığı açar. Yanlışta açıklamayı oku, öğren.</div>
    </div>`;

  const metinEl = kap.querySelector('#dp-metin');
  const secenekEl = kap.querySelector('#dp-secenekler');
  const cevapEl = kap.querySelector('#dp-cevap');
  const sureEl = kap.querySelector('#dp-sure');
  const soruEl = kap.querySelector('#dp-soru');
  const sandikEl = kap.querySelector('#dp-sandik');
  const sandiklar = [...kap.querySelectorAll('.sandik')];
  const notEl = kap.querySelector('#dp-not');

  let soru = 0, dogru = 0, kilit = false, bitti = false;
  let kalan = 20;
  let sayac = null;

  function sureTemizle() {
    if (sayac) clearInterval(sayac);
    sayac = null;
  }

  function soruCiz() {
    if (bitti) return;
    if (soru >= DEPOLAMA_SORULARI.length) return bitirGame();
    const s = DEPOLAMA_SORULARI[soru];
    kilit = false;
    kalan = 20;
    soruEl.textContent = String(soru + 1);
    metinEl.textContent = s.soru;
    cevapEl.innerHTML = '';
    notEl.textContent = 'Doğru cevap sandığı açar. Yanlışta açıklamayı oku, öğren.';
    secenekEl.innerHTML = s.secenekler.map((x, i) => `
      <button class="kahoot-cevap" data-i="${i}" style="--kc:${RENKLER[i]}">
        <span class="sek">${SEKILLER[i]}</span><span>${x}</span>
      </button>`).join('');
    sureEl.style.width = '100%';
    sureTemizle();
    sayac = setInterval(() => {
      kalan -= 0.1;
      sureEl.style.width = `${Math.max(0, (kalan / 20) * 100)}%`;
      if (kalan <= 0) { sureTemizle(); cevapla(-1); }
    }, 100);
  }

  secenekEl.addEventListener('click', (e) => {
    const b = e.target.closest('.kahoot-cevap');
    if (!b || kilit) return;
    cevapla(Number(b.dataset.i));
  });

  function cevapla(i) {
    if (kilit || bitti) return;
    kilit = true;
    sureTemizle();
    const s = DEPOLAMA_SORULARI[soru];
    const dogruMu = i === s.dogru;
    if (dogruMu) {
      dogru += 1;
      sandiklar[dogru - 1]?.classList.add('acik');
      sandikEl.textContent = String(dogru);
      notEl.textContent = 'Sandık açıldı: dosya arşive yazıldı ve artık kalıcı!';
    } else {
      notEl.textContent = i === -1 ? 'Süre doldu. Açıklamayı oku.' : 'Bu sandık açılmadı. Açıklamayı oku.';
    }
    [...secenekEl.querySelectorAll('.kahoot-cevap')].forEach((b, j) => {
      b.disabled = true;
      if (j === s.dogru) b.classList.add('dogru');
      if (j === i && !dogruMu) b.classList.add('yanlis');
    });
    cevapEl.innerHTML = `
      <div class="neden ${dogruMu ? '' : 'kotu'}">${s.aciklama}</div>
      <button class="btn" data-devam>${soru + 1 === DEPOLAMA_SORULARI.length ? 'Sonucu gör →' : 'Sonraki soru →'}</button>`;
    cevapEl.querySelector('[data-devam]').addEventListener('click', () => {
      soru += 1;
      soruCiz();
    });
  }

  function bitirGame() {
    bitti = true;
    sureTemizle();
    const basarili = dogru >= 4;
    bitir({
      basarili,
      puan: dogru,
      toplam: DEPOLAMA_SORULARI.length,
      mesaj: basarili
        ? `${dogru}/6 doğru. Kaydettiğin dosyalar depolamada kalıcıdır; elektrik kesilse de yerinde durur.`
        : `${dogru}/6 doğru. Sandıkların çoğu kapalı kaldı. Açıklamaları okuyup yeniden dene.`,
    });
  }

  soruCiz();

  return {
    temizle() {
      bitti = true;
      sureTemizle();
    },
  };
}

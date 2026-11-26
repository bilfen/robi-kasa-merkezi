import { sahneKur } from './scene.js';
import { SIRA, PARCALAR, FINAL_TEST, FINAL_GECME } from './content.js';
import { baslat as oyunIslemci } from './games/islemci.js';
import { baslat as oyunRam } from './games/ram.js';
import { baslat as oyunDepolama } from './games/depolama.js';
import { baslat as oyunAnakart } from './games/anakart.js';
import { baslat as oyunGuc } from './games/guc.js';

/* ==========================================================================
   KASA MERKEZİ — parçaya tıkla, o parçanın oyununu oyna.
   Amaç: işlemci, RAM, depolama, anakart ve güç kaynağının görevini öğretmek.
   ========================================================================== */

const MODUL = { cpu: oyunIslemci, ram: oyunRam, storage: oyunDepolama, motherboard: oyunAnakart, psu: oyunGuc };

const sim = sahneKur(document.getElementById('scene'));

const D = {
  ad: '',
  baslangic: 0,
  tamam: new Set(),
  puanlar: {},
  secili: null,
  aktifOyun: null,
  asama: 'giris',
  test: 0,
  testDogru: 0,
};

const overlayEl = document.getElementById('overlay');
const toastEl = document.getElementById('toast');
const gorevEl = document.getElementById('gorev');
const hedefYazi = document.getElementById('hedef-yazi');
const noktalarEl = document.getElementById('parca-noktalar');
const sureEl = document.getElementById('sure');
const raporBtn = document.getElementById('rapor-btn');

/* ------------------------------------------------------------------ yardımcı */
let toastZaman = null;
function bildir(metin, tur = '') {
  toastEl.textContent = metin;
  toastEl.className = 'gorunur ' + tur;
  clearTimeout(toastZaman);
  toastZaman = setTimeout(() => { toastEl.className = tur; }, 3200);
}

function modal(html) {
  overlayEl.innerHTML = `<div class="modal">${html}</div>`;
  overlayEl.classList.add('gorunur');
}
function modalKapat() {
  overlayEl.classList.remove('gorunur');
  overlayEl.innerHTML = '';
}

function hedef(metin) {
  hedefYazi.textContent = metin;
}

function noktalariCiz() {
  noktalarEl.innerHTML = SIRA.map((id) => {
    const p = PARCALAR[id];
    return `<button class="parca-nokta ${D.tamam.has(id) ? 'tamam' : ''}" data-parca-nokta="${id}" title="${p.ad}">
      <span style="color:${p.renk}">${p.ikon}</span><b>${p.ad}</b>
    </button>`;
  }).join('');
  raporBtn.hidden = D.tamam.size < SIRA.length;
}

function gorevCiz() {
  gorevEl.innerHTML = `
    <div class="kick">KASA MERKEZİ · 5 PARÇA</div>
    <h2>Parçaya tıkla, oyunu aç</h2>
    <p>Kasanın içindeki her parçanın kendi oyunu var. Parçayı seç, oyunu bitir, bilgi çipini kazan.</p>
    <div class="parca-liste">
      ${SIRA.map((id, i) => {
        const p = PARCALAR[id];
        const tamam = D.tamam.has(id);
        return `<button class="parca-satir ${tamam ? 'tamam' : ''} ${D.secili === id ? 'aktif' : ''}" data-parca-satir="${id}">
          <span class="ps-ikon" style="color:${p.renk};border-color:${p.renk}55;background:${p.renk}12">${p.ikon}</span>
          <span class="ps-metin"><b>${p.ad}</b><small>${p.oyun.ad} · ${p.oyun.tur}</small></span>
          <span class="ps-durum">${tamam ? '✓' : i + 1}</span>
        </button>`;
      }).join('')}
    </div>
    <div class="mini-bar"><i style="width:${(D.tamam.size / SIRA.length) * 100}%"></i></div>
    <div class="mini-yazi">${D.tamam.size} / ${SIRA.length} parça tamamlandı</div>
    ${D.tamam.size === SIRA.length ? '<button class="btn amber" data-act="final-test" style="margin-top:12px">Final değerlendirmesi →</button>' : ''}
  `;
  gorevEl.classList.add('gorunur');
  noktalariCiz();
  sim.etiketDurumlari(D.tamam);
}

/* -------------------------------------------------------------------- giriş */
function giris() {
  gorevEl.classList.remove('gorunur');
  modal(`
    <div class="ust">Robi · Bilgisayar Bilimcisi · 3–4. Hafta</div>
    <h1>Kasanın içinde 5 oyun</h1>
    <p>Kasa gerçekten açık: anakart, işlemci, RAM, SSD ve güç kaynağı yerinde.
      Her parçaya tıkladığında <b>o parçayı öğreten ayrı bir oyun</b> açılır.</p>
    <div class="gorev-brif">
      <div class="brif-kutu"><b>◆ İşlemci</b>Komut akışında kapılardan geç.</div>
      <div class="brif-kutu"><b>▤ RAM</b>Hafıza masasında sırayı hatırla.</div>
      <div class="brif-kutu"><b>▣ Depolama</b>Arşiv sandıklarını aç.</div>
      <div class="brif-kutu"><b>▦ Anakart</b>Veri yolunu bağla.</div>
      <div class="brif-kutu"><b>⚡ Güç</b>Elektriği dengede tut.</div>
      <div class="brif-kutu"><b>★ Final</b>5 çip + kısa değerlendirme.</div>
    </div>
    <div class="kontroller">
      <div><kbd>FARE</kbd><span>Sürükle: kasayı döndür</span></div>
      <div><kbd>TEKERLEK</kbd><span>Yakınlaş / uzaklaş</span></div>
      <div><kbd>TIKLA</kbd><span>Parçayı seç, oyunu aç</span></div>
      <div><kbd>ESC</kbd><span>Kamerayı genel görünüme al</span></div>
    </div>
    <input type="text" id="ad-girdi" maxlength="24" placeholder="Adını yaz (isteğe bağlı)" />
    <button class="btn" data-act="basla">Kasanın içine gir →</button>
  `);
  setTimeout(() => document.getElementById('ad-girdi')?.focus(), 250);
}

function basla() {
  D.ad = (document.getElementById('ad-girdi')?.value || '').trim().slice(0, 24);
  D.baslangic = Date.now();
  D.asama = 'merkez';
  modalKapat();
  sim.genel(1.2);
  gorevCiz();
  hedef('Bir parçaya tıkla');
  bildir('Parçaya tıkla veya soldaki listeden seç.', 'iyi');
}

/* -------------------------------------------------------------- parça seçimi */
function parcaSec(id) {
  if (!PARCALAR[id] || D.aktifOyun) return;
  D.secili = id;
  sim.odakla(id, 1.0);
  sim.vurgula(id, PARCALAR[id].renk);
  gorevCiz();
  oyunTanit(id);
}

function oyunTanit(id) {
  const p = PARCALAR[id];
  const tamam = D.tamam.has(id);
  modal(`
    <div class="ust">${p.ad} · ${p.alt}</div>
    <div class="tanit-baslik">
      <span class="tanit-ikon" style="color:${p.renk};border-color:${p.renk}55;background:${p.renk}12">${p.ikon}</span>
      <div>
        <h1 style="margin-bottom:2px">${p.oyun.ad}</h1>
        <small class="tanit-tur">${p.oyun.tur}</small>
      </div>
    </div>
    <div class="rozet-satir"><span class="rozet" style="color:${p.renk};border-color:${p.renk}55;background:${p.renk}10">${p.gorev}</span>${tamam ? '<span class="rozet tamam">✓ Tamamlandı</span>' : ''}</div>
    <p>${p.oyun.aciklama}</p>
    <div class="neden bilgi"><b>Bu oyunda öğreneceksin:</b> ${p.oyun.kazanim}</div>
    <div class="kunye">${p.benzetme}</div>
    <ul class="adim-liste">
      ${p.maddeler.map((m) => `<li><span class="im">•</span><span>${m}</span></li>`).join('')}
    </ul>
    <div class="satir">
      <button class="btn" data-oyun="${id}">${tamam ? 'Tekrar oyna →' : 'Oyunu başlat →'}</button>
      <button class="btn sade" data-act="vazgec">Kasaya dön</button>
    </div>
  `);
}

function oyunBaslat(id) {
  const p = PARCALAR[id];
  modalKapat();
  overlayEl.innerHTML = `
    <div class="oyun-panel">
      <div class="oyun-baslik">
        <span class="ob-ikon" style="color:${p.renk};border-color:${p.renk}55;background:${p.renk}12">${p.ikon}</span>
        <div class="ob-metin"><b>${p.ad.toUpperCase()} · ${p.oyun.ad}</b><small>${p.oyun.tur}</small></div>
        <button class="ob-kapat" data-act="oyun-kapat" aria-label="Kapat">×</button>
      </div>
      <div class="oyun-alan" id="oyun-alan"></div>
    </div>`;
  overlayEl.classList.add('gorunur');
  const alan = document.getElementById('oyun-alan');
  D.aktifOyun = MODUL[id](alan, (sonuc) => oyunBitti(id, sonuc));
}

function oyunBitti(id, sonuc) {
  if (D.aktifOyun?.temizle) D.aktifOyun.temizle();
  D.aktifOyun = null;
  overlayEl.classList.remove('gorunur');
  overlayEl.innerHTML = '';
  const p = PARCALAR[id];
  if (sonuc.basarili) {
    D.tamam.add(id);
    D.puanlar[id] = sonuc;
    sim.etiketDurumlari(D.tamam);
    bildir(`${p.ad} tamamlandı! Bilgi çipi kazanıldı.`, 'iyi');
  }
  const hepsi = D.tamam.size === SIRA.length;
  modal(`
    <div class="ust">${p.ad} · ${p.oyun.ad}</div>
    <h1>${sonuc.basarili ? 'Görev tamam!' : 'Bu kez olmadı'}</h1>
    <div class="sonuc-satir">
      <div class="sonuc-kutu"><b>${sonuc.puan}</b><small>PUAN</small></div>
      <div class="sonuc-kutu"><b>${sonuc.toplam}</b><small>HEDEF</small></div>
      <div class="sonuc-kutu"><b>${D.tamam.size}/5</b><small>PARÇA</small></div>
    </div>
    <p>${sonuc.mesaj}</p>
    <div class="neden bilgi"><b>${p.ad} ne yapar?</b> ${p.gorev}. ${p.gercek}</div>
    <div class="satir">
      ${sonuc.basarili
        ? (hepsi
          ? '<button class="btn amber" data-act="final-test">Final değerlendirmesine geç →</button>'
          : '<button class="btn" data-act="merkez">Kasaya dön →</button>')
        : `<button class="btn" data-oyun="${id}">Tekrar dene →</button><button class="btn sade" data-act="merkez">Kasaya dön</button>`}
    </div>
  `);
  gorevCiz();
  if (sonuc.basarili) sim.genel(0.9);
}

function oyunKapat() {
  if (D.aktifOyun?.temizle) D.aktifOyun.temizle();
  D.aktifOyun = null;
  overlayEl.classList.remove('gorunur');
  overlayEl.innerHTML = '';
  sim.genel(0.8);
  gorevCiz();
}

/* ------------------------------------------------------------------- final */
function testBasla() {
  modalKapat();
  D.test = 0;
  D.testDogru = 0;
  testCiz();
}

function testCiz() {
  if (D.test >= FINAL_TEST.length) return raporCiz();
  const s = FINAL_TEST[D.test];
  modal(`
    <div class="ust">Final değerlendirmesi · ${D.test + 1} / ${FINAL_TEST.length}</div>
    <div class="quiz-soru">${s.soru}</div>
    <div class="secenekler">
      ${s.secenekler.map((x, i) => `<button class="secenek" data-act="test-cevap" data-i="${i}">${x}</button>`).join('')}
    </div>
    <div class="quiz-alt">Doğru: ${D.testDogru} · Geçme: ${FINAL_GECME}/${FINAL_TEST.length}</div>
  `);
}

function testCevap(i) {
  const s = FINAL_TEST[D.test];
  const dogru = i === s.dogru;
  if (dogru) D.testDogru += 1;
  modal(`
    <div class="ust">${dogru ? 'Doğru' : 'Tekrar düşün'}</div>
    <div class="quiz-soru">${s.soru}</div>
    <div class="secenekler">
      ${s.secenekler.map((x, j) => `<button class="secenek ${j === s.dogru ? 'dogru' : j === i ? 'yanlis' : ''}" disabled>${x}</button>`).join('')}
    </div>
    <div class="neden ${dogru ? '' : 'kotu'}">${s.aciklama}</div>
    <button class="btn" data-act="test-devam">${D.test + 1 === FINAL_TEST.length ? 'Raporu gör →' : 'Sonraki soru →'}</button>
  `);
}

function raporCiz() {
  const sn = Math.floor((Date.now() - D.baslangic) / 1000);
  const dk = Math.floor(sn / 60);
  const gecti = D.testDogru >= FINAL_GECME;
  const yildiz = D.testDogru >= 6 && D.tamam.size === 5 ? 3 : gecti ? 2 : 1;
  const ad = D.ad || 'Kaşif';

  modal(`
    <div class="ust">Öğrenci raporu · ${new Date().toLocaleDateString('tr-TR')}</div>
    <h1>${gecti ? `Bilgisayar bilimcisi, ${ad}!` : `Neredeyse tamam, ${ad}`}</h1>
    <div class="yildizlar">${'★'.repeat(yildiz)}${'☆'.repeat(3 - yildiz)}</div>
    <table class="rapor-tablo">
      <tr><td>Süre</td><td>${dk} dk ${sn % 60} sn</td></tr>
      ${SIRA.map((id) => `<tr><td>${PARCALAR[id].ad} · ${PARCALAR[id].oyun.ad}</td><td>${D.tamam.has(id) ? `✓ ${D.puanlar[id]?.puan ?? ''}/${D.puanlar[id]?.toplam ?? ''}` : '—'}</td></tr>`).join('')}
      <tr><td>Final değerlendirmesi</td><td>${D.testDogru} / ${FINAL_TEST.length}</td></tr>
    </table>
    <div class="neden bilgi">
      <b>Kanıt:</b> İşlemci komutları yürütür, RAM çalışma verisini geçici tutar,
      depolama kaydedilen dosyayı korur, anakart parçaları bağlar, güç kaynağı elektrik verir.
      Elektrik kesilince RAM boşalır; kayıtlı dosya depolamada kalır.
    </div>
    <div class="satir">
      <button class="btn" data-act="rapor-indir">Raporu indir (.txt)</button>
      <button class="btn sade" data-act="yeniden">Baştan oyna</button>
    </div>
  `);
}

function raporIndir() {
  const sn = Math.floor((Date.now() - D.baslangic) / 1000);
  const dk = Math.floor(sn / 60);
  const satirlar = [
    'ROBI · KASA MERKEZİ — ÖĞRENCİ RAPORU',
    '====================================',
    `Öğrenci        : ${D.ad || 'Kaşif'}`,
    `Tarih          : ${new Date().toLocaleString('tr-TR')}`,
    `Süre           : ${dk} dk ${sn % 60} sn`,
    '',
    'Parça oyunları:',
    ...SIRA.map((id) => {
      const p = PARCALAR[id];
      const s = D.puanlar[id];
      return `- ${p.ad.padEnd(12)}: ${D.tamam.has(id) ? `tamam (${s?.puan ?? 0}/${s?.toplam ?? 0})` : 'tamamlanmadı'}`;
    }),
    '',
    `Final testi    : ${D.testDogru} / ${FINAL_TEST.length}`,
    '',
    'Başarı ölçütleri:',
    '- İşlemci, RAM ve depolama için uygun birer görev açıklar.',
    '- Geçici çalışma verisi ile kaydedilmiş dosyayı ayırır.',
    '- Anakartın bağlantı, güç kaynağının enerji görevini açıklar.',
    '- Elektrik kesilince RAM içeriğinin kaybolduğunu, kayıtlı dosyanın kaldığını açıklar.',
    '',
    'Öğretmen notu: Bu rapor oyun içi otomatik değerlendirmedir; sözlü açıklama ile birlikte kullanılmalıdır.',
  ];
  const blob = new Blob([satirlar.join('\r\n')], { type: 'text/plain;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `robi-kasa-merkezi-${(D.ad || 'kasif').replace(/\s+/g, '-').toLowerCase()}.txt`;
  a.click();
  URL.revokeObjectURL(a.href);
}

/* ------------------------------------------------------------- olay yönetimi */
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act], [data-oyun], [data-parca-satir], [data-parca-nokta]');
  if (!el) return;

  if (el.dataset.parcaSatir) return parcaSec(el.dataset.parcaSatir);
  if (el.dataset.parcaNokta) return parcaSec(el.dataset.parcaNokta);
  if (el.dataset.oyun) return oyunBaslat(el.dataset.oyun);

  const act = el.dataset.act;
  switch (act) {
    case 'basla': basla(); break;
    case 'merkez':
      modalKapat();
      sim.genel(0.8);
      gorevCiz();
      hedef('Bir parçaya tıkla');
      break;
    case 'vazgec':
      modalKapat();
      sim.genel(0.8);
      D.secili = null;
      sim.vurgula(null);
      gorevCiz();
      break;
    case 'oyun-kapat': oyunKapat(); break;
    case 'final-test': testBasla(); break;
    case 'test-cevap': testCevap(Number(el.dataset.i)); break;
    case 'test-devam': D.test += 1; testCiz(); break;
    case 'rapor-indir': raporIndir(); break;
    case 'yeniden': location.reload(); break;
    case 'yardim':
      modal(`
        <div class="ust">Kullanım</div>
        <h1>Nasıl oynanır?</h1>
        <p>• Kasayı fareyle sürükleyerek döndür, tekerlekle yakınlaş.<br>
        • Bir parçaya veya etiketine tıkla: o parçanın oyunu açılır.<br>
        • Oyunu bitirince bilgi çipi kazanırsın. 5 çipi tamamla.<br>
        • Sonra final değerlendirmesini yap ve raporunu indir.</p>
        <div class="neden bilgi">Parçalar: İşlemci · RAM · Depolama · Anakart · Güç Kaynağı</div>
        <button class="btn" data-act="yardim-kapat">Devam et</button>
      `);
      break;
    case 'yardim-kapat': modalKapat(); break;
    default: break;
  }
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (D.aktifOyun) oyunKapat();
    else if (overlayEl.classList.contains('gorunur') && D.asama === 'merkez') modalKapat();
    else if (D.asama === 'merkez') {
      D.secili = null;
      sim.genel(0.7);
      sim.vurgula(null);
      gorevCiz();
      hedef('Bir parçaya tıkla');
    }
    return;
  }
  if (e.key === 'Enter' && document.getElementById('ad-girdi')) {
    document.querySelector('[data-act="basla"]')?.click();
  }
});

/* ------------------------------------------------------------- 3B bağlantı */
sim.parcaTikla(parcaSec);
sim.uzerineGel((id) => {
  if (overlayEl.classList.contains('gorunur')) return;
  if (id) sim.vurgula(id, PARCALAR[id].renk);
  else if (D.secili) sim.vurgula(D.secili, PARCALAR[D.secili].renk);
  else sim.vurgula(null);
});

/* ------------------------------------------------------------------ döngü */
setInterval(() => {
  if (!D.baslangic) return;
  const sn = Math.floor((Date.now() - D.baslangic) / 1000);
  sureEl.textContent = `${String(Math.floor(sn / 60)).padStart(2, '0')}:${String(sn % 60).padStart(2, '0')}`;
}, 1000);

noktalariCiz();
giris();

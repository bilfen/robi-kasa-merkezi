import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  pcbDokusu, islemciDokusu, ramDokusu, ssdDokusu, psuDokusu, kasaDokusu, pariltiDokusu,
} from './textures.js';

/* ==========================================================================
   GERÇEKÇİ KASA — parçalar tanınır, etiketlidir ve tıklanabilir.
   Tıklama -> o parçanın mini oyunu (game.js).
   ========================================================================== */

const RENK = { cyan: 0x4fe3ff, amber: 0xffb454, green: 0x58e6a3, red: 0xff6b6b };

export function sahneKur(kap) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  kap.appendChild(renderer.domElement);

  const etiketKatman = new CSS2DRenderer();
  etiketKatman.setSize(window.innerWidth, window.innerHeight);
  etiketKatman.domElement.style.position = 'absolute';
  etiketKatman.domElement.style.top = '0';
  etiketKatman.domElement.style.left = '0';
  etiketKatman.domElement.style.pointerEvents = 'none';
  kap.appendChild(etiketKatman.domElement);

  const sahne = new THREE.Scene();
  sahne.background = new THREE.Color(0x04070d);
  sahne.fog = new THREE.FogExp2(0x04070d, 0.22);

  const kamera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.02, 12);
  kamera.position.set(0.36, 0.25, 1.13);

  const controls = new OrbitControls(kamera, renderer.domElement);
  controls.target.set(0, 0.01, 0.01);
  controls.enableDamping = true;
  controls.dampingFactor = 0.075;
  controls.minDistance = 0.20;
  controls.maxDistance = 1.15;
  controls.maxPolarAngle = Math.PI * 0.72;
  controls.minPolarAngle = 0.22;
  controls.enablePan = false;
  controls.rotateSpeed = 0.55;
  controls.zoomSpeed = 0.7;

  /* --------------------------------------------------------------- ışıklar */
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envMap = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  sahne.environment = envMap;
  sahne.environmentIntensity = 0.2;

  const isiklar = [];
  const amb = new THREE.AmbientLight(0x9ec8e0, 0.3);
  sahne.add(amb);
  isiklar.push({ l: amb, taban: 0.3 });

  const anahtar = new THREE.DirectionalLight(0xfff1e0, 3.0);
  anahtar.position.set(0.36, 0.52, 0.64);
  anahtar.castShadow = true;
  anahtar.shadow.mapSize.set(2048, 2048);
  anahtar.shadow.camera.left = -0.36;
  anahtar.shadow.camera.right = 0.36;
  anahtar.shadow.camera.top = 0.36;
  anahtar.shadow.camera.bottom = -0.36;
  anahtar.shadow.camera.near = 0.05;
  anahtar.shadow.camera.far = 1.8;
  anahtar.shadow.bias = -0.0008;
  anahtar.shadow.normalBias = 0.002;
  sahne.add(anahtar);
  isiklar.push({ l: anahtar, taban: 3.0 });

  const dolgu = new THREE.DirectionalLight(0x7fd8ff, 0.6);
  dolgu.position.set(-0.55, 0.18, 0.32);
  sahne.add(dolgu);
  isiklar.push({ l: dolgu, taban: 0.6 });

  const kenar = new THREE.SpotLight(0xa8d8ff, 1.8, 1.5, 0.9, 0.6, 1.4);
  kenar.position.set(-0.05, 0.24, -0.52);
  kenar.target.position.set(0, 0, 0);
  sahne.add(kenar, kenar.target);
  isiklar.push({ l: kenar, taban: 1.8 });

  const rgbSol = new THREE.PointLight(RENK.cyan, 0.4, 0.55, 2);
  rgbSol.position.set(-0.21, -0.14, 0.16);
  sahne.add(rgbSol);
  isiklar.push({ l: rgbSol, taban: 0.4 });

  const rgbSag = new THREE.PointLight(RENK.amber, 0.28, 0.45, 2);
  rgbSag.position.set(0.21, -0.22, 0.16);
  sahne.add(rgbSag);
  isiklar.push({ l: rgbSag, taban: 0.28 });

  /* ------------------------------------------------------------ materyaller */
  const M = {
    pcb: new THREE.MeshStandardMaterial({ map: pcbDokusu(), roughness: 0.58, metalness: 0.18 }),
    metal: new THREE.MeshStandardMaterial({ color: 0x2a2f36, metalness: 0.88, roughness: 0.42 }),
    metalKoyu: new THREE.MeshStandardMaterial({ color: 0x14181d, metalness: 0.7, roughness: 0.55 }),
    aluminyum: new THREE.MeshStandardMaterial({ color: 0xb8c0c7, metalness: 1, roughness: 0.34 }),
    aluminyumKoyu: new THREE.MeshStandardMaterial({ color: 0x6f787f, metalness: 1, roughness: 0.45 }),
    bakir: new THREE.MeshStandardMaterial({ color: 0xb87333, metalness: 1, roughness: 0.3 }),
    plastik: new THREE.MeshStandardMaterial({ color: 0x111418, roughness: 0.62, metalness: 0.08 }),
    plastikGri: new THREE.MeshStandardMaterial({ color: 0x2b3238, roughness: 0.7, metalness: 0.1 }),
    altin: new THREE.MeshStandardMaterial({ color: 0xd8ac4e, metalness: 1, roughness: 0.24 }),
    silikon: new THREE.MeshStandardMaterial({ color: 0x0a0b0d, roughness: 0.35, metalness: 0.35 }),
    kasa: new THREE.MeshStandardMaterial({ map: kasaDokusu(), color: 0x8a949c, metalness: 0.58, roughness: 0.5 }),
    cam: new THREE.MeshPhysicalMaterial({
      color: 0xa9dcef, metalness: 0, roughness: 0.05, transparent: true, opacity: 0.07,
      side: THREE.DoubleSide, envMapIntensity: 1.6, depthWrite: false,
    }),
    kablo: new THREE.MeshStandardMaterial({ color: 0x0a0b0d, roughness: 0.88, metalness: 0.05 }),
    led: new THREE.MeshStandardMaterial({ color: 0x0b2b33, emissive: RENK.cyan, emissiveIntensity: 2.2, roughness: 0.4 }),
    ledAmber: new THREE.MeshStandardMaterial({ color: 0x2b1a08, emissive: RENK.amber, emissiveIntensity: 1.8, roughness: 0.4 }),
    ledYesil: new THREE.MeshStandardMaterial({ color: 0x082b1c, emissive: RENK.green, emissiveIntensity: 2.0, roughness: 0.4 }),
  };

  const kutu = (w, h, d, mat) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);

  /* ---------------------------------------------------------------- KASA */
  const kasa = new THREE.Group();
  sahne.add(kasa);

  const arka = kutu(0.58, 0.50, 0.014, M.kasa);
  arka.position.set(0, 0, -0.188);
  arka.receiveShadow = true;
  kasa.add(arka);

  for (let i = 0; i < 6; i++) {
    const cik = kutu(0.52, 0.004, 0.007, M.metalKoyu);
    cik.position.set(0, -0.2 + i * 0.08, -0.18);
    kasa.add(cik);
  }

  const alt = kutu(0.58, 0.014, 0.42, M.kasa);
  alt.position.set(0, -0.255, 0.02);
  alt.receiveShadow = true;
  kasa.add(alt);

  const ust = kutu(0.58, 0.014, 0.42, M.kasa);
  ust.position.set(0, 0.255, 0.02);
  kasa.add(ust);

  const solYan = kutu(0.014, 0.50, 0.42, M.kasa);
  solYan.position.set(-0.29, 0, 0.02);
  kasa.add(solYan);

  const cam = new THREE.Mesh(new THREE.PlaneGeometry(0.555, 0.475), M.cam);
  cam.position.set(0, 0, 0.235);
  cam.renderOrder = 2;
  kasa.add(cam);
  for (const [w, h, x, y] of [[0.578, 0.014, 0, 0.24], [0.578, 0.014, 0, -0.24], [0.014, 0.49, -0.284, 0], [0.014, 0.49, 0.284, 0]]) {
    const p = kutu(w, h, 0.014, M.metalKoyu);
    p.position.set(x, y, 0.235);
    kasa.add(p);
  }

  for (const sx of [-0.23, 0.23]) {
    for (const sz of [-0.14, 0.18]) {
      const ayak = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.015, 0.016, 12), M.plastik);
      ayak.position.set(sx, -0.27, sz);
      kasa.add(ayak);
    }
  }

  const serit = kutu(0.46, 0.006, 0.007, M.led);
  serit.position.set(0, -0.237, 0.21);
  kasa.add(serit);
  const seritUst = kutu(0.46, 0.004, 0.007, M.led);
  seritUst.position.set(0, 0.244, 0.21);
  kasa.add(seritUst);

  /* -------------------------------------------------------------- ANAKART */
  const anakart = new THREE.Group();
  anakart.userData.part = 'motherboard';
  sahne.add(anakart);

  const pcb = kutu(0.31, 0.25, 0.006, M.pcb);
  pcb.castShadow = true;
  pcb.receiveShadow = true;
  anakart.add(pcb);

  for (const [sx, sy] of [[-0.135, -0.105], [0.135, -0.105], [-0.135, 0.105], [0.135, 0.105], [0, 0]]) {
    const ayak = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.02, 8), M.altin);
    ayak.rotation.x = Math.PI / 2;
    ayak.position.set(sx, sy, -0.014);
    anakart.add(ayak);
  }

  const soket = kutu(0.064, 0.064, 0.008, M.plastikGri);
  soket.position.set(-0.045, 0.042, 0.008);
  anakart.add(soket);
  const soketIc = kutu(0.052, 0.052, 0.004, M.plastik);
  soketIc.position.set(-0.045, 0.042, 0.012);
  anakart.add(soketIc);

  for (const [sx, sy, w, h] of [[-0.1, 0.085, 0.075, 0.016], [-0.13, 0.042, 0.016, 0.07]]) {
    const vrm = kutu(w, h, 0.015, M.aluminyumKoyu);
    vrm.position.set(sx, sy, 0.012);
    vrm.castShadow = true;
    anakart.add(vrm);
    for (let i = 0; i < 7; i++) {
      const kanat = kutu(w * 0.85, 0.0015, 0.017, M.aluminyum);
      kanat.position.set(sx, sy - h / 2 + 0.004 + i * (h / 8), 0.012);
      anakart.add(kanat);
    }
  }

  const yonga = kutu(0.05, 0.05, 0.013, M.aluminyumKoyu);
  yonga.position.set(0.098, -0.05, 0.012);
  yonga.castShadow = true;
  anakart.add(yonga);
  const yongaYazi = new THREE.Mesh(
    new THREE.PlaneGeometry(0.03, 0.03),
    new THREE.MeshStandardMaterial({ color: 0x8d979e, metalness: 0.9, roughness: 0.5 })
  );
  yongaYazi.position.set(0.098, -0.05, 0.019);
  anakart.add(yongaYazi);

  const atx = kutu(0.022, 0.048, 0.02, M.plastik);
  atx.position.set(0.14, 0.045, 0.013);
  anakart.add(atx);

  for (let i = 0; i < 4; i++) {
    const sata = kutu(0.027, 0.008, 0.013, i % 2 ? M.plastik : M.ledAmber);
    sata.position.set(0.138, -0.09 + i * 0.012, 0.011);
    anakart.add(sata);
  }

  for (let i = 0; i < 10; i++) {
    const r = 0.0035 + Math.random() * 0.002;
    const kond = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.01, 12), M.metalKoyu);
    kond.rotation.x = Math.PI / 2;
    const aci = (i / 10) * Math.PI * 1.35 - 0.2;
    kond.position.set(-0.045 + Math.cos(aci) * 0.047, 0.042 + Math.sin(aci) * 0.047, 0.012);
    anakart.add(kond);
  }

  const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.003, 24), M.aluminyum);
  pil.rotation.x = Math.PI / 2;
  pil.position.set(0.058, -0.015, 0.011);
  anakart.add(pil);

  const pcie = kutu(0.105, 0.009, 0.015, M.plastik);
  pcie.position.set(-0.02, -0.11, 0.011);
  anakart.add(pcie);

  /* ------------------------------------------------------------- İŞLEMCİ */
  const islemci = new THREE.Group();
  islemci.userData.part = 'cpu';
  islemci.position.set(-0.045, 0.042, 0.014);
  sahne.add(islemci);

  const taban = kutu(0.046, 0.046, 0.0022, new THREE.MeshStandardMaterial({ color: 0x1d3d2c, roughness: 0.6 }));
  islemci.add(taban);
  const kapak = kutu(0.037, 0.037, 0.0036, M.aluminyum);
  kapak.position.z = 0.0028;
  kapak.castShadow = true;
  islemci.add(kapak);
  const ihs = new THREE.Mesh(
    new THREE.BoxGeometry(0.034, 0.034, 0.001),
    [
      M.aluminyum, M.aluminyum, M.aluminyum, M.aluminyum,
      new THREE.MeshStandardMaterial({ map: islemciDokusu(), metalness: 0.95, roughness: 0.28 }),
      M.aluminyum,
    ]
  );
  ihs.position.z = 0.0049;
  islemci.add(ihs);
  islemci.add(kutu(0.042, 0.042, 0.0009, M.altin)).position.z = -0.0008;

  const kol = new THREE.Mesh(new THREE.CylinderGeometry(0.0012, 0.0012, 0.056, 8), M.altin);
  kol.position.set(-0.045, 0.076, 0.015);
  kol.rotation.z = Math.PI / 2;
  islemci.add(kol);

  // patlatılmış kule soğutucu
  const sogutucu = new THREE.Group();
  sogutucu.position.set(-0.075, 0.168, 0.035);
  sogutucu.rotation.x = -0.12;
  sogutucu.scale.setScalar(0.85);
  islemci.add(sogutucu);

  const sogTaban = kutu(0.056, 0.056, 0.012, M.bakir);
  sogTaban.position.y = -0.058;
  sogTaban.castShadow = true;
  sogutucu.add(sogTaban);
  for (const [sx, sz] of [[-0.017, -0.017], [0.017, -0.017], [-0.017, 0.017], [0.017, 0.017]]) {
    const boru = new THREE.Mesh(new THREE.CylinderGeometry(0.0028, 0.0028, 0.07, 10), M.bakir);
    boru.position.set(sx, -0.02, sz);
    sogutucu.add(boru);
  }
  for (let i = 0; i < 18; i++) {
    const kanat = kutu(0.079, 0.0011, 0.057, M.aluminyum);
    kanat.position.y = 0.012 + i * 0.0032;
    kanat.castShadow = true;
    sogutucu.add(kanat);
  }
  sogutucu.add(kutu(0.079, 0.002, 0.057, M.aluminyumKoyu)).position.y = 0.096;

  const fanGrubu = new THREE.Group();
  fanGrubu.position.set(0.052, 0.05, 0);
  fanGrubu.rotation.y = -Math.PI / 2;
  sogutucu.add(fanGrubu);
  const fanBar = 0.006;
  const fanUst = kutu(0.09, fanBar, 0.02, M.plastikGri);
  fanUst.position.y = 0.045 - fanBar / 2;
  fanGrubu.add(fanUst);
  const fanAlt = fanUst.clone();
  fanAlt.position.y = -0.045 + fanBar / 2;
  fanGrubu.add(fanAlt);
  const fanSol = kutu(fanBar, 0.09, 0.02, M.plastikGri);
  fanSol.position.x = -0.045 + fanBar / 2;
  fanGrubu.add(fanSol);
  const fanSag = fanSol.clone();
  fanSag.position.x = 0.045 - fanBar / 2;
  fanGrubu.add(fanSag);
  fanGrubu.add(new THREE.Mesh(new THREE.TorusGeometry(0.039, 0.003, 8, 32), M.plastik)).position.z = 0.004;

  const kanatlar = new THREE.Group();
  kanatlar.position.z = 0.006;
  fanGrubu.add(kanatlar);
  for (let i = 0; i < 9; i++) {
    const k = kutu(0.032, 0.0018, 0.032, M.plastikGri);
    k.rotation.z = (i / 9) * Math.PI * 2;
    k.translateY(0.024);
    k.rotation.x = 0.5;
    kanatlar.add(k);
  }
  const fanGocek = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.009, 20), M.plastik);
  fanGocek.rotation.x = Math.PI / 2;
  fanGocek.position.z = 0.008;
  fanGrubu.add(fanGocek);
  fanGrubu.add(new THREE.Mesh(new THREE.TorusGeometry(0.043, 0.0015, 6, 40), M.led)).position.z = 0.0125;

  /* ---------------------------------------------------------------- RAM */
  const ram = new THREE.Group();
  ram.userData.part = 'ram';
  sahne.add(ram);

  [0.082, 0.115].forEach((sx) => {
    const slot = kutu(0.011, 0.155, 0.043, M.plastik);
    slot.position.set(sx, 0.018, 0.007);
    anakart.add(slot);
    const tirnak1 = kutu(0.011, 0.012, 0.043, M.plastikGri);
    tirnak1.position.set(sx, 0.1, 0.007);
    anakart.add(tirnak1);
    const tirnak2 = tirnak1.clone();
    tirnak2.position.y = -0.064;
    anakart.add(tirnak2);

    const cubuk = new THREE.Group();
    cubuk.position.set(sx, 0.018, 0.023);

    cubuk.add(kutu(0.0075, 0.14, 0.033, new THREE.MeshStandardMaterial({ color: 0x0c1a14, roughness: 0.7, metalness: 0.1 })));
    cubuk.add(kutu(0.0075, 0.006, 0.033, M.altin)).position.y = -0.069;

    const ramYan = new THREE.MeshStandardMaterial({ color: 0x22262c, metalness: 0.9, roughness: 0.38 });
    const kapakRam = new THREE.Mesh(
      new THREE.BoxGeometry(0.004, 0.134, 0.035),
      [new THREE.MeshStandardMaterial({ map: ramDokusu(), metalness: 0.5, roughness: 0.45 }), ramYan, ramYan, ramYan, ramYan, ramYan]
    );
    kapakRam.position.x = 0.0063;
    kapakRam.castShadow = true;
    cubuk.add(kapakRam);

    cubuk.add(kutu(0.009, 0.003, 0.035, M.ledAmber)).position.set(0.003, 0.069, 0);
    ram.add(cubuk);
  });

  /* ---------------------------------------------------------------- SSD */
  const depolama = new THREE.Group();
  depolama.userData.part = 'storage';
  sahne.add(depolama);

  const m2Yuva = kutu(0.098, 0.03, 0.007, M.plastik);
  m2Yuva.position.set(0.015, -0.077, 0.006);
  anakart.add(m2Yuva);

  const ssdPcb = kutu(0.09, 0.024, 0.0028, new THREE.MeshStandardMaterial({ color: 0x0a2038, roughness: 0.6, metalness: 0.2 }));
  ssdPcb.position.set(0.018, -0.077, 0.012);
  ssdPcb.castShadow = true;
  depolama.add(ssdPcb);

  const ssdEtiket = new THREE.Mesh(
    new THREE.PlaneGeometry(0.064, 0.02),
    new THREE.MeshStandardMaterial({ map: ssdDokusu(), roughness: 0.55, metalness: 0.15 })
  );
  ssdEtiket.position.set(0.022, -0.077, 0.0136);
  depolama.add(ssdEtiket);

  for (let i = 0; i < 2; i++) {
    depolama.add(kutu(0.016, 0.014, 0.0016, M.silikon)).position.set(-0.018 + i * 0.024, -0.077, 0.0138);
  }
  depolama.add(kutu(0.008, 0.02, 0.0032, M.altin)).position.set(-0.034, -0.077, 0.012);
  const vida = new THREE.Mesh(new THREE.CylinderGeometry(0.0025, 0.0025, 0.003, 10), M.metal);
  vida.rotation.x = Math.PI / 2;
  vida.position.set(0.058, -0.077, 0.015);
  depolama.add(vida);

  /* ---------------------------------------------------------- GÜÇ KAYNAĞI */
  const psu = new THREE.Group();
  psu.userData.part = 'psu';
  sahne.add(psu);

  const psuKutu = kutu(0.175, 0.1, 0.175, M.metalKoyu);
  psuKutu.position.set(-0.115, -0.19, 0);
  psuKutu.castShadow = true;
  psu.add(psuKutu);

  const psuEtiket = new THREE.Mesh(
    new THREE.PlaneGeometry(0.155, 0.082),
    new THREE.MeshStandardMaterial({ map: psuDokusu(), roughness: 0.55, metalness: 0.35 })
  );
  psuEtiket.position.set(-0.115, -0.19, 0.0885);
  psu.add(psuEtiket);

  for (let i = 1; i <= 4; i++) {
    psu.add(new THREE.Mesh(new THREE.TorusGeometry(i * 0.012, 0.0012, 6, 28), M.metal)).position.set(-0.115, -0.19, 0.0895);
  }
  psu.add(kutu(0.018, 0.012, 0.008, M.ledYesil)).position.set(-0.05, -0.22, 0.0895);

  /* ------------------------------------------------------------- KABLOLAR */
  function kabloEkle(noktalar, yariCap = 0.0042) {
    const egri = new THREE.CatmullRomCurve3(noktalar.map((p) => new THREE.Vector3(...p)));
    const m = new THREE.Mesh(new THREE.TubeGeometry(egri, 64, yariCap, 8, false), M.kablo);
    m.castShadow = true;
    sahne.add(m);
  }
  kabloEkle([[0.14, 0.06, 0.013], [0.19, 0.03, 0.0], [0.195, -0.06, -0.03], [0.14, -0.12, -0.06], [-0.03, -0.135, -0.05], [-0.05, -0.14, 0.02]], 0.0052);
  kabloEkle([[-0.1, 0.1, 0.0], [-0.16, 0.13, -0.02], [-0.195, 0.05, -0.06], [-0.185, -0.1, -0.06], [-0.06, -0.14, 0.0]], 0.0038);
  kabloEkle([[-0.12, -0.09, 0.01], [-0.09, -0.12, 0.03], [-0.02, -0.115, 0.03], [0.0, -0.088, 0.016]], 0.003);

  /* --------------------------------------------------------------- FANLAR */
  const donenFanlar = [];
  function kasaFani(x, y, z, cap = 0.12, rgb = false) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    const bar = cap * 0.07;
    const ust = kutu(cap, bar, 0.018, M.plastik);
    ust.position.y = cap / 2 - bar / 2;
    g.add(ust);
    const alt = ust.clone();
    alt.position.y = -cap / 2 + bar / 2;
    g.add(alt);
    const sol = kutu(bar, cap - bar * 2, 0.018, M.plastik);
    sol.position.x = -cap / 2 + bar / 2;
    g.add(sol);
    const sag = sol.clone();
    sag.position.x = cap / 2 - bar / 2;
    g.add(sag);
    g.add(new THREE.Mesh(new THREE.TorusGeometry(cap * 0.43, 0.004, 8, 34), M.plastikGri)).position.z = 0.008;

    const donen = new THREE.Group();
    donen.position.z = 0.004;
    const kanatMal = new THREE.MeshStandardMaterial({ color: 0x4a565f, metalness: 0.4, roughness: 0.55 });
    for (let i = 0; i < 7; i++) {
      const k = kutu(cap * 0.3, 0.0016, cap * 0.26, kanatMal);
      k.rotation.z = (i / 7) * Math.PI * 2;
      k.translateY(cap * 0.25);
      k.rotation.x = 0.42;
      donen.add(k);
    }
    const gobek = new THREE.Mesh(new THREE.CylinderGeometry(cap * 0.11, cap * 0.11, 0.01, 20), M.metal);
    gobek.rotation.x = Math.PI / 2;
    gobek.position.z = 0.006;
    donen.add(gobek);
    g.add(donen);
    donenFanlar.push({ g: donen, hiz: 2.2 + Math.random() });

    if (rgb) {
      g.add(new THREE.Mesh(new THREE.TorusGeometry(cap * 0.45, 0.002, 6, 44), M.led)).position.z = 0.013;
    }
    sahne.add(g);
    return g;
  }
  kasaFani(-0.21, 0.02, 0.16, 0.12, true);
  kasaFani(0.21, 0.15, -0.16, 0.11, false);

  /* ---------------------------------------------------------------- TOZLAR */
  const tozGeo = new THREE.BufferGeometry();
  const tozSayi = 380;
  const tozPoz = new Float32Array(tozSayi * 3);
  for (let i = 0; i < tozSayi; i++) {
    tozPoz[i * 3] = (Math.random() - 0.5) * 0.54;
    tozPoz[i * 3 + 1] = (Math.random() - 0.5) * 0.46;
    tozPoz[i * 3 + 2] = (Math.random() - 0.5) * 0.38 + 0.02;
  }
  tozGeo.setAttribute('position', new THREE.BufferAttribute(tozPoz, 3));
  const tozlar = new THREE.Points(tozGeo, new THREE.PointsMaterial({
    size: 0.0016, color: 0xbfe8ff, transparent: true, opacity: 0.4,
    depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  sahne.add(tozlar);

  /* ------------------------------------------------------------- ROBİ (küçük) */
  const robot = new THREE.Group();
  robot.scale.setScalar(0.062);
  robot.position.set(0.045, 0.003, 0.095);
  sahne.add(robot);

  const BEYAZ = new THREE.MeshStandardMaterial({ color: 0xe9f0f6, roughness: 0.42, metalness: 0.15 });
  const KOYU = new THREE.MeshStandardMaterial({ color: 0x1a222b, roughness: 0.55, metalness: 0.4 });
  const CYAN = new THREE.MeshStandardMaterial({ color: 0x0a3540, emissive: RENK.cyan, emissiveIntensity: 2.6, roughness: 0.3 });

  const rGovde = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.24, 8, 18), BEYAZ);
  rGovde.position.y = 0.46;
  rGovde.castShadow = true;
  robot.add(rGovde);
  robot.add(kutu(0.26, 0.17, 0.05, KOYU)).position.set(0, 0.5, 0.205);
  robot.add(new THREE.Mesh(new THREE.CircleGeometry(0.055, 20), CYAN)).position.set(0, 0.5, 0.235);

  const rKafa = new THREE.Mesh(new THREE.SphereGeometry(0.215, 24, 20), BEYAZ);
  rKafa.position.y = 0.86;
  rKafa.castShadow = true;
  robot.add(rKafa);
  robot.add(kutu(0.3, 0.14, 0.07, new THREE.MeshStandardMaterial({ color: 0x05090f, roughness: 0.12, metalness: 0.7 }))).position.set(0, 0.885, 0.165);
  for (const sx of [-0.066, 0.066]) {
    robot.add(new THREE.Mesh(new THREE.CircleGeometry(0.026, 16), CYAN)).position.set(sx, 0.892, 0.201);
  }
  const rAnten = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.16, 8), KOYU);
  rAnten.position.set(0.06, 1.06, 0);
  robot.add(rAnten);
  robot.add(new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 12), M.ledAmber)).position.set(0.06, 1.15, 0);

  const sirt = kutu(0.26, 0.3, 0.14, new THREE.MeshStandardMaterial({ color: 0x2c3948, roughness: 0.5, metalness: 0.45 }));
  sirt.position.set(0, 0.5, -0.2);
  robot.add(sirt);

  const kollar = [];
  for (const sx of [-0.25, 0.25]) {
    const g = new THREE.Group();
    g.position.set(sx, 0.62, 0);
    const kol = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.16, 6, 12), BEYAZ);
    kol.position.y = -0.13;
    g.add(kol);
    g.add(new THREE.Mesh(new THREE.SphereGeometry(0.062, 12, 10), KOYU)).position.y = -0.25;
    robot.add(g);
    kollar.push(g);
  }
  const bacaklar = [];
  for (const sx of [-0.1, 0.1]) {
    const g = new THREE.Group();
    g.position.set(sx, 0.3, 0);
    const bacak = kutu(0.11, 0.2, 0.13, BEYAZ);
    bacak.position.y = -0.1;
    g.add(bacak);
    const ayak = kutu(0.15, 0.08, 0.22, KOYU);
    ayak.position.set(0, -0.235, 0.035);
    g.add(ayak);
    robot.add(g);
    bacaklar.push(g);
  }

  // robotun ayağında ışık halkası
  const robotHalka = new THREE.Mesh(
    new THREE.RingGeometry(0.3, 0.42, 24),
    new THREE.MeshBasicMaterial({ color: RENK.cyan, transparent: true, opacity: 0.4, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  robotHalka.rotation.x = -Math.PI / 2;
  robotHalka.position.y = 0.004;
  robot.add(robotHalka);

  /* ------------------------------------------------------------- ETİKETLER */
  const ETIKET_YER = {
    cpu: [-0.145, 0.128, 0.03],
    ram: [0.205, 0.085, 0.04],
    storage: [0.118, -0.128, 0.05],
    psu: [-0.012, -0.222, 0.1],
    motherboard: [-0.03, 0.175, 0.015],
  };

  const etiketler = {};
  const PARCA_METIN = {
    cpu: ['İŞLEMCİ', 'Komutları yürütür'],
    ram: ['RAM', 'Geçici çalışma belleği'],
    storage: ['DEPOLAMA', 'Kaydedilmiş dosyaları korur'],
    psu: ['GÜÇ KAYNAĞI', 'Elektrik verir'],
    motherboard: ['ANAKART', 'Parçaları bağlar'],
  };

  Object.entries(PARCA_METIN).forEach(([id, [ad, alt]]) => {
    const el = document.createElement('div');
    el.className = 'parca-etiket';
    el.dataset.parca = id;
    el.innerHTML = `<b>${ad}</b><span>${alt}</span><em>OYNA →</em>`;
    el.addEventListener('pointerdown', (e) => e.stopPropagation());
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      if (tikGeriCagri) tikGeriCagri(id);
    });
    const obj = new CSS2DObject(el);
    obj.position.set(...ETIKET_YER[id]);
    sahne.add(obj);
    etiketler[id] = { obj, el };
  });

  /* ------------------------------------------------------ SEÇİM / VURGU */
  const boyutlar = {
    cpu: new THREE.Box3(new THREE.Vector3(-0.075, 0.015, 0.006), new THREE.Vector3(-0.015, 0.072, 0.035)),
    ram: new THREE.Box3(new THREE.Vector3(0.068, -0.052, 0.004), new THREE.Vector3(0.13, 0.095, 0.06)),
    storage: new THREE.Box3(new THREE.Vector3(-0.032, -0.092, 0.004), new THREE.Vector3(0.068, -0.062, 0.022)),
    psu: new THREE.Box3(new THREE.Vector3(-0.205, -0.242, -0.09), new THREE.Vector3(-0.025, -0.138, 0.09)),
    motherboard: new THREE.Box3(new THREE.Vector3(-0.157, -0.127, -0.004), new THREE.Vector3(0.157, 0.127, 0.032)),
  };

  const secimMat = new THREE.LineBasicMaterial({ color: RENK.cyan, transparent: true, opacity: 0.95 });
  const secimKutu = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)), secimMat);
  secimKutu.visible = false;
  sahne.add(secimKutu);

  let secili = null;
  function vurgula(id, renk = RENK.cyan) {
    if (!id || !boyutlar[id]) {
      secimKutu.visible = false;
      secili = null;
      Object.values(etiketler).forEach((e) => e.el.classList.remove('aktif'));
      return;
    }
    const b = boyutlar[id];
    const merkez = b.getCenter(new THREE.Vector3());
    const boy = b.getSize(new THREE.Vector3());
    secimKutu.position.copy(merkez);
    secimKutu.scale.set(boy.x * 1.06, boy.y * 1.06, boy.z * 1.06);
    secimMat.color.set(renk);
    secimKutu.visible = true;
    secili = id;
    Object.entries(etiketler).forEach(([k, e]) => e.el.classList.toggle('aktif', k === id));
  }

  /* --------------------------------------------------------- KAMERA HAREKETİ */
  const preset = {
    genel: { p: [0.36, 0.25, 1.13], t: [0, -0.005, 0.01] },
    cpu: { p: [0.03, 0.14, 0.30], t: [-0.045, 0.05, 0.02] },
    ram: { p: [0.28, 0.11, 0.27], t: [0.1, 0.02, 0.01] },
    storage: { p: [0.13, 0.02, 0.31], t: [0.018, -0.077, 0.0] },
    psu: { p: [0.04, -0.05, 0.38], t: [-0.115, -0.2, 0.03] },
    motherboard: { p: [0.03, 0.09, 0.5], t: [0, 0.0, 0.0] },
  };

  let kameraHedef = null;
  function odakla(id, sure = 1.0) {
    const p = preset[id] || preset.genel;
    kameraHedef = {
      p: new THREE.Vector3(...p.p),
      t: new THREE.Vector3(...p.t),
      baslangic: performance.now(),
      sure: sure * 1000,
      p0: kamera.position.clone(),
      t0: controls.target.clone(),
    };
  }

  function genel(sure = 1.0) {
    odakla('genel', sure);
    vurgula(null);
  }

  /* --------------------------------------------------------------- ETKİLEŞİM */
  const tiklanabilir = [];
  [islemci, ram, depolama, psu, anakart].forEach((g) => {
    g.traverse((o) => {
      if (o.isMesh) {
        o.userData.part = g.userData.part;
        tiklanabilir.push(o);
      }
    });
  });

  const ray = new THREE.Raycaster();
  const fare = new THREE.Vector2();
  let basX = 0, basY = 0;
  let uzerinde = null;
  let tikGeriCagri = null;
  let hoverGeriCagri = null;

  function parcaBul(olay) {
    const r = renderer.domElement.getBoundingClientRect();
    fare.x = ((olay.clientX - r.left) / r.width) * 2 - 1;
    fare.y = -((olay.clientY - r.top) / r.height) * 2 + 1;
    ray.setFromCamera(fare, kamera);
    const kesisim = ray.intersectObjects(tiklanabilir, false);
    if (!kesisim.length) return null;
    let o = kesisim[0].object;
    while (o && !o.userData.part) o = o.parent;
    return o ? o.userData.part : null;
  }

  renderer.domElement.addEventListener('pointerdown', (e) => {
    basX = e.clientX; basY = e.clientY;
  });

  renderer.domElement.addEventListener('pointerup', (e) => {
    if (Math.hypot(e.clientX - basX, e.clientY - basY) > 6) return;
    const id = parcaBul(e);
    if (id && tikGeriCagri) tikGeriCagri(id);
  });

  renderer.domElement.addEventListener('pointermove', (e) => {
    const id = parcaBul(e);
    if (id !== uzerinde) {
      uzerinde = id;
      renderer.domElement.style.cursor = id ? 'pointer' : 'grab';
      if (hoverGeriCagri) hoverGeriCagri(id);
    }
  });

  /* ----------------------------------------------------------------- DÖNGÜ */
  const saat = new THREE.Clock();
  let zaman = 0;

  function boyutlandir() {
    const w = window.innerWidth, h = window.innerHeight;
    const oran = w / h;
    kamera.aspect = oran;
    kamera.fov = oran < 0.85 ? 62 : 40;
    kamera.updateProjectionMatrix();
    renderer.setSize(w, h);
    etiketKatman.setSize(w, h);
  }
  window.addEventListener('resize', boyutlandir);
  boyutlandir();

  let parlayan = 0;
  function dongu() {
    requestAnimationFrame(dongu);
    const dt = Math.min(saat.getDelta(), 0.05);
    zaman += dt;

    donenFanlar.forEach(({ g, hiz }) => { g.rotation.z += dt * hiz; });
    kanatlar.rotation.z += dt * 6.5;
    tozlar.rotation.y += dt * 0.012;
    tozlar.position.y = Math.sin(zaman * 0.18) * 0.004;

    // robot nefes alır, el sallar
    robot.position.y = 0.003 + Math.sin(zaman * 2.2) * 0.0012;
    kollar[1].rotation.x = -2.4 + Math.sin(zaman * 2.2) * 0.35;
    kollar[1].rotation.z = -0.25;
    bacaklar[0].rotation.x = Math.sin(zaman * 1.3) * 0.06;
    robotHalka.material.opacity = 0.28 + Math.sin(zaman * 2) * 0.12;

    if (secimKutu.visible) {
      parlayan = 0.55 + Math.sin(zaman * 3.2) * 0.3;
      secimMat.opacity = parlayan;
    }

    if (kameraHedef) {
      const k = Math.min(1, (performance.now() - kameraHedef.baslangic) / kameraHedef.sure);
      const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      kamera.position.lerpVectors(kameraHedef.p0, kameraHedef.p, e);
      controls.target.lerpVectors(kameraHedef.t0, kameraHedef.t, e);
      if (k >= 1) kameraHedef = null;
    }

    controls.update();
    renderer.render(sahne, kamera);
    etiketKatman.render(sahne, kamera);
  }
  dongu();

  /* ------------------------------------------------------------------ API */
  return {
    sahne, kamera, renderer, controls,
    odakla, genel, vurgula,
    parcaTikla(fn) { tikGeriCagri = fn; },
    uzerineGel(fn) { hoverGeriCagri = fn; },
    etiketDurumlari(tamam) {
      Object.entries(etiketler).forEach(([id, e]) => {
        e.el.classList.toggle('tamam', tamam.has(id));
        const em = e.el.querySelector('em');
        if (em) em.textContent = tamam.has(id) ? '✓ TAMAM' : 'OYNA →';
      });
    },
  };
}

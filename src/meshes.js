// Optimalizált procedurális 3D kocsma, szobák, csapóajtós tornyok, állomások és vendégek
// Közös geometria- és anyag-gyorsítótárral + minimális draw call-lal a folyamatos 60+ FPS-ért
import * as THREE from 'three';

const materialCache = new Map();
const geometryCache = new Map();
const surfaceTexCache = new Map();
const specialTexCache = new Map();

// Determinisztikus álvéletlen generátor a kézzel festett textúrákhoz
function makeRand(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// Semleges (szürkeárnyalatos) kézzel festett felület-textúrák — bármilyen színnel szorozva gazdag részletet adnak!
function getSurfaceTexture(kind = 'painterly') {
  if (surfaceTexCache.has(kind)) return surfaceTexCache.get(kind);
  const size = 128;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  const rand = makeRand(kind.split('').reduce((a, ch) => a * 33 + ch.charCodeAt(0), 5381));

  // Alap világos-semleges szürke, hogy a material.color eredeti élénk színe megmaradjon!
  ctx.fillStyle = '#efefef';
  ctx.fillRect(0, 0, size, size);

  if (kind === 'wood') {
    // Meleg faerezet, finom deszka-illesztések és csomók
    for (let y = 0; y < size; y += 2) {
      const n = Math.sin(y * 0.22) * 14 + (rand() - 0.5) * 18;
      const v = Math.max(175, Math.min(252, Math.round(228 + n)));
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(0, y, size, 2);
    }
    ctx.strokeStyle = 'rgba(70, 50, 35, 0.24)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 6; i++) {
      const y = (i / 6) * size + 6;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(42, y + (rand() - 0.5) * 8, 86, y + (rand() - 0.5) * 8, size, y);
      ctx.stroke();
    }
    // Deszka elválasztó vonalak + kis faszegek
    ctx.fillStyle = 'rgba(40, 28, 18, 0.34)';
    for (const py of [0, 42, 85]) {
      ctx.fillRect(0, py, size, 2);
      ctx.fillRect(8, py + 6, 3, 3);
      ctx.fillRect(size - 12, py + 6, 3, 3);
    }
  } else if (kind === 'barrel') {
    // Függőleges hordódongák, mély donga-rések és faerezet!
    const staves = 8;
    const sw = size / staves;
    for (let i = 0; i < staves; i++) {
      const x = i * sw;
      const g = ctx.createLinearGradient(x, 0, x + sw, 0);
      const tone = 218 + Math.round((rand() - 0.5) * 26);
      g.addColorStop(0, `rgb(${tone - 36},${tone - 36},${tone - 36})`);
      g.addColorStop(0.25, `rgb(${Math.min(255, tone + 14)},${Math.min(255, tone + 14)},${Math.min(255, tone + 14)})`);
      g.addColorStop(0.75, `rgb(${tone},${tone},${tone})`);
      g.addColorStop(1, `rgb(${tone - 42},${tone - 42},${tone - 42})`);
      ctx.fillStyle = g;
      ctx.fillRect(x, 0, sw, size);
      // Függőleges szálak
      ctx.fillStyle = 'rgba(50,35,20,0.14)';
      ctx.fillRect(x + sw * 0.42, 0, 1.4, size);
      // Donga rés
      ctx.fillStyle = 'rgba(25,15,8,0.52)';
      ctx.fillRect(x, 0, 1.8, size);
    }
  } else if (kind === 'metal' || kind === 'brass') {
    // Kalapált kovácsoltvas / sárgaréz fémes csillogással és szegecsekkel
    const grad = ctx.createLinearGradient(0, 0, size, size);
    grad.addColorStop(0, '#d6d6d6');
    grad.addColorStop(0.35, '#fbfbfb');
    grad.addColorStop(0.65, '#c8c8c8');
    grad.addColorStop(1, '#ececec');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    // Kalapált bemélyedések és finom karcok
    for (let i = 0; i < 42; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const r = 3 + rand() * 7;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.16)' : 'rgba(30,30,35,0.15)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 14; i++) {
      const y = rand() * size;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(size, y + (rand() - 0.5) * 10);
      ctx.stroke();
    }
    // Szegély-szegecsek
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    for (let rx = 14; rx < size; rx += 26) {
      ctx.beginPath();
      ctx.arc(rx, 10, 2.4, 0, Math.PI * 2);
      ctx.arc(rx, size - 10, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (kind === 'fabric') {
    // Szőtt vászon / gyapjú textília kereszt-szálakkal és lágy ráncokkal
    for (let y = 0; y < size; y += 4) {
      ctx.fillStyle = y % 8 === 0 ? 'rgba(0,0,0,0.065)' : 'rgba(255,255,255,0.06)';
      ctx.fillRect(0, y, size, 2);
    }
    for (let x = 0; x < size; x += 4) {
      ctx.fillStyle = x % 8 === 0 ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.05)';
      ctx.fillRect(x, 0, 2, size);
    }
    // Lágy ruha-redők
    for (let i = 0; i < 5; i++) {
      const x = i * 26 + 8;
      const g = ctx.createLinearGradient(x, 0, x + 16, 0);
      g.addColorStop(0, 'rgba(0,0,0,0.12)');
      g.addColorStop(0.5, 'rgba(255,255,255,0.14)');
      g.addColorStop(1, 'rgba(0,0,0,0.1)');
      ctx.fillStyle = g;
      ctx.fillRect(x, 0, 16, size);
    }
  } else if (kind === 'velvet') {
    // Nemesi brokát / rombusz damaszt szövet
    ctx.fillStyle = '#e5e5e5';
    ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = 'rgba(255,255,255,0.34)';
    ctx.lineWidth = 1.6;
    const step = 24;
    for (let y = 0; y <= size + step; y += step) {
      for (let x = 0; x <= size + step; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, y - 9);
        ctx.lineTo(x + 9, y);
        ctx.lineTo(x, y + 9);
        ctx.lineTo(x - 9, y);
        ctx.closePath();
        ctx.stroke();
        ctx.fillStyle = 'rgba(40,20,30,0.12)';
        ctx.beginPath();
        ctx.arc(x, y, 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (kind === 'leather') {
    // Finoman szemcsés, varrott szélű bőr (kötény, csizma, öv)
    ctx.fillStyle = '#e4e4e4';
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 160; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(0,0,0,0.09)' : 'rgba(255,255,255,0.09)';
      ctx.beginPath();
      ctx.arc(rand() * size, rand() * size, 1.5 + rand() * 2.8, 0, Math.PI * 2);
      ctx.fill();
    }
    // Öltés-vonal a széleken
    ctx.strokeStyle = 'rgba(255,245,220,0.45)';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 4]);
    ctx.strokeRect(7, 7, size - 14, size - 14);
    ctx.setLineDash([]);
  } else if (kind === 'fur') {
    // Bolyhos szőrme / szakáll / haj ecsetvonások
    for (let i = 0; i < 140; i++) {
      const x = rand() * size;
      const y = rand() * size;
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(255,255,255,0.22)' : 'rgba(0,0,0,0.18)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + (rand() - 0.5) * 6, y + 8 + rand() * 10);
      ctx.stroke();
    }
  } else if (kind === 'felt') {
    // Biliárdposztó + krétapor + finom fehér játéktér vonal
    for (let i = 0; i < 220; i++) {
      ctx.fillStyle = i % 3 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)';
      ctx.fillRect(rand() * size, rand() * size, 2, 2);
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.36)';
    ctx.lineWidth = 2;
    ctx.strokeRect(8, 8, size - 16, size - 16);
    ctx.beginPath();
    ctx.moveTo(size * 0.28, 8);
    ctx.lineTo(size * 0.28, size - 8);
    ctx.stroke();
  } else if (kind === 'foam') {
    // Buborékos, krémes sörhab
    ctx.fillStyle = '#f8f8f8';
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 55; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const r = 3 + rand() * 7;
      ctx.strokeStyle = 'rgba(180,155,110,0.25)';
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  } else if (kind === 'skin') {
    // Meleg, finoman árnyalt bőrtónus
    const g = ctx.createRadialGradient(size * 0.5, size * 0.45, 8, size * 0.5, size * 0.5, size * 0.65);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.7, '#f1f1f1');
    g.addColorStop(1, '#dcdcdc');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  } else {
    // 'painterly' alap: finom kézzel festett ecset-szemcsézettség minden felületre!
    for (let i = 0; i < 65; i++) {
      const x = rand() * size;
      const y = rand() * size;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.09)' : 'rgba(0,0,0,0.08)';
      ctx.beginPath();
      ctx.ellipse(x, y, 8 + rand() * 14, 4 + rand() * 8, rand() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  surfaceTexCache.set(kind, tex);
  return tex;
}

// Különleges, egyedi kézzel festett textúrák (tornyok, darts, könyv, ruhák, kötény, focimez, hermelin!)
function getSpecialTexture(name) {
  if (specialTexCache.has(name)) return specialTexCache.get(name);
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');

  if (name === 'dartboard') {
    // Valódi 20 szektoros angol darts tábla (fekete-krém, piros-zöld dupla/tripla gyűrűk, bullseye!)
    ctx.fillStyle = '#18181c';
    ctx.fillRect(0, 0, 256, 256);
    const cx = 128;
    const cy = 128;
    const drawRings = (rOuter, colA, colB) => {
      for (let i = 0; i < 20; i++) {
        const a0 = (i / 20) * Math.PI * 2 - Math.PI / 20;
        const a1 = ((i + 1) / 20) * Math.PI * 2 - Math.PI / 20;
        ctx.fillStyle = i % 2 === 0 ? colA : colB;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, rOuter, a0, a1);
        ctx.closePath();
        ctx.fill();
      }
    };
    drawRings(104, '#c92a2a', '#247d3d'); // Dupla gyűrű
    drawRings(94, '#1b1b20', '#f4e6c6');  // Külső szektor
    drawRings(64, '#c92a2a', '#247d3d');  // Tripla gyűrű
    drawRings(54, '#1b1b20', '#f4e6c6');  // Belső szektor
    // Külső és belső bullseye
    ctx.fillStyle = '#247d3d';
    ctx.beginPath();
    ctx.arc(cx, cy, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d92828';
    ctx.beginPath();
    ctx.arc(cx, cy, 8, 0, Math.PI * 2);
    ctx.fill();
    // Fém drótháló és külső számgyűrű pöttyök
    ctx.strokeStyle = '#c4c9d4';
    ctx.lineWidth = 1.6;
    for (const r of [104, 94, 64, 54, 17]) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2 - Math.PI / 20;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 17, cy + Math.sin(a) * 17);
      ctx.lineTo(cx + Math.cos(a) * 104, cy + Math.sin(a) * 104);
      ctx.stroke();
    }
  } else if (name === 'pressureGauge') {
    // Részletes nyomásmérő óra számlap piros veszélyzónával
    ctx.fillStyle = '#f6ecd1';
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = '#c9302c';
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.arc(128, 128, 92, -Math.PI * 0.15, Math.PI * 0.35);
    ctx.stroke();
    ctx.strokeStyle = '#2a221b';
    ctx.lineWidth = 5;
    for (let i = 0; i <= 10; i++) {
      const a = Math.PI * 0.75 + (i / 10) * Math.PI * 1.5;
      ctx.beginPath();
      ctx.moveTo(128 + Math.cos(a) * 76, 128 + Math.sin(a) * 76);
      ctx.lineTo(128 + Math.cos(a) * 104, 128 + Math.sin(a) * 104);
      ctx.stroke();
    }
    ctx.strokeStyle = '#b02420';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(128, 128);
    ctx.lineTo(192, 84);
    ctx.stroke();
    ctx.fillStyle = '#3b332c';
    ctx.beginPath();
    ctx.arc(128, 128, 14, 0, Math.PI * 2);
    ctx.fill();
  } else if (name === 'ledgerBook') {
    // Nyitott pergamen vendégkönyv kézírásos sorokkal és piros pecséttel
    ctx.fillStyle = '#f3e5c2';
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = 'rgba(70,40,15,0.28)';
    ctx.fillRect(124, 0, 8, 256);
    ctx.strokeStyle = '#5c3c1e';
    ctx.lineWidth = 5;
    ctx.strokeRect(10, 10, 236, 236);
    ctx.fillStyle = '#4f3620';
    for (let r = 0; r < 9; r++) {
      const y = 34 + r * 22;
      ctx.fillRect(24, y, 82 - (r % 3) * 14, 5);
      ctx.fillRect(144, y, 84 - ((r + 1) % 3) * 12, 5);
    }
    ctx.fillStyle = '#b82424';
    ctx.beginPath();
    ctx.arc(204, 212, 18, 0, Math.PI * 2);
    ctx.fill();
  } else if (name === 'lemonSlice') {
    // Részletes citromkarika 8 cikkelyel!
    ctx.fillStyle = '#f7cf2c';
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = '#fff9de';
    ctx.beginPath();
    ctx.arc(128, 128, 108, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 8; i++) {
      const a0 = (i / 8) * Math.PI * 2 + 0.08;
      const a1 = ((i + 1) / 8) * Math.PI * 2 - 0.08;
      ctx.fillStyle = '#ffe552';
      ctx.beginPath();
      ctx.moveTo(128, 128);
      ctx.arc(128, 128, 96, a0, a1);
      ctx.closePath();
      ctx.fill();
    }
  } else if (name === 'umbrellaStripes') {
    // Piros-krém csíkos koktél-esernyő
    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#e03535' : '#fff5dc';
      ctx.fillRect(i * 32, 0, 32, 256);
    }
    ctx.fillStyle = '#ffd046';
    ctx.fillRect(0, 232, 256, 24);
  } else if (name === 'rumLabel') {
    // Kalóz RUM címke pergamenen
    ctx.fillStyle = '#ead5a5';
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = '#5c2c12';
    ctx.lineWidth = 14;
    ctx.strokeRect(14, 14, 228, 228);
    ctx.fillStyle = '#6e1d14';
    ctx.font = 'bold 78px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('RUM', 128, 134);
  } else if (name === 'innkeeperApron') {
    // Kocsmáros varrott bőrkötény rézszegecsekkel, zsebbel és konyharuhával!
    ctx.fillStyle = '#73411e';
    ctx.fillRect(0, 0, 256, 256);
    // Bőr árnyalat + kopás
    const g = ctx.createLinearGradient(0, 0, 256, 256);
    g.addColorStop(0, 'rgba(255,210,160,0.14)');
    g.addColorStop(0.5, 'rgba(0,0,0,0.02)');
    g.addColorStop(1, 'rgba(30,12,4,0.28)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    // Szegélyvarrás
    ctx.strokeStyle = '#d9b584';
    ctx.lineWidth = 5;
    ctx.setLineDash([10, 7]);
    ctx.strokeRect(14, 14, 228, 228);
    ctx.setLineDash([]);
    // Mellrész keresztpánt + arany szegecsek
    ctx.fillStyle = '#4c2810';
    ctx.fillRect(14, 92, 228, 26);
    ctx.fillStyle = '#e5b242';
    for (const [rx, ry] of [[28, 28], [228, 28], [28, 105], [228, 105]]) {
      ctx.beginPath();
      ctx.arc(rx, ry, 8, 0, Math.PI * 2);
      ctx.fill();
    }
    // Elülső zseb + becsúsztatott fehér-piros csíkos kocsmai törlőruha!
    ctx.fillStyle = '#5c3115';
    ctx.fillRect(58, 138, 140, 82);
    ctx.strokeStyle = '#d9b584';
    ctx.lineWidth = 4;
    ctx.strokeRect(58, 138, 140, 82);
    ctx.fillStyle = '#f5ebd6';
    ctx.fillRect(156, 120, 32, 62);
    ctx.fillStyle = '#b82e2e';
    ctx.fillRect(162, 120, 6, 62);
    ctx.fillRect(176, 120, 6, 62);
  } else if (name === 'ermineFur') {
    // Hermelin prém: krémfehér bunda fekete hermelin-pöttyökkel (Báró & Boss!)
    ctx.fillStyle = '#f5efe2';
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = '#1e1b18';
    for (let y = 26; y < 250; y += 52) {
      for (let x = 24; x < 250; x += 48) {
        const ox = (Math.floor(y / 52) % 2) * 22;
        ctx.beginPath();
        ctx.ellipse(x + ox, y, 5, 11, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (name === 'drumBody') {
    // Fa focidob keresztbe feszített fehér kötélzettel!
    ctx.fillStyle = '#9c5924';
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = '#c92e2e';
    ctx.fillRect(0, 0, 256, 36);
    ctx.fillRect(0, 220, 256, 36);
    ctx.strokeStyle = '#f4ead2';
    ctx.lineWidth = 7;
    for (let i = 0; i < 6; i++) {
      const x = i * 44;
      ctx.beginPath();
      ctx.moveTo(x, 34);
      ctx.lineTo(x + 22, 222);
      ctx.lineTo(x + 44, 34);
      ctx.stroke();
    }
  } else if (name === 'outfit_melos') {
    // Melós: kockás munkásing + kopott barna bőr mellény/szíj
    ctx.fillStyle = '#965d32';
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = 'rgba(55, 25, 10, 0.25)';
    for (let i = 0; i < 256; i += 32) {
      ctx.fillRect(i, 0, 12, 256);
      ctx.fillRect(0, i, 256, 12);
    }
    ctx.fillStyle = '#5c3318';
    ctx.fillRect(0, 180, 256, 32);
    ctx.fillStyle = '#e0ab3c';
    ctx.fillRect(108, 176, 40, 40);
  } else if (name === 'outfit_holgy') {
    // Hölgy: nemesi bíbor brokát ruha arany fűzővel és csipkeszegéllyel!
    ctx.fillStyle = '#9c2b7b';
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = 'rgba(255, 215, 130, 0.35)';
    ctx.lineWidth = 3;
    for (let y = 24; y < 240; y += 36) {
      for (let x = 24; x < 240; x += 36) {
        ctx.beginPath();
        ctx.arc(x, y, 10, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    // Arany fűző + fehér csipke alsó szegély
    ctx.fillStyle = '#f8efd8';
    ctx.fillRect(98, 12, 60, 96);
    ctx.strokeStyle = '#e5b242';
    ctx.lineWidth = 5;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(104, 24 + i * 20);
      ctx.lineTo(152, 42 + i * 20);
      ctx.moveTo(152, 24 + i * 20);
      ctx.lineTo(104, 42 + i * 20);
      ctx.stroke();
    }
    ctx.fillStyle = '#f8efd8';
    ctx.fillRect(0, 226, 256, 30);
  } else if (name === 'outfit_uriember') {
    // Úriember: csíkos kék zakó, fehér ingmell, vörös csokornyakkendő és arany gombok!
    ctx.fillStyle = '#254a6e';
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    for (let x = 8; x < 256; x += 18) ctx.fillRect(x, 0, 3, 256);
    ctx.fillStyle = '#f5f0e4';
    ctx.beginPath();
    ctx.moveTo(92, 0);
    ctx.lineTo(164, 0);
    ctx.lineTo(128, 124);
    ctx.closePath();
    ctx.fill();
    // Vörös csokornyakkendő
    ctx.fillStyle = '#c92e2e';
    ctx.beginPath();
    ctx.moveTo(102, 18);
    ctx.lineTo(128, 30);
    ctx.lineTo(102, 42);
    ctx.moveTo(154, 18);
    ctx.lineTo(128, 30);
    ctx.lineTo(154, 42);
    ctx.fill();
    ctx.fillStyle = '#e5b242';
    for (const by of [136, 174, 212]) {
      ctx.beginPath();
      ctx.arc(114, by, 7, 0, Math.PI * 2);
      ctx.arc(142, by, 7, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (name === 'outfit_adobehajto') {
    // Adóbehajtó: szigorú fekete-lila hivatalnoki kabát arany vállrojttal és vörös szalaggal
    ctx.fillStyle = '#2c2734';
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    for (let x = 10; x < 256; x += 20) ctx.fillRect(x, 0, 3, 256);
    ctx.strokeStyle = '#c93030';
    ctx.lineWidth = 26;
    ctx.beginPath();
    ctx.moveTo(20, 0);
    ctx.lineTo(236, 256);
    ctx.stroke();
    ctx.fillStyle = '#e5b242';
    for (const by of [55, 105, 155, 205]) {
      ctx.beginPath();
      ctx.arc(96, by, 7, 0, Math.PI * 2);
      ctx.arc(160, by, 7, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (name === 'outfit_agressziv') {
    // Agresszív iszákos: vörös verekedős mellény, bőr keresztszíj és szegecsek
    ctx.fillStyle = '#9e2121';
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = '#3b1d0c';
    ctx.lineWidth = 34;
    ctx.beginPath();
    ctx.moveTo(10, 10);
    ctx.lineTo(246, 246);
    ctx.moveTo(246, 10);
    ctx.lineTo(10, 246);
    ctx.stroke();
    ctx.fillStyle = '#d4a438';
    for (let i = 0; i < 5; i++) {
      const p = 44 + i * 42;
      ctx.beginPath();
      ctx.arc(p, p, 7, 0, Math.PI * 2);
      ctx.arc(256 - p, p, 7, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (name === 'outfit_budos') {
    // Büdös alkesz: foltozott, koszos rongy-kabát varrott foltokkal!
    ctx.fillStyle = '#5a6648';
    ctx.fillRect(0, 0, 256, 256);
    const patches = [
      [24, 32, 72, 62, '#7d6c49'],
      [148, 86, 80, 74, '#464d36'],
      [42, 158, 88, 66, '#6e5c3e'],
    ];
    for (const [px, py, pw, ph, col] of patches) {
      ctx.fillStyle = col;
      ctx.fillRect(px, py, pw, ph);
      ctx.strokeStyle = '#2d2618';
      ctx.lineWidth = 4;
      ctx.setLineDash([8, 6]);
      ctx.strokeRect(px, py, pw, ph);
      ctx.setLineDash([]);
    }
  } else if (name === 'outfit_dandy') {
    // Hiú Dandy: arannyal hímzett lila bársony zeke
    ctx.fillStyle = '#7a2ca6';
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = '#ffd55c';
    ctx.lineWidth = 7;
    ctx.strokeRect(18, 14, 220, 228);
    for (let y = 44; y <= 212; y += 34) {
      ctx.beginPath();
      ctx.moveTo(42, y);
      ctx.lineTo(214, y);
      ctx.stroke();
    }
  } else if (name === 'outfit_baro') {
    // Főúri Báró: királyi bordó bársony arany liliom-hímzéssel és arany övvel
    ctx.fillStyle = '#6e1424';
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = '#e5b84b';
    ctx.fillRect(114, 0, 28, 256);
    ctx.fillRect(0, 176, 256, 24);
    ctx.strokeStyle = 'rgba(255, 218, 120, 0.5)';
    ctx.lineWidth = 4;
    ctx.strokeRect(16, 16, 224, 224);
  } else if (name === 'outfit_boss') {
    // Kocsmatöltelék Bajnok: vasalt bőr bajnoki mellvért óriás arany bajnoki övcsattal!
    ctx.fillStyle = '#7a1f1f';
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = '#404550';
    ctx.fillRect(0, 0, 256, 46);
    ctx.fillRect(0, 172, 256, 42);
    ctx.fillStyle = '#ffd24c';
    ctx.beginPath();
    ctx.arc(128, 193, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#5c3105';
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.fillStyle = '#c8d0dc';
    for (let x = 22; x < 250; x += 36) {
      ctx.beginPath();
      ctx.arc(x, 23, 7, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (name === 'outfit_szurkolo') {
    // Fociszurkoló: kék-fehér csíkos mez elöl-hátul "10"-es mezszámmal!
    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#1b66c9' : '#f4f7fc';
      ctx.fillRect(i * 32, 0, 32, 256);
    }
    ctx.fillStyle = '#ffd24c';
    ctx.strokeStyle = '#0e2854';
    ctx.lineWidth = 8;
    ctx.font = '900 108px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.strokeText('10', 128, 134);
    ctx.fillText('10', 128, 134);
  } else if (name === 'outfit_regular') {
    // Törzsvendég: hímzett zöld kocsmai mellény arany gombokkal
    ctx.fillStyle = '#2d7a49';
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = '#d9a83e';
    ctx.lineWidth = 6;
    ctx.strokeRect(14, 14, 228, 228);
    ctx.fillStyle = '#ffd454';
    for (const by of [62, 114, 166, 212]) {
      ctx.beginPath();
      ctx.arc(100, by, 7, 0, Math.PI * 2);
      ctx.arc(156, by, 7, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  specialTexCache.set(name, tex);
  return tex;
}

// Különleges festett textúrájú gyorsítótárazott anyag
function specialMat(name, opts = {}) {
  const key = `sp_${name}_${opts.color ?? 0xffffff}_${opts.emissive || 0}_${opts.flat === false ? 0 : 1}`;
  if (materialCache.has(key)) return materialCache.get(key);
  const mat = new THREE.MeshLambertMaterial({
    color: opts.color ?? 0xffffff,
    map: getSpecialTexture(name),
    flatShading: opts.flat !== false,
    emissive: opts.emissive || 0x000000,
    emissiveIntensity: opts.emissiveIntensity || 0,
  });
  materialCache.set(key, mat);
  return mat;
}

// Gyors, megosztott Lambert anyag kézzel festett procedurális textúrával!
function lowMat(color, opts = {}) {
  const texKind = opts.tex === null ? 'none' : opts.tex || 'painterly';
  const key = `${color}_${texKind}_${opts.emissive || 0}_${opts.emissiveIntensity || 0}_${opts.opacity ?? 1}_${opts.flat === false ? 0 : 1}`;
  if (materialCache.has(key)) return materialCache.get(key);
  const mat = new THREE.MeshLambertMaterial({
    color,
    map: texKind === 'none' ? null : getSurfaceTexture(texKind),
    flatShading: opts.flat !== false,
    emissive: opts.emissive || 0x000000,
    emissiveIntensity: opts.emissiveIntensity || 0,
    transparent: opts.opacity !== undefined && opts.opacity < 1,
    opacity: opts.opacity ?? 1,
  });
  materialCache.set(key, mat);
  return mat;
}

function getBoxGeo(w, h, d) {
  const k = `box_${w}_${h}_${d}`;
  if (!geometryCache.has(k)) geometryCache.set(k, new THREE.BoxGeometry(w, h, d));
  return geometryCache.get(k);
}

function getCylGeo(rt, rb, h, seg = 8) {
  const k = `cyl_${rt}_${rb}_${h}_${seg}`;
  if (!geometryCache.has(k)) geometryCache.set(k, new THREE.CylinderGeometry(rt, rb, h, seg));
  return geometryCache.get(k);
}

function getConeGeo(r, h, seg = 6) {
  const k = `cone_${r}_${h}_${seg}`;
  if (!geometryCache.has(k)) geometryCache.set(k, new THREE.ConeGeometry(r, h, seg));
  return geometryCache.get(k);
}

function getSphereGeo(r, w = 6, h = 5) {
  const k = `sph_${r}_${w}_${h}`;
  if (!geometryCache.has(k)) geometryCache.set(k, new THREE.SphereGeometry(r, w, h));
  return geometryCache.get(k);
}

function getDodecaGeo(r) {
  const k = `dod_${r}`;
  if (!geometryCache.has(k)) geometryCache.set(k, new THREE.DodecahedronGeometry(r, 0));
  return geometryCache.get(k);
}

function getTorusGeo(r, tube, rs = 5, ts = 8) {
  const k = `tor_${r}_${tube}_${rs}_${ts}`;
  if (!geometryCache.has(k)) geometryCache.set(k, new THREE.TorusGeometry(r, tube, rs, ts));
  return geometryCache.get(k);
}

// Procedurális meleg méz-tölgy fa padló textúra (a referencia kép hangulatában!)
export function createWoodFloorTexture(baseHex = '#965c2c', lineHex = '#4b2911') {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  const rows = 8;
  const rowH = 256 / rows;
  for (let r = 0; r < rows; r++) {
    const shade = (r % 2 === 0 ? 1 : -1) * 11 + ((r * 17) % 13) - 6;
    ctx.fillStyle =
      shade > 0 ? `rgba(255,215,150,${shade / 255})` : `rgba(30,12,0,${-shade / 255})`;
    ctx.fillRect(0, r * rowH, 256, rowH);

    // Finom faerezet sávok
    ctx.fillStyle = 'rgba(70, 34, 12, 0.12)';
    ctx.fillRect(0, r * rowH + rowH * 0.32, 256, 2);
    ctx.fillStyle = 'rgba(255, 224, 165, 0.08)';
    ctx.fillRect(0, r * rowH + rowH * 0.68, 256, 2);

    ctx.fillStyle = lineHex;
    ctx.fillRect(0, r * rowH, 256, 2.5);
    const joint = ((r * 97 + 40) % 210) + 22;
    ctx.fillRect(joint, r * rowH, 2.5, rowH);

    // Apró faszegek a deszkavégeken
    ctx.fillStyle = 'rgba(35, 18, 8, 0.55)';
    ctx.fillRect(joint - 6, r * rowH + 6, 2.5, 2.5);
    ctx.fillRect(joint + 4, r * rowH + rowH - 9, 2.5, 2.5);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

// Kézzel festett hatású félfás kocsmafal textúra (alsó fa lambéria + felső meleg krém vakolat + sötét tölgy koszorúgerenda!)
function createTavernWallTexture(wainscotHex = '#6b3b1b', plasterHex = '#dfc79d', trimHex = '#3c2110') {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  // Felső krém/pergamen meszelt vakolat
  ctx.fillStyle = plasterHex;
  ctx.fillRect(0, 0, 256, 256);

  // Finom festői vakolat árnyalás (meleg öregített felület)
  const wash = ctx.createLinearGradient(0, 28, 0, 156);
  wash.addColorStop(0, 'rgba(65, 38, 16, 0.24)');
  wash.addColorStop(0.22, 'rgba(255, 240, 208, 0.08)');
  wash.addColorStop(0.85, 'rgba(130, 88, 44, 0.08)');
  wash.addColorStop(1, 'rgba(55, 30, 12, 0.26)');
  ctx.fillStyle = wash;
  ctx.fillRect(0, 28, 256, 130);

  for (let i = 0; i < 40; i++) {
    const px = (i * 67 + 13) % 256;
    const py = 36 + ((i * 37) % 112);
    ctx.fillStyle = i % 2 === 0 ? 'rgba(120, 82, 42, 0.08)' : 'rgba(255, 246, 224, 0.1)';
    ctx.beginPath();
    ctx.arc(px, py, 10 + (i % 14), 0, Math.PI * 2);
    ctx.fill();
  }

  // Felső vaskos sötét tölgy gerenda (0..32px)
  ctx.fillStyle = trimHex;
  ctx.fillRect(0, 0, 256, 30);
  ctx.fillStyle = 'rgba(255, 210, 145, 0.14)';
  ctx.fillRect(0, 4, 256, 4);
  ctx.fillStyle = 'rgba(18, 9, 4, 0.55)';
  ctx.fillRect(0, 28, 256, 4);

  // Alsó függőleges fa lambéria (156..256px)
  ctx.fillStyle = wainscotHex;
  ctx.fillRect(0, 156, 256, 100);
  const planks = 8;
  const pw = 256 / planks;
  for (let p = 0; p < planks; p++) {
    ctx.fillStyle = p % 2 === 0 ? 'rgba(255, 200, 130, 0.07)' : 'rgba(18, 8, 2, 0.12)';
    ctx.fillRect(p * pw, 156, pw, 100);
    ctx.fillStyle = 'rgba(28, 13, 5, 0.65)';
    ctx.fillRect(p * pw, 156, 2.5, 100);
  }

  // Lambéria párkányléc + alsó szegélyléc
  ctx.fillStyle = trimHex;
  ctx.fillRect(0, 150, 256, 10);
  ctx.fillStyle = 'rgba(255, 215, 150, 0.18)';
  ctx.fillRect(0, 150, 256, 2.5);
  ctx.fillStyle = trimHex;
  ctx.fillRect(0, 246, 256, 10);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

// Ólomüveg ablak textúra (meleg borostyán/türkiz/rubin rombuszok sötét fa keretben)
function createStainedGlassTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#2d231d';
  ctx.fillRect(0, 0, 128, 128);

  const palette = ['#7b5638', '#4c6d63', '#8f4b3a', '#a87d44', '#5b6778'];
  const step = 24;
  for (let y = -step; y < 160; y += step) {
    for (let x = -step; x < 160; x += step) {
      const idx = Math.abs(Math.floor(x / step) * 3 + Math.floor(y / step) * 5) % palette.length;
      ctx.fillStyle = palette[idx];
      ctx.beginPath();
      ctx.moveTo(x, y - step / 2);
      ctx.lineTo(x + step / 2, y);
      ctx.lineTo(x, y + step / 2);
      ctx.lineTo(x - step / 2, y);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#1e1612';
      ctx.lineWidth = 2.4;
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Procedurális meleg kőfal textúra (pincéhez és kandallóhoz)
export function createStoneTexture(baseHex = '#6e6256', mortarHex = '#433b34') {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = mortarHex;
  ctx.fillRect(0, 0, 256, 256);

  const rows = 6;
  const rh = 256 / rows;
  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * 32;
    for (let c = -1; c < 5; c++) {
      const x = c * 64 + offset + 3;
      const y = r * rh + 3;
      const tone = 104 + ((r * 19 + c * 29) % 28);
      ctx.fillStyle = `rgb(${tone + 10}, ${tone}, ${tone - 14})`;
      ctx.beginPath();
      ctx.roundRect(x, y, 58, rh - 6, 5);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Világos meleg homokkő-macskakő ösvény textúra kőszegéllyel (a 2. referencia kép pontos stílusa!)
let cobbleTextureCache = null;
function getCobblestoneTexture() {
  if (cobbleTextureCache) return cobbleTextureCache;
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#5c5247';
  ctx.fillRect(0, 0, 256, 256);

  // Kétoldali határozott kőszegély (curb stones)
  for (let r = 0; r < 5; r++) {
    const y = r * (256 / 5) + 3;
    const h = 256 / 5 - 6;
    ctx.fillStyle = r % 2 === 0 ? '#a89d8b' : '#9c907d';
    ctx.beginPath();
    ctx.roundRect(4, y, 26, h, 4);
    ctx.roundRect(226, y, 26, h, 4);
    ctx.fill();
  }

  // Belső világos homokkő macskakövek
  const cols = 4;
  const rows = 6;
  const startX = 34;
  const innerW = 188;
  const cw = innerW / cols;
  const rh = 256 / rows;
  for (let r = 0; r < rows; r++) {
    const shift = (r % 2) * (cw * 0.45);
    for (let c = -1; c <= cols; c++) {
      const x = startX + c * cw + shift + 3;
      const y = r * rh + 3;
      const w = cw - 6;
      const h = rh - 6;
      if (x + w < startX + 2 || x > startX + innerW - 2) continue;
      const cx0 = Math.max(startX + 2, x);
      const cx1 = Math.min(startX + innerW - 2, x + w);
      const shade = 166 + ((r * 23 + c * 37 + 90) % 28);
      ctx.fillStyle = `rgb(${shade}, ${shade - 9}, ${shade - 22})`;
      ctx.beginPath();
      ctx.roundRect(cx0, y, Math.max(4, cx1 - cx0), h, 6);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,250,235,0.22)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  cobbleTextureCache = tex;
  return tex;
}

// Kerek hordó-lábazatos kocsmai asztal + 4 lábú kis fa zsámolyok + üvegbe állított gyertya (referencia stílus!)
function createTableSet(x, z, isVip = false) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);

  const woodDark = lowMat(isVip ? 0x4d1d22 : 0x4c2b14, { tex: 'wood' });
  const woodTop = lowMat(isVip ? 0x7b2d34 : 0x87522a, { tex: 'wood' });
  const iron = lowMat(0x363840, { tex: 'metal' });

  // Kerek fa asztallap
  const top = new THREE.Mesh(getCylGeo(0.95, 0.95, 0.13, 12), woodTop);
  top.position.y = 0.86;
  top.castShadow = true;
  top.receiveShadow = true;
  g.add(top);

  if (isVip) {
    const cloth = new THREE.Mesh(getCylGeo(0.84, 0.88, 0.04, 12), lowMat(0xa61d34, { tex: 'velvet' }));
    cloth.position.y = 0.94;
    g.add(cloth);
    const leg = new THREE.Mesh(getCylGeo(0.22, 0.36, 0.82, 8), woodDark);
    leg.position.y = 0.41;
    g.add(leg);
  } else {
    // Vaspántos dongázott hordó talpazat
    const barrelLeg = new THREE.Mesh(getCylGeo(0.46, 0.42, 0.8, 10), lowMat(0x6e4120, { tex: 'barrel' }));
    barrelLeg.position.y = 0.4;
    barrelLeg.castShadow = true;
    g.add(barrelLeg);
    for (const by of [0.22, 0.62]) {
      const band = new THREE.Mesh(getCylGeo(0.47, 0.47, 0.07, 9), iron);
      band.position.y = by;
      g.add(band);
    }
  }

  // 3–4 kis négyzet alakú fa zsámoly (4 lábbal)
  const stools = isVip
    ? [
        [-1.18, 0],
        [1.18, 0],
        [0, 1.18],
      ]
    : [
        [-1.08, -0.32],
        [1.08, -0.25],
        [-0.3, 1.1],
        [0.45, -1.05],
      ];
  const seatGeo = getBoxGeo(0.46, 0.09, 0.46);
  const legGeo = getBoxGeo(0.08, 0.46, 0.08);
  const seatMat = isVip ? lowMat(0xb8273e) : lowMat(0x704120);
  for (const [sx, sz] of stools) {
    const seat = new THREE.Mesh(seatGeo, seatMat);
    seat.position.set(sx, 0.48, sz);
    g.add(seat);
    for (const lx of [-0.15, 0.15]) {
      for (const lz of [-0.15, 0.15]) {
        const sleg = new THREE.Mesh(legGeo, woodDark);
        sleg.position.set(sx + lx, 0.23, sz + lz);
        g.add(sleg);
      }
    }
  }

  // Zöld borosüvegbe állított égő gyertya + korsó + kis tányér
  const bottleHolder = new THREE.Mesh(getCylGeo(0.07, 0.09, 0.18, 6), lowMat(0x2f6b3e));
  bottleHolder.position.set(-0.2, 1.01, -0.08);
  g.add(bottleHolder);
  const candle = new THREE.Mesh(getCylGeo(0.045, 0.05, 0.24, 6), lowMat(0xfff1cf));
  candle.position.set(-0.2, 1.2, -0.08);
  g.add(candle);
  const cFlame = new THREE.Mesh(
    getConeGeo(0.055, 0.18, 5),
    new THREE.MeshBasicMaterial({ color: 0xffd561 })
  );
  cFlame.position.set(-0.2, 1.38, -0.08);
  g.add(cFlame);

  const mug = new THREE.Mesh(getCylGeo(0.11, 0.13, 0.25, 7), lowMat(0xc88a28));
  mug.position.set(0.28, 1.05, 0.14);
  g.add(mug);
  const foam = new THREE.Mesh(getSphereGeo(0.11, 6, 5), lowMat(0xfff6df));
  foam.position.set(0.28, 1.18, 0.14);
  g.add(foam);
  const plate = new THREE.Mesh(getCylGeo(0.18, 0.15, 0.03, 7), lowMat(0xd6c6ad));
  plate.position.set(-0.18, 0.94, 0.34);
  g.add(plate);

  return g;
}

// Hordó díszlet (dongázott tölgy + kalapált vaspántok!)
function createBarrelProp(x, z, scale = 1, lying = false) {
  const g = new THREE.Group();
  g.position.set(x, lying ? 0.52 * scale : 0, z);

  const wood = lowMat(0x824f29, { tex: 'barrel' });
  const iron = lowMat(0x3f424a, { tex: 'metal' });

  const body = new THREE.Mesh(getCylGeo(0.46, 0.46, 1.08, 8), wood);
  body.castShadow = true;
  if (!lying) body.position.y = 0.54;
  else body.rotation.z = Math.PI / 2;
  g.add(body);

  const bandGeo = getCylGeo(0.49, 0.49, 0.08, 8);
  for (const offset of [-0.32, 0.32]) {
    const band = new THREE.Mesh(bandGeo, iron);
    if (!lying) {
      band.position.y = 0.54 + offset;
    } else {
      band.rotation.z = Math.PI / 2;
      band.position.x = offset;
    }
    g.add(band);
  }

  g.scale.setScalar(scale);
  return g;
}

// Falifáklya (izzó láng + opcionális haló, extra PointLight nélkül a gyorsaságért)
function createWallTorch(x, y, z, rotY = 0) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = rotY;

  const iron = lowMat(0x303238);
  const bracket = new THREE.Mesh(getBoxGeo(0.12, 0.12, 0.42), iron);
  bracket.position.z = 0.2;
  g.add(bracket);

  const handle = new THREE.Mesh(getCylGeo(0.06, 0.04, 0.55, 6), lowMat(0x5b371d));
  handle.position.set(0, 0.12, 0.38);
  handle.rotation.x = 0.28;
  g.add(handle);

  const flame = new THREE.Mesh(
    getConeGeo(0.15, 0.4, 6),
    new THREE.MeshBasicMaterial({ color: 0xffb732 })
  );
  flame.position.set(0, 0.5, 0.46);
  g.add(flame);

  const glow = new THREE.Mesh(
    getSphereGeo(0.32, 6, 5),
    new THREE.MeshBasicMaterial({ color: 0xff9426, transparent: true, opacity: 0.26, depthWrite: false })
  );
  glow.position.set(0, 0.5, 0.46);
  g.add(glow);

  return { group: g, flame, glow };
}

// Ívelt meleg terméskő kandalló címeres zászlóval és pajzzsal (pont a referencia stílusában!)
function createFireplace(x, z) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);

  const stoneLight = lowMat(0xa88b6c);
  const stoneMid = lowMat(0x886b52);
  const darkBack = lowMat(0x2e1f17);
  const wood = lowMat(0x4b2a14);
  const iron = lowMat(0x3a3d45);

  // Kő alaplap (félkörös hatás)
  const hearth = new THREE.Mesh(getBoxGeo(4.1, 0.26, 1.75), stoneMid);
  hearth.position.set(0, 0.13, 0.28);
  hearth.receiveShadow = true;
  g.add(hearth);

  // Tűztér hátsó meleg izzó fala
  const back = new THREE.Mesh(getBoxGeo(3.2, 2.5, 0.45), darkBack);
  back.position.set(0, 1.35, -0.35);
  g.add(back);

  // Ívelt terméskő oszlopok és boltív kövek
  const pillarGeo = getBoxGeo(0.75, 2.35, 1.25);
  for (const dx of [-1.52, 1.52]) {
    const pillar = new THREE.Mesh(pillarGeo, stoneMid);
    pillar.position.set(dx, 1.25, 0.18);
    pillar.castShadow = true;
    g.add(pillar);
  }
  // Boltív kövek ívben a tűz felett
  const archColors = [0xb68a62, 0x9b7454, 0xc2956b, 0x8f6b4e];
  for (let i = 0; i < 7; i++) {
    const ang = (i / 6) * Math.PI;
    const ax = Math.cos(ang) * 1.18;
    const ay = 1.48 + Math.sin(ang) * 0.72;
    const brick = new THREE.Mesh(getBoxGeo(0.48, 0.36, 1.22), lowMat(archColors[i % archColors.length]));
    brick.position.set(ax, ay, 0.24);
    brick.rotation.z = ang - Math.PI / 2;
    g.add(brick);
  }

  // Vaskos sötét fa kandallópárkány + zöld díszüveg
  const mantle = new THREE.Mesh(getBoxGeo(4.15, 0.28, 1.45), wood);
  mantle.position.set(0, 2.5, 0.24);
  mantle.castShadow = true;
  g.add(mantle);

  const mantleBottle = new THREE.Mesh(getCylGeo(0.09, 0.13, 0.36, 7), lowMat(0x4c8a3f));
  mantleBottle.position.set(1.45, 2.82, 0.42);
  g.add(mantleBottle);

  // Szűkülő kőkémény
  const chimney = new THREE.Mesh(getCylGeo(1.05, 1.5, 2.1, 4), stoneLight);
  chimney.rotation.y = Math.PI / 4;
  chimney.position.set(0, 3.6, -0.05);
  g.add(chimney);

  // Vörös középkori címeres zászló és kerek vaspajzs a kéményen (referencia kulcselem!)
  const banner = new THREE.Mesh(getBoxGeo(0.95, 1.15, 0.08), lowMat(0xa6262a));
  banner.position.set(0, 3.55, 0.85);
  banner.rotation.x = -0.18;
  g.add(banner);
  const bannerTrim = new THREE.Mesh(getBoxGeo(0.75, 0.92, 0.09), lowMat(0xdcb46b));
  bannerTrim.position.set(0, 3.55, 0.86);
  bannerTrim.rotation.x = -0.18;
  g.add(bannerTrim);
  const bannerCore = new THREE.Mesh(getBoxGeo(0.62, 0.78, 0.1), lowMat(0x961f24));
  bannerCore.position.set(0, 3.55, 0.87);
  bannerCore.rotation.x = -0.18;
  g.add(bannerCore);

  const shield = new THREE.Mesh(getCylGeo(0.48, 0.48, 0.12, 10), iron);
  shield.rotation.x = Math.PI / 2 - 0.15;
  shield.position.set(-0.22, 2.98, 0.92);
  g.add(shield);
  const shieldBoss = new THREE.Mesh(getSphereGeo(0.14, 6, 5), lowMat(0xcfa142));
  shieldBoss.position.set(-0.22, 2.98, 0.98);
  g.add(shieldBoss);

  // Fahasábok
  const log1 = new THREE.Mesh(getCylGeo(0.14, 0.14, 1.45, 6), wood);
  log1.rotation.z = Math.PI / 2;
  log1.rotation.y = 0.22;
  log1.position.set(0, 0.42, 0.15);
  g.add(log1);
  const log2 = new THREE.Mesh(getCylGeo(0.13, 0.13, 1.35, 6), wood);
  log2.rotation.z = Math.PI / 2;
  log2.rotation.y = -0.3;
  log2.position.set(0, 0.52, 0.22);
  g.add(log2);

  // Lobogó arany-narancs tűz
  const flames = [];
  const flameSpecs = [
    { x: 0, z: 0.18, r: 0.48, h: 1.25, col: 0xff771c },
    { x: -0.45, z: 0.22, r: 0.3, h: 0.85, col: 0xffa62e },
    { x: 0.42, z: 0.15, r: 0.32, h: 0.9, col: 0xffbe30 },
    { x: 0.04, z: 0.24, r: 0.26, h: 0.72, col: 0xffe875 },
  ];
  for (const fs of flameSpecs) {
    const f = new THREE.Mesh(
      getConeGeo(fs.r, fs.h, 6),
      new THREE.MeshBasicMaterial({ color: fs.col })
    );
    f.position.set(fs.x, 0.42 + fs.h / 2, fs.z);
    g.add(f);
    flames.push({ mesh: f, baseY: f.position.y, baseH: fs.h });
  }

  // Nagy, meleg aranyos kandalló fényfolt a padlón
  const hearthGlow = new THREE.Mesh(
    new THREE.CircleGeometry(3.8, 18),
    new THREE.MeshBasicMaterial({
      color: 0xff9e38,
      transparent: true,
      opacity: 0.2,
      depthWrite: false,
    })
  );
  hearthGlow.rotation.x = -Math.PI / 2;
  hearthGlow.position.set(0, 0.04, 1.55);
  g.add(hearthGlow);

  const light = new THREE.PointLight(0xff9238, 11.0, 26, 1.3);
  light.position.set(0, 1.9, 1.4);
  g.add(light);

  return { group: g, flames, light, hearthGlow, emberOrigin: new THREE.Vector3(x, 0.95, z + 0.2) };
}

// Lebontott / hideg kő kandalló alap (0. szint: lepukkant kocsma — nincs tűz!)
function createColdHearth(x, z) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  const darkStone = lowMat(0x524e4a);
  const rubbleMat = lowMat(0x6c665f);
  const ashMat = lowMat(0x2a2725);

  const base = new THREE.Mesh(getBoxGeo(2.8, 0.28, 1.35), darkStone);
  base.position.set(0, 0.14, 0.15);
  g.add(base);

  // Félig leomlott kő oldalfalak
  const leftPillar = new THREE.Mesh(getBoxGeo(0.58, 1.55, 1.05), darkStone);
  leftPillar.position.set(-1.05, 0.85, 0.05);
  g.add(leftPillar);

  const rightPillar = new THREE.Mesh(getBoxGeo(0.58, 1.25, 1.05), darkStone);
  rightPillar.position.set(1.05, 0.7, 0.05);
  g.add(rightPillar);

  const backWall = new THREE.Mesh(getBoxGeo(2.4, 1.7, 0.35), darkStone);
  backWall.position.set(0, 0.9, -0.35);
  g.add(backWall);

  // Hamu és szétszórt kőtörmelék
  const ash = new THREE.Mesh(getCylGeo(0.75, 0.88, 0.12, 8), ashMat);
  ash.position.set(0, 0.32, 0.15);
  g.add(ash);

  const debris = [
    [-0.55, 0.34, 0.72, 0.22],
    [0.35, 0.32, 0.86, 0.18],
    [0.78, 0.36, 0.65, 0.24],
    [-0.15, 0.36, 0.45, 0.16],
    [0.08, 0.32, 1.02, 0.15],
  ];
  for (const [dx, dy, dz, r] of debris) {
    const rock = new THREE.Mesh(getDodecaGeo(r), rubbleMat);
    rock.position.set(dx, dy, dz);
    rock.rotation.set(dx * 3, dz * 2, 0.4);
    g.add(rock);
  }
  return g;
}

// Törött padlódeszka-gödör földes aljzattal (zárolt építőhelyek fizikai elzárása javításig!)
export function createBrokenFloorPitMesh(x, z) {
  const g = new THREE.Group();
  g.position.set(x, 0.02, z);

  const dirtMat = lowMat(0x2f2116);
  const deepDirt = lowMat(0x1f150d);
  const plankMat = lowMat(0x633c1e);
  const darkPlank = lowMat(0x472913);

  // Sötét földes beszakadás a deszkák alatt
  const hole = new THREE.Mesh(getCylGeo(0.94, 0.88, 0.04, 10), dirtMat);
  hole.position.y = 0.01;
  g.add(hole);

  const pitCore = new THREE.Mesh(getCylGeo(0.62, 0.56, 0.05, 8), deepDirt);
  pitCore.position.y = 0.015;
  g.add(pitCore);

  // Széttört, ferdén felálló szálkás padlódeszkák
  const splinters = [
    [-0.62, 0.14, -0.35, 0.92, 0.07, 0.24, 0.28, 0.35, 0.22],
    [0.58, 0.16, 0.28, 0.88, 0.07, 0.22, -0.32, -0.45, -0.26],
    [-0.22, 0.12, 0.65, 0.78, 0.07, 0.22, 0.24, 1.25, -0.18],
    [0.34, 0.11, -0.62, 0.82, 0.07, 0.2, -0.22, -1.1, 0.25],
    [0.05, 0.06, 0.08, 0.54, 0.06, 0.16, 0.12, 0.8, 0.1],
  ];
  splinters.forEach(([px, py, pz, w, h, d, rx, ry, rz], i) => {
    const m = new THREE.Mesh(getBoxGeo(w, h, d), i % 2 === 0 ? plankMat : darkPlank);
    m.position.set(px, py, pz);
    m.rotation.set(rx, ry, rz);
    g.add(m);
  });

  // Apró kőtörmelék és por
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.5;
    const clod = new THREE.Mesh(getDodecaGeo(0.11), lowMat(0x523c28));
    clod.position.set(Math.cos(a) * 0.48, 0.06, Math.sin(a) * 0.48);
    g.add(clod);
  }
  return g;
}

// Procedurális pókháló a lepukkant kocsma sarkaiba és gerendáira
function createCobwebMesh(x, y, z, rotY = 0, scale = 1.0) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = rotY;
  g.scale.setScalar(scale);

  const webMat = new THREE.MeshBasicMaterial({
    color: 0xe6e2d8,
    transparent: true,
    opacity: 0.38,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  // Áttetsző háromszögletű fátyol + finom sugár-szálak
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.lineTo(1.25, 0);
  shape.quadraticCurveTo(0.65, -0.45, 0, -1.25);
  shape.closePath();
  const webPlane = new THREE.Mesh(new THREE.ShapeGeometry(shape, 5), webMat);
  g.add(webPlane);

  const strandMat = new THREE.MeshBasicMaterial({
    color: 0xf4f1ea,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
  });
  for (let i = 0; i < 4; i++) {
    const ang = -(i / 3) * (Math.PI / 2);
    const strand = new THREE.Mesh(getBoxGeo(1.15, 0.02, 0.02), strandMat);
    strand.position.set(Math.cos(ang) * 0.55, Math.sin(ang) * 0.55, 0.01);
    strand.rotation.z = ang;
    g.add(strand);
  }
  return g;
}

// 0. szintes düledező, deszkából összetákolt Söntéspult (alap Hírnév-védelem)
function createRicketyBarCounter(x, z) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);

  const wornWood = lowMat(0x543822);
  const paleWood = lowMat(0x735234);
  const darkWood = lowMat(0x3a2414);
  const brass = lowMat(0xb88f38);

  // Összetákolt, kissé ferde deszkapult
  const base = new THREE.Mesh(getBoxGeo(4.8, 1.04, 0.9), wornWood);
  base.position.set(0, 0.52, -0.55);
  g.add(base);

  const topPlank1 = new THREE.Mesh(getBoxGeo(2.6, 0.12, 1.08), paleWood);
  topPlank1.position.set(-1.15, 1.09, -0.55);
  topPlank1.rotation.z = 0.03;
  g.add(topPlank1);

  const topPlank2 = new THREE.Mesh(getBoxGeo(2.5, 0.12, 1.05), wornWood);
  topPlank2.position.set(1.22, 1.07, -0.53);
  topPlank2.rotation.z = -0.025;
  g.add(topPlank2);

  // Keresztbe szegelt foltdeszkák az elején
  const patch1 = new THREE.Mesh(getBoxGeo(1.35, 0.18, 0.08), paleWood);
  patch1.position.set(-0.9, 0.6, -1.02);
  patch1.rotation.z = 0.24;
  g.add(patch1);
  const patch2 = new THREE.Mesh(getBoxGeo(1.15, 0.16, 0.08), darkWood);
  patch2.position.set(1.15, 0.46, -1.02);
  patch2.rotation.z = -0.18;
  g.add(patch2);

  // 1 magányos kopott hordó és üres polc hátul
  const oldCask = createBarrelProp(-1.2, 0.55, 0.85);
  oldCask.position.y = 0;
  g.add(oldCask);

  const oldCrate = new THREE.Mesh(getBoxGeo(0.75, 0.68, 0.72), darkWood);
  oldCrate.position.set(1.2, 0.34, 0.52);
  oldCrate.rotation.y = 0.28;
  g.add(oldCrate);

  // Egyetlen kopott Záróra-kolomp pózna
  const bellPost = new THREE.Mesh(getBoxGeo(0.18, 2.55, 0.18), darkWood);
  bellPost.position.set(2.15, 1.28, -0.55);
  g.add(bellPost);
  const bellArm = new THREE.Mesh(getBoxGeo(0.72, 0.14, 0.14), darkWood);
  bellArm.position.set(1.82, 2.48, -0.55);
  g.add(bellArm);
  const bellPivot = new THREE.Group();
  bellPivot.position.set(1.55, 2.42, -0.55);
  const bellMesh = new THREE.Mesh(getConeGeo(0.24, 0.36, 8), brass);
  bellMesh.position.y = -0.22;
  bellPivot.add(bellMesh);
  g.add(bellPivot);

  return { group: g, bellPivot };
}

// Söntéspult (1. szint: erős tölgyfa pult csapokkal • 2. szint: vasalt tölgyfa pult 5 hordós piramissal!)
function createBarCounter(x, z) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);

  const oak = lowMat(0x6c4020, { tex: 'wood' });
  const darkOak = lowMat(0x452713, { tex: 'wood' });
  const counterTop = lowMat(0xa36838, { tex: 'wood' });
  const brass = lowMat(0xe8b544, { tex: 'brass' });
  const silver = lowMat(0xb6bcc6, { tex: 'metal' });
  const iron = lowMat(0x3a3d45, { tex: 'metal' });
  const caskWood = lowMat(0x844f27, { tex: 'barrel' });

  // Elülső pulttest + pultlap
  const front = new THREE.Mesh(getBoxGeo(5.8, 1.18, 1.05), oak);
  front.position.set(0, 0.59, -0.55);
  front.castShadow = true;
  front.receiveShadow = true;
  g.add(front);

  const top = new THREE.Mesh(getBoxGeo(6.15, 0.16, 1.32), counterTop);
  top.position.set(0, 1.24, -0.55);
  g.add(top);

  // 3 kis kerek bárszék a pult előtt
  for (const sx of [-1.45, 0, 1.45]) {
    const seat = new THREE.Mesh(getCylGeo(0.28, 0.26, 0.09, 8), counterTop);
    seat.position.set(sx, 0.58, -1.55);
    g.add(seat);
    const sleg = new THREE.Mesh(getCylGeo(0.09, 0.16, 0.54, 6), darkOak);
    sleg.position.set(sx, 0.27, -1.55);
    g.add(sleg);
  }

  // Oldalsó szárnyak és sarokoszlopok + felső keretgerenda
  const wingGeo = getBoxGeo(0.55, 1.18, 2.25);
  for (const dx of [-2.75, 2.75]) {
    const wing = new THREE.Mesh(wingGeo, oak);
    wing.position.set(dx, 0.59, 0.25);
    g.add(wing);
    const pillar = new THREE.Mesh(getBoxGeo(0.32, 3.15, 0.32), darkOak);
    pillar.position.set(dx, 1.57, -0.55);
    g.add(pillar);
  }
  const canopyBeam = new THREE.Mesh(getBoxGeo(6.1, 0.3, 0.34), darkOak);
  canopyBeam.position.set(0, 3.08, -0.55);
  g.add(canopyBeam);

  // 3 csillogó réz sörcsap ezüst csepegtetőtálcán a pulton + habzó korsók
  const dripTray = new THREE.Mesh(getBoxGeo(1.75, 0.06, 0.42), silver);
  dripTray.position.set(-0.2, 1.34, -0.55);
  g.add(dripTray);
  for (const tx of [-0.75, -0.2, 0.35]) {
    const tower = new THREE.Mesh(getCylGeo(0.065, 0.08, 0.44, 7), brass);
    tower.position.set(tx, 1.56, -0.5);
    g.add(tower);
    const nozzle = new THREE.Mesh(getBoxGeo(0.07, 0.08, 0.24), brass);
    nozzle.position.set(tx, 1.72, -0.62);
    g.add(nozzle);
  }
  for (const [mx, mz] of [[-1.85, -0.55], [1.35, -0.45], [1.72, -0.68]]) {
    const mug = new THREE.Mesh(getCylGeo(0.11, 0.13, 0.26, 7), lowMat(0xd99b26));
    mug.position.set(mx, 1.44, mz);
    g.add(mug);
    const foam = new THREE.Mesh(getSphereGeo(0.11, 6, 5), lowMat(0xfff7e2));
    foam.position.set(mx, 1.58, mz);
    g.add(foam);
  }

  // Hátsó fa fal
  const shelfBack = new THREE.Mesh(getBoxGeo(5.9, 3.1, 0.42), darkOak);
  shelfBack.position.set(0, 1.55, 1.18);
  g.add(shelfBack);

  // 2. SZINTŰ VASALÁS + 5 ÓRIÁS SÖRÖSHORDÓ PIRAMIS + KORSÓSZEKRÉNY
  const tier2Group = new THREE.Group();
  // Vasalt pántok az elülső pulton
  for (const ix of [-2.1, -0.7, 0.7, 2.1]) {
    const strap = new THREE.Mesh(getBoxGeo(0.14, 1.12, 0.06), iron);
    strap.position.set(ix, 0.59, -1.08);
    tier2Group.add(strap);
  }
  const topIronRail = new THREE.Mesh(getBoxGeo(5.9, 0.08, 0.08), iron);
  topIronRail.position.set(0, 0.22, -1.09);
  tier2Group.add(topIronRail);

  const caskGeo = getCylGeo(0.46, 0.46, 0.92, 10);
  const hoopGeo = getCylGeo(0.49, 0.49, 0.08, 10);
  const caskRack = new THREE.Mesh(getBoxGeo(3.4, 0.22, 0.8), darkOak);
  caskRack.position.set(-0.85, 0.85, 0.72);
  tier2Group.add(caskRack);

  const pyramidPositions = [
    [-1.85, 1.38],
    [-0.85, 1.38],
    [0.15, 1.38],
    [-1.35, 2.22],
    [-0.35, 2.22],
  ];
  for (const [cx, cy] of pyramidPositions) {
    const c = new THREE.Mesh(caskGeo, caskWood);
    c.rotation.x = Math.PI / 2;
    c.position.set(cx, cy, 0.74);
    tier2Group.add(c);
    const h = new THREE.Mesh(hoopGeo, iron);
    h.rotation.x = Math.PI / 2;
    h.position.set(cx, cy, 0.44);
    tier2Group.add(h);
    const sp = new THREE.Mesh(getCylGeo(0.04, 0.04, 0.2, 6), brass);
    sp.rotation.x = Math.PI / 2;
    sp.position.set(cx, cy - 0.16, 0.24);
    tier2Group.add(sp);
  }

  const cabinet = new THREE.Mesh(getBoxGeo(1.55, 2.4, 0.56), oak);
  cabinet.position.set(1.85, 1.2, 0.76);
  tier2Group.add(cabinet);
  const mugInst = new THREE.InstancedMesh(getCylGeo(0.085, 0.1, 0.26, 6), silver, 12);
  const dummy = new THREE.Object3D();
  let idx = 0;
  for (let row = 0; row < 3; row++) {
    for (let c = 0; c < 4; c++) {
      dummy.position.set(1.38 + c * 0.31, 1.32 + row * 0.42, 0.45);
      dummy.updateMatrix();
      mugInst.setMatrixAt(idx++, dummy.matrix);
    }
  }
  mugInst.instanceMatrix.needsUpdate = true;
  tier2Group.add(mugInst);
  g.add(tier2Group);

  // Záróra-kolomp (a pultgerendán függ)
  const bellPivot = new THREE.Group();
  bellPivot.position.set(1.65, 2.94, -0.55);
  const bellMesh = new THREE.Mesh(getConeGeo(0.28, 0.42, 8), brass);
  bellMesh.position.y = -0.25;
  bellPivot.add(bellMesh);
  g.add(bellPivot);

  // Meleg borostyán bárpult fény
  const barLight = new THREE.PointLight(0xffb554, 6.2, 18, 1.4);
  barLight.position.set(0, 2.8, -0.5);
  g.add(barLight);

  return { group: g, bellPivot, tier2Group, barLight };
}

// Kőboltíves, vasrácsos + láncolt lakatos átjáró a Pincehelyiséghez és a VIP Különteremhez (2. referencia kép!)
function createRoomDoor(x, z, isVip = false) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);

  const stoneMat = lowMat(0x8e867c);
  const ironMat = lowMat(0x373a42);
  const chainMat = lowMat(0x69707d);
  const lockMat = lowMat(0xc5cdd6);

  // Kőboltív oszlopok és ív kövek
  for (const dz of [-1.25, 1.25]) {
    const post = new THREE.Mesh(getBoxGeo(0.68, 2.5, 0.34), stoneMat);
    post.position.set(0, 1.25, dz);
    g.add(post);
  }
  for (let i = 0; i < 7; i++) {
    const ang = (i / 6) * Math.PI;
    const az = Math.cos(ang) * 1.15;
    const ay = 2.25 + Math.sin(ang) * 0.78;
    const block = new THREE.Mesh(getBoxGeo(0.72, 0.34, 0.42), stoneMat);
    block.position.set(0, ay, az);
    block.rotation.x = ang - Math.PI / 2;
    g.add(block);
  }

  // Két vasrácsos kapuszárny (nyitáskor kifordulnak!)
  const makeIronLeaf = (sign) => {
    const pivot = new THREE.Group();
    pivot.position.set(0, 0, sign * 1.06);
    const frameH = new THREE.Mesh(getBoxGeo(0.12, 2.35, 0.1), ironMat);
    frameH.position.set(0, 1.18, -sign * 0.05);
    pivot.add(frameH);
    for (const ry of [0.35, 1.25, 2.15]) {
      const cross = new THREE.Mesh(getBoxGeo(0.1, 0.1, 1.02), ironMat);
      cross.position.set(0, ry, -sign * 0.51);
      pivot.add(cross);
    }
    for (let b = 0; b < 4; b++) {
      const bar = new THREE.Mesh(getCylGeo(0.04, 0.04, 2.32, 6), ironMat);
      bar.position.set(0, 1.18, -sign * (0.2 + b * 0.25));
      pivot.add(bar);
    }
    return pivot;
  };

  const leftPivot = makeIronLeaf(-1);
  const rightPivot = makeIronLeaf(1);
  g.add(leftPivot, rightPivot);

  // Bedőlt / bedeszkázott deszkák + láncok + lakat a lezárt kapun (feloldáskor eltűnik!)
  const ropeGroup = new THREE.Group();
  const faceX = isVip ? -0.22 : 0.22;
  const boardMat = lowMat(0x6b4322);
  for (const [by, rotX] of [
    [0.85, 0.22],
    [1.65, -0.24],
  ]) {
    const plank = new THREE.Mesh(getBoxGeo(0.11, 0.24, 2.25), boardMat);
    plank.position.set(faceX * 1.15, by, 0);
    plank.rotation.x = rotX;
    ropeGroup.add(plank);
  }
  for (let i = 0; i < 9; i++) {
    const t = i / 8;
    const cz = -0.95 + t * 1.9;
    const sag = Math.sin(t * Math.PI) * 0.38;
    const link = new THREE.Mesh(getTorusGeo(0.09, 0.03, 5, 7), chainMat);
    link.position.set(faceX, 1.48 - sag, cz);
    link.rotation.y = i % 2 === 0 ? 0 : Math.PI / 2;
    ropeGroup.add(link);
  }
  const lockBody = new THREE.Mesh(getBoxGeo(0.18, 0.38, 0.32), lockMat);
  lockBody.position.set(faceX, 1.02, 0);
  ropeGroup.add(lockBody);
  const lockLoop = new THREE.Mesh(getTorusGeo(0.12, 0.035, 5, 8), chainMat);
  lockLoop.rotation.y = Math.PI / 2;
  lockLoop.position.set(faceX, 1.26, 0);
  ropeGroup.add(lockLoop);
  g.add(ropeGroup);

  return { group: g, leftPivot, rightPivot, ropeGroup, isVip };
}

// Bővíthető szoba (Tavern Master stílusú) arany szaggatott alaprajz-keret
function createRoomBlueprintBorder(cx, cz, width, depth, colorHex = 0xffcf5c) {
  const hw = width / 2;
  const hd = depth / 2;
  const pts = [
    new THREE.Vector3(cx - hw, 0.19, cz - hd),
    new THREE.Vector3(cx + hw, 0.19, cz - hd),
    new THREE.Vector3(cx + hw, 0.19, cz + hd),
    new THREE.Vector3(cx - hw, 0.19, cz + hd),
    new THREE.Vector3(cx - hw, 0.19, cz - hd),
  ];
  const geo = new THREE.BufferGeometry().setFromPoints(pts);
  const mat = new THREE.LineDashedMaterial({
    color: colorHex,
    dashSize: 0.65,
    gapSize: 0.4,
    transparent: true,
    opacity: 0.85,
  });
  const line = new THREE.Line(geo, mat);
  line.computeLineDistances();
  return line;
}

// Finom léptékű, alkonyati-olívazöld fű textúra (színben és hangulatban harmonizál a meleg kocsmával!)
function createFineGrassTileTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#404f30';
  ctx.fillRect(0, 0, 256, 256);

  let s = 1337;
  const rand = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };

  for (let i = 0; i < 70; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const r = 8 + rand() * 18;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(84, 102, 54, 0.22)' : 'rgba(34, 46, 22, 0.24)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.lineWidth = 1.1;
  for (let i = 0; i < 240; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(104, 124, 66, 0.3)' : 'rgba(28, 40, 18, 0.32)';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (rand() - 0.5) * 3.2, y - 2.5 - rand() * 3.2);
    ctx.stroke();
  }

  for (let i = 0; i < 12; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(235, 224, 185, 0.42)' : 'rgba(218, 186, 86, 0.45)';
    ctx.beginPath();
    ctx.arc(rand() * 256, rand() * 256, 1.0, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

// Lágy szélű alfa-maszk, hogy a festett földutas mezőkép láthatatlanul beleolvadjon a környező fűbe
function createEdgeFeatherAlphaMap() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, 256, 256);

  const grad = ctx.createRadialGradient(128, 128, 56, 128, 128, 125);
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.62, '#ffffff');
  grad.addColorStop(1, '#000000');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  return new THREE.CanvasTexture(canvas);
}

// --- ULTRA-OPTIMALIZÁLT, RÉSZLETGAZDAG KÜLTÉRI LOW-POLY 3D TÁJ (patak és híd nélkül, gazdag részletekkel!) ---

function getLandscapeHeight(x, z) {
  const flatDistX = Math.max(0, Math.abs(x) - 24.5);
  const flatDistZ = z < -11.5 ? -11.5 - z : z > 11.2 ? z - 11.2 : 0;
  const outsideYard = Math.hypot(flatDistX, flatDistZ);

  let h = -0.34;
  if (outsideYard > 0.1) {
    const hillBlend = Math.min(1, outsideYard / 14);
    const smooth = hillBlend * hillBlend * (3 - 2 * hillBlend);
    const wave =
      Math.sin(x * 0.065 + 0.4) * Math.cos(z * 0.075 - 0.3) * 2.4 +
      Math.sin(x * 0.13 - z * 0.09) * 1.15 +
      1.35;
    h += smooth * Math.max(0, wave);
  }
  return h;
}

// Kanyargó réti földút középpontja adott z koordinátán (z <= -9.1)
function getRoadCenterX(z) {
  if (z >= -11.0) return -8.0;
  const t = (-11.0 - z) / 28.0;
  return -8.0 - Math.sin(t * 2.1) * 7.2 - t * 5.8;
}

function buildOutdoorSurroundings(scene) {
  const g = new THREE.Group();

  // 1. TERMÉSZETES RÉT ÉS DOMBOK: optimalizált low-poly domborzat (receiveShadow nélkül -> 2x gyorsabb GPU!)
  const terrainW = 156;
  const terrainD = 128;
  const terrainGeo = new THREE.PlaneGeometry(terrainW, terrainD, 28, 22);
  terrainGeo.rotateX(-Math.PI / 2);

  const posAttr = terrainGeo.attributes.position;
  const colors = new Float32Array(posAttr.count * 3);
  const cGrass1 = new THREE.Color(0x78ab46);
  const cGrass2 = new THREE.Color(0x90be56);
  const cGrassDark = new THREE.Color(0x5e8e38);
  const cSunlit = new THREE.Color(0x9ec961);
  const cScratch = new THREE.Color();

  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const z = posAttr.getZ(i);
    const y = getLandscapeHeight(x, z);
    posAttr.setY(i, y);

    const n = Math.sin(x * 0.14 + z * 0.11) * 0.5 + 0.5;
    const n2 = Math.cos(x * 0.24 - z * 0.19) * 0.5 + 0.5;
    if (y > 2.2) cScratch.copy(cGrass2).lerp(cSunlit, n2 * 0.55);
    else if (y > 0.8) cScratch.copy(cGrass1).lerp(cGrass2, n);
    else cScratch.copy(cGrassDark).lerp(cGrass1, n * 0.75 + n2 * 0.25);

    colors[i * 3] = cScratch.r;
    colors[i * 3 + 1] = cScratch.g;
    colors[i * 3 + 2] = cScratch.b;
  }
  terrainGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  terrainGeo.computeVertexNormals();

  const terrain = new THREE.Mesh(
    terrainGeo,
    new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })
  );
  g.add(terrain);

  // 2. ÉRKEZŐK ÚTJA: kétszínű rétegezett kanyargó földút (sötétebb szegély + világos homokos közép, 2 draw call!)
  const roadOuterMat = new THREE.MeshLambertMaterial({ color: 0x9b7c52, flatShading: true });
  const roadInnerMat = new THREE.MeshLambertMaterial({ color: 0xcab082, flatShading: true });
  const buildRoadRibbon = (extraWidth, yOffset, mat) => {
    const segs = 30;
    const pos = [];
    const idx = [];
    for (let i = 0; i <= segs; i++) {
      const z = -9.2 - (i / segs) * 38;
      const rx = getRoadCenterX(z);
      const halfW = (z > -13.5 ? 2.15 : 1.72) + extraWidth;
      const ry = Math.max(-0.31, getLandscapeHeight(rx, z)) + yOffset;
      pos.push(rx - halfW, ry, z);
      pos.push(rx + halfW, ry, z);
      if (i < segs) {
        const a = i * 2;
        idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    return new THREE.Mesh(geo, mat);
  };
  g.add(buildRoadRibbon(0.32, 0.045, roadOuterMat));
  g.add(buildRoadRibbon(0.0, 0.07, roadInnerMat));

  // Út menti apró lapos kövek / kavicsok (1 InstancedMesh)
  const dummy = new THREE.Object3D();
  const pebbleInst = new THREE.InstancedMesh(getDodecaGeo(0.24), lowMat(0xa0988c), 24);
  for (let i = 0; i < 24; i++) {
    const z = -10.8 - i * 1.35;
    const side = i % 2 === 0 ? 1 : -1;
    const px = getRoadCenterX(z) + side * (1.55 + (i % 3) * 0.28);
    const py = getLandscapeHeight(px, z);
    dummy.position.set(px, py + 0.06, z);
    dummy.rotation.set(i * 0.4, i * 1.1, 0);
    dummy.scale.set(1.1 + (i % 3) * 0.25, 0.42, 0.95);
    dummy.updateMatrix();
    pebbleInst.setMatrixAt(i, dummy.matrix);
  }
  pebbleInst.instanceMatrix.needsUpdate = true;
  g.add(pebbleInst);

  // 2B. KANYARGÓ RÉTI PATAK ÉS FAHÍD A FÖLDÚT FELETT (dekoratív kültéri táj)
  const creekSegs = 28;
  const cPos = [];
  const cIdx = [];
  for (let i = 0; i <= creekSegs; i++) {
    const cx = -42 + (i / creekSegs) * 84;
    const cz = -17.8 + Math.sin(cx * 0.095 + 0.6) * 2.4;
    const cy = Math.max(-0.28, getLandscapeHeight(cx, cz)) + 0.055;
    const halfW = 1.45;
    cPos.push(cx, cy, cz - halfW);
    cPos.push(cx, cy, cz + halfW);
    if (i < creekSegs) {
      const a = i * 2;
      cIdx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  }
  const creekGeo = new THREE.BufferGeometry();
  creekGeo.setAttribute('position', new THREE.Float32BufferAttribute(cPos, 3));
  creekGeo.setIndex(cIdx);
  creekGeo.computeVertexNormals();
  const creekMat = new THREE.MeshLambertMaterial({
    color: 0x4ca3d8,
    emissive: 0x164266,
    emissiveIntensity: 0.3,
    flatShading: true,
  });
  const creekMesh = new THREE.Mesh(creekGeo, creekMat);
  g.add(creekMesh);

  // Fahíd ott, ahol a földút keresztezi a patakot
  const bridgeZ = -17.8 + Math.sin(getRoadCenterX(-17.8) * 0.095 + 0.6) * 2.4;
  const bridgeX = getRoadCenterX(bridgeZ);
  const bridgeY = Math.max(-0.22, getLandscapeHeight(bridgeX, bridgeZ)) + 0.28;
  const bridgeGroup = new THREE.Group();
  bridgeGroup.position.set(bridgeX, bridgeY, bridgeZ);
  bridgeGroup.rotation.y = 0.26;
  const brWood = lowMat(0x7d4f28);
  const brDark = lowMat(0x4b2c14);
  for (let p = -4; p <= 4; p++) {
    const archY = Math.cos((p / 4) * (Math.PI / 2)) * 0.24;
    const plank = new THREE.Mesh(getBoxGeo(3.6, 0.14, 0.44), p % 2 === 0 ? brWood : lowMat(0x8e5d32));
    plank.position.set(0, archY, p * 0.48);
    bridgeGroup.add(plank);
  }
  for (const sx of [-1.72, 1.72]) {
    for (const pz of [-1.75, 0, 1.75]) {
      const post = new THREE.Mesh(getBoxGeo(0.16, 1.05, 0.16), brDark);
      post.position.set(sx, 0.55 + (pz === 0 ? 0.2 : 0), pz);
      bridgeGroup.add(post);
    }
    const rail = new THREE.Mesh(getBoxGeo(0.12, 0.12, 3.8), brWood);
    rail.position.set(sx, 1.05, 0);
    bridgeGroup.add(rail);
  }
  g.add(bridgeGroup);

  // Kőbejárati lépcső + kis szegélykövek a BEJÁRAT előtt (-8.0, -9.8)
  const stepMat = lowMat(0x9a9389);
  for (let s = 0; s < 3; s++) {
    const step = new THREE.Mesh(getBoxGeo(3.3 + s * 0.26, 0.16, 0.46), stepMat);
    step.position.set(-8.0, -0.06 - s * 0.13, -9.55 - s * 0.36);
    g.add(step);
  }

  // 3. RÉSZLETES KŐKÚT vödörrel, kötéllel, hajtókarral és cseréptetővel
  const woodBridge = lowMat(0x82552d);
  const woodDark = lowMat(0x523117);
  const iron = lowMat(0x3a3d45);
  const wellGroup = new THREE.Group();
  wellGroup.position.set(13.2, -0.34, -11.6);
  const wellBase = new THREE.Mesh(getCylGeo(0.95, 1.04, 0.92, 10), lowMat(0x8e8982));
  wellBase.position.y = 0.46;
  wellGroup.add(wellBase);
  const wellRim = new THREE.Mesh(getTorusGeo(0.92, 0.1, 6, 12), lowMat(0xa39d94));
  wellRim.rotation.x = Math.PI / 2;
  wellRim.position.y = 0.94;
  wellGroup.add(wellRim);
  const wellWater = new THREE.Mesh(getCylGeo(0.76, 0.76, 0.08, 8), lowMat(0x4b94ba));
  wellWater.position.y = 0.72;
  wellGroup.add(wellWater);
  for (const wx of [-0.78, 0.78]) {
    const wp = new THREE.Mesh(getBoxGeo(0.16, 1.9, 0.16), woodDark);
    wp.position.set(wx, 1.38, 0);
    wellGroup.add(wp);
  }
  // Tengely + hajtókar + függő favödör
  const axle = new THREE.Mesh(getCylGeo(0.06, 0.06, 1.95, 6), woodBridge);
  axle.rotation.z = Math.PI / 2;
  axle.position.set(0.08, 1.85, 0);
  wellGroup.add(axle);
  const crank = new THREE.Mesh(getBoxGeo(0.08, 0.38, 0.08), iron);
  crank.position.set(1.06, 1.72, 0);
  wellGroup.add(crank);
  const rope = new THREE.Mesh(getCylGeo(0.025, 0.025, 0.65, 5), lowMat(0xc9b082));
  rope.position.set(0, 1.52, 0);
  wellGroup.add(rope);
  const bucket = new THREE.Mesh(getCylGeo(0.22, 0.17, 0.3, 8), woodBridge);
  bucket.position.set(0, 1.15, 0);
  wellGroup.add(bucket);
  const wellRoof1 = new THREE.Mesh(getBoxGeo(2.3, 0.14, 1.4), lowMat(0x7c4a26));
  wellRoof1.position.set(0, 2.48, -0.44);
  wellRoof1.rotation.x = -0.58;
  wellGroup.add(wellRoof1);
  const wellRoof2 = new THREE.Mesh(getBoxGeo(2.3, 0.14, 1.4), lowMat(0x7c4a26));
  wellRoof2.position.set(0, 2.48, 0.44);
  wellRoof2.rotation.x = 0.58;
  wellGroup.add(wellRoof2);
  const ridge = new THREE.Mesh(getBoxGeo(2.38, 0.14, 0.16), woodDark);
  ridge.position.set(0, 2.86, 0);
  wellGroup.add(ridge);
  g.add(wellGroup);

  // 4. UDVARI FATÁROLÓ, LÓKÖTÖZŐ, LÁDÁK, HORDÓK ÉS ÚTJELZŐ TÁBLA
  // Tűzifa rakás kis védőtetővel (0, -10.3)
  const logGeo = getCylGeo(0.11, 0.11, 1.25, 6);
  const logMat = lowMat(0x6e4322);
  for (let row = 0; row < 3; row++) {
    for (let c = 0; c < 5 - row; c++) {
      const log = new THREE.Mesh(logGeo, logMat);
      log.rotation.z = Math.PI / 2;
      log.position.set(-1.9 + c * 0.24 + row * 0.12, -0.22 + row * 0.19, -10.25);
      g.add(log);
    }
  }
  // Lókötöző korlát + udvari faláda és ellátmány hordók
  for (const hx of [4.2, 6.2]) {
    const hp = new THREE.Mesh(getBoxGeo(0.16, 1.05, 0.16), woodDark);
    hp.position.set(hx, 0.18, -10.2);
    g.add(hp);
  }
  const hitchBar = new THREE.Mesh(getCylGeo(0.065, 0.065, 2.35, 6), woodBridge);
  hitchBar.rotation.z = Math.PI / 2;
  hitchBar.position.set(5.2, 0.62, -10.2);
  g.add(hitchBar);

  const crate = new THREE.Mesh(getBoxGeo(0.88, 0.78, 0.88), woodBridge);
  crate.position.set(9.2, 0.05, -10.25);
  crate.rotation.y = 0.25;
  g.add(crate);
  const yardBarrel1 = createBarrelProp(8.1, -10.35, 0.88);
  yardBarrel1.position.y = -0.34;
  g.add(yardBarrel1);
  const yardBarrel2 = createBarrelProp(7.2, -10.15, 0.78);
  yardBarrel2.position.y = -0.34;
  g.add(yardBarrel2);

  // Kocsmai fa útjelző tábla a földút kanyarulatánál
  const spX = getRoadCenterX(-15.5) + 2.5;
  const spY = getLandscapeHeight(spX, -15.5);
  const signPost = new THREE.Mesh(getBoxGeo(0.16, 2.1, 0.16), woodDark);
  signPost.position.set(spX, spY + 1.0, -15.5);
  g.add(signPost);
  const signArrow = new THREE.Mesh(getBoxGeo(1.15, 0.34, 0.1), woodBridge);
  signArrow.position.set(spX - 0.35, spY + 1.72, -15.5);
  signArrow.rotation.y = 0.22;
  g.add(signArrow);

  // 5. FA KARÁM KERÍTÉS (2 InstancedMesh: oszlopok + lécek)
  const fenceRuns = [
    [-4.2, -11.4, 8.8, 0],
    [7.2, -11.4, 9.6, 0],
    [-16.8, -11.4, 9.5, 0],
    [-27.5, -13.5, 11.0, 0.24],
    [20.5, -12.6, 9.5, -0.22],
    [-16.0, 12.2, 13.0, 0],
    [16.0, 12.2, 13.0, 0],
  ];
  const fPosts = [];
  const fRails = [];
  for (const [fx, fz, flen, frot] of fenceRuns) {
    const cnt = Math.max(2, Math.round(flen / 2.3) + 1);
    for (let i = 0; i < cnt; i++) {
      const t = i / (cnt - 1) - 0.5;
      const px = fx + Math.cos(frot) * t * flen;
      const pz = fz - Math.sin(frot) * t * flen;
      fPosts.push([px, getLandscapeHeight(px, pz), pz]);
    }
    fRails.push([fx, getLandscapeHeight(fx, fz), fz, flen, frot]);
  }

  const postInst = new THREE.InstancedMesh(getBoxGeo(0.17, 1.08, 0.17), woodDark, fPosts.length);
  fPosts.forEach(([px, py, pz], i) => {
    dummy.position.set(px, py + 0.5, pz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    postInst.setMatrixAt(i, dummy.matrix);
  });
  postInst.instanceMatrix.needsUpdate = true;
  g.add(postInst);

  const railInst = new THREE.InstancedMesh(getBoxGeo(1, 0.11, 0.09), woodBridge, fRails.length * 2);
  let rIdx = 0;
  for (const [fx, fy, fz, flen, frot] of fRails) {
    for (const ry of [0.36, 0.74]) {
      dummy.position.set(fx, fy + ry, fz);
      dummy.rotation.set(0, frot, 0);
      dummy.scale.set(flen, 1, 1);
      dummy.updateMatrix();
      railInst.setMatrixAt(rIdx++, dummy.matrix);
    }
  }
  railInst.instanceMatrix.needsUpdate = true;
  g.add(railInst);

  // 6. RÉSZLETESEBB FENYVES (3 emeletes lombkoronák!) ÉS TÖBBLOMBÚ LOMBOS FÁK (7 InstancedMesh összesen!)
  const pineCoords = [
    [-33, -24, 1.4], [-26, -26, 1.25], [-19, -29, 1.35], [-4, -27, 1.3],
    [6, -25, 1.45], [14, -26, 1.25], [22, -23, 1.5], [29, -20, 1.35],
    [35, -14, 1.4], [32, -5, 1.3], [34, 4, 1.25], [-34, -14, 1.35],
    [-32, -4, 1.3], [-35, 6, 1.25], [26, 15, 1.15], [-27, 15, 1.15],
    [-42, -19, 1.55], [41, -19, 1.5], [19, -32, 1.45], [-30, -33, 1.5],
    [-10, -32, 1.35], [1, -30, 1.4],
  ];
  const pineC1Mat = new THREE.MeshLambertMaterial({ color: 0x346630, flatShading: true });
  const pineC2Mat = new THREE.MeshLambertMaterial({ color: 0x437a39, flatShading: true });
  const pineC3Mat = new THREE.MeshLambertMaterial({ color: 0x559144, flatShading: true });
  const pineTrunk = new THREE.InstancedMesh(getCylGeo(0.24, 0.36, 1.8, 6), woodDark, pineCoords.length);
  const pineC1 = new THREE.InstancedMesh(getConeGeo(1.6, 2.5, 7), pineC1Mat, pineCoords.length);
  const pineC2 = new THREE.InstancedMesh(getConeGeo(1.25, 2.3, 7), pineC2Mat, pineCoords.length);
  const pineC3 = new THREE.InstancedMesh(getConeGeo(0.85, 2.0, 7), pineC3Mat, pineCoords.length);
  pineCoords.forEach(([tx, tz, sc], i) => {
    const ty = getLandscapeHeight(tx, tz);
    dummy.rotation.set(0, i * 1.3, 0);
    dummy.scale.setScalar(sc);
    dummy.position.set(tx, ty + 0.85 * sc, tz);
    dummy.updateMatrix();
    pineTrunk.setMatrixAt(i, dummy.matrix);

    dummy.position.set(tx, ty + 2.15 * sc, tz);
    dummy.updateMatrix();
    pineC1.setMatrixAt(i, dummy.matrix);

    dummy.position.set(tx, ty + 3.45 * sc, tz);
    dummy.updateMatrix();
    pineC2.setMatrixAt(i, dummy.matrix);

    dummy.position.set(tx, ty + 4.6 * sc, tz);
    dummy.updateMatrix();
    pineC3.setMatrixAt(i, dummy.matrix);
  });
  pineTrunk.instanceMatrix.needsUpdate = true;
  pineC1.instanceMatrix.needsUpdate = true;
  pineC2.instanceMatrix.needsUpdate = true;
  pineC3.instanceMatrix.needsUpdate = true;
  g.add(pineTrunk, pineC1, pineC2, pineC3);

  // Kéttömegű, természethűbb low-poly lombos fák (fő korona + oldalsó lompárna)
  const oakCoords = [
    [-29, -19, 1.25], [-21, -24, 1.15], [2, -23, 1.2], [11, -22, 1.3],
    [25, -16, 1.35], [30, -10, 1.2], [29, 8, 1.15], [-29, 2, 1.2],
    [-31, -9, 1.15], [-14, -31, 1.35], [17, -29, 1.3], [36, -3, 1.35],
    [-38, -2, 1.3], [9, -18, 1.05], [-23, -15, 1.1],
  ];
  const oakC1Mat = new THREE.MeshLambertMaterial({ color: 0x6ea33d, flatShading: true });
  const oakC2Mat = new THREE.MeshLambertMaterial({ color: 0x84b848, flatShading: true });
  const oakTrunk = new THREE.InstancedMesh(getCylGeo(0.24, 0.38, 2.25, 6), lowMat(0x694222), oakCoords.length);
  const oakCrown1 = new THREE.InstancedMesh(getDodecaGeo(1.48), oakC1Mat, oakCoords.length);
  const oakCrown2 = new THREE.InstancedMesh(getDodecaGeo(1.08), oakC2Mat, oakCoords.length);
  oakCoords.forEach(([tx, tz, sc], i) => {
    const ty = getLandscapeHeight(tx, tz);
    const a = i * 1.4;
    dummy.rotation.set(0, a, 0);
    dummy.scale.setScalar(sc);
    dummy.position.set(tx, ty + 1.05 * sc, tz);
    dummy.updateMatrix();
    oakTrunk.setMatrixAt(i, dummy.matrix);

    dummy.position.set(tx, ty + 2.8 * sc, tz);
    dummy.scale.set(sc * 1.1, sc * 0.92, sc * 1.05);
    dummy.updateMatrix();
    oakCrown1.setMatrixAt(i, dummy.matrix);

    dummy.position.set(tx + Math.cos(a) * 0.72 * sc, ty + 3.25 * sc, tz + Math.sin(a) * 0.65 * sc);
    dummy.scale.setScalar(sc * 0.95);
    dummy.updateMatrix();
    oakCrown2.setMatrixAt(i, dummy.matrix);
  });
  oakTrunk.instanceMatrix.needsUpdate = true;
  oakCrown1.instanceMatrix.needsUpdate = true;
  oakCrown2.instanceMatrix.needsUpdate = true;
  g.add(oakTrunk, oakCrown1, oakCrown2);

  // 7. KÖTÖZÖTT SZÉNAKAZLAK, BOKROK, SZIKLÁK ÉS SZÁRAS MEZEI VIRÁGOK (6 InstancedMesh!)
  const hayCoords = [
    [-25.5, -10.5, 1.0], [-27.2, -9.4, 0.82], [24.8, -10.8, 1.05], [26.6, -12.0, 0.85],
    [-24.2, 14.2, 0.95], [21.5, 14.5, 0.9], [-18.5, -18.5, 0.95],
  ];
  const hayInst = new THREE.InstancedMesh(getConeGeo(1.05, 1.75, 8), lowMat(0xe0b956), hayCoords.length);
  const hayBandInst = new THREE.InstancedMesh(getTorusGeo(0.68, 0.07, 5, 10), lowMat(0x8c5e28), hayCoords.length);
  hayCoords.forEach(([hx, hz, sc], i) => {
    const hy = getLandscapeHeight(hx, hz);
    dummy.position.set(hx, hy + 0.82 * sc, hz);
    dummy.rotation.set(0, i * 0.9, 0);
    dummy.scale.setScalar(sc);
    dummy.updateMatrix();
    hayInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(hx, hy + 0.65 * sc, hz);
    dummy.rotation.set(Math.PI / 2, 0, 0);
    dummy.updateMatrix();
    hayBandInst.setMatrixAt(i, dummy.matrix);
  });
  hayInst.instanceMatrix.needsUpdate = true;
  hayBandInst.instanceMatrix.needsUpdate = true;
  g.add(hayInst, hayBandInst);

  // Zöld bokorcsomók kerítések és sziklák mellé
  const bushCoords = [
    [-12.6, -11.5, 0.9], [-3.0, -11.8, 0.8], [11.0, -11.8, 0.95], [18.5, -12.2, 0.85],
    [-24.0, -11.8, 1.05], [25.0, -6.5, 0.95], [-25.5, -5.0, 0.9], [-24.5, 7.5, 1.0],
    [24.8, 7.8, 0.95], [-10.5, 12.6, 0.85], [9.5, 12.6, 0.9], [1.5, -15.2, 1.0],
    [-18.0, -15.5, 0.95], [14.5, -16.2, 1.05],
  ];
  const bushMat = new THREE.MeshLambertMaterial({ color: 0x4b8736, flatShading: true });
  const bushInst = new THREE.InstancedMesh(getDodecaGeo(0.75), bushMat, bushCoords.length);
  bushCoords.forEach(([bx, bz, sc], i) => {
    const by = getLandscapeHeight(bx, bz);
    dummy.position.set(bx, by + 0.36 * sc, bz);
    dummy.rotation.set(0, i * 1.1, 0);
    dummy.scale.set(sc * 1.25, sc * 0.82, sc);
    dummy.updateMatrix();
    bushInst.setMatrixAt(i, dummy.matrix);
  });
  bushInst.instanceMatrix.needsUpdate = true;
  g.add(bushInst);

  // Részletesebb szikla-csoportok (nagy + kis kísérőkő)
  const rockCoords = [
    [-16.5, -14.8, 0.95], [-17.8, -15.3, 0.58], [3.8, -14.6, 0.92], [4.9, -15.1, 0.55],
    [16.8, -15.5, 1.1], [18.2, -15.0, 0.62], [-24.0, -16.5, 1.05], [-25.5, 3.5, 0.85],
    [25.5, 2.2, 0.95], [-12.5, 13.6, 0.85], [10.5, 13.8, 0.95], [-1.5, -19.2, 0.9],
  ];
  const rockMat = new THREE.MeshLambertMaterial({ color: 0x888b90, flatShading: true });
  const rockInst = new THREE.InstancedMesh(getDodecaGeo(0.75), rockMat, rockCoords.length);
  rockCoords.forEach(([rx, rz, sc], i) => {
    const ry = getLandscapeHeight(rx, rz);
    dummy.position.set(rx, ry + 0.28 * sc, rz);
    dummy.rotation.set(i * 0.5, i * 1.2, 0);
    dummy.scale.set(sc * 1.25, sc * 0.72, sc);
    dummy.updateMatrix();
    rockInst.setMatrixAt(i, dummy.matrix);
  });
  rockInst.instanceMatrix.needsUpdate = true;
  g.add(rockInst);

  // Száras, színes mezei virágok (zöld szár + színes virágfej = 2 InstancedMesh!)
  const flowerCount = 85;
  const stemInst = new THREE.InstancedMesh(getCylGeo(0.025, 0.03, 0.26, 4), lowMat(0x457a2f), flowerCount);
  const flowerInst = new THREE.InstancedMesh(getDodecaGeo(0.13), lowMat(0xffffff), flowerCount);
  const fCols = [0xfff8d6, 0xffd24c, 0xf26b6b, 0x8cc8ff, 0xe890d4];
  const cTmp = new THREE.Color();
  let fPlaced = 0;
  for (let i = 0; i < 240 && fPlaced < flowerCount; i++) {
    const fx = Math.sin(i * 19.3 + 0.5) * 35;
    const fz = Math.cos(i * 13.7 - 0.3) * 25;
    if (Math.abs(fx) < 23.5 && Math.abs(fz) < 10.5) continue;
    if (fz < -9.5 && Math.abs(fx - getRoadCenterX(fz)) < 2.6) continue;
    const fy = getLandscapeHeight(fx, fz);
    const sc = 0.82 + (i % 4) * 0.16;
    dummy.position.set(fx, fy + 0.12 * sc, fz);
    dummy.rotation.set(0, i, 0);
    dummy.scale.setScalar(sc);
    dummy.updateMatrix();
    stemInst.setMatrixAt(fPlaced, dummy.matrix);

    dummy.position.set(fx, fy + 0.28 * sc, fz);
    dummy.updateMatrix();
    flowerInst.setMatrixAt(fPlaced, dummy.matrix);
    cTmp.setHex(fCols[fPlaced % fCols.length]);
    flowerInst.setColorAt(fPlaced, cTmp);
    fPlaced++;
  }
  stemInst.count = fPlaced;
  flowerInst.count = fPlaced;
  stemInst.instanceMatrix.needsUpdate = true;
  flowerInst.instanceMatrix.needsUpdate = true;
  if (flowerInst.instanceColor) flowerInst.instanceColor.needsUpdate = true;
  g.add(stemInst, flowerInst);

  // 8. SIVATAGI PÁLMAFÁK (Szaúd-Arábia oázis témához — máshol rejtve!)
  const palmGroup = new THREE.Group();
  const palmTrunkMat = lowMat(0x8a5d32);
  const palmLeafMat = lowMat(0x3f8f42);
  const palmCoords = [
    [-24, -18, 1.15], [-16, -21, 1.05], [-3, -21, 1.1], [8, -20, 1.2],
    [18, -19, 1.15], [27, -14, 1.1], [29, -3, 1.05], [-28, -8, 1.1],
    [-29, 5, 1.0], [28, 7, 1.05], [-19, 14, 0.95], [19, 14, 0.95],
  ];
  for (let i = 0; i < palmCoords.length; i++) {
    const [px, pz, sc] = palmCoords[i];
    const py = getLandscapeHeight(px, pz);
    const pg = new THREE.Group();
    pg.position.set(px, py, pz);
    pg.rotation.y = i * 1.15;
    pg.scale.setScalar(sc);
    for (let s = 0; s < 4; s++) {
      const seg = new THREE.Mesh(getCylGeo(0.24 - s * 0.03, 0.28 - s * 0.03, 1.05, 6), palmTrunkMat);
      seg.position.set(s * 0.16, 0.5 + s * 0.95, 0);
      seg.rotation.z = -0.11 - s * 0.04;
      pg.add(seg);
    }
    const crownX = 0.62;
    const crownY = 4.1;
    for (let f = 0; f < 6; f++) {
      const fa = (f / 6) * Math.PI * 2;
      const frond = new THREE.Mesh(getBoxGeo(1.85, 0.12, 0.44), palmLeafMat);
      frond.position.set(crownX + Math.cos(fa) * 0.85, crownY - 0.05, Math.sin(fa) * 0.85);
      frond.rotation.y = -fa;
      frond.rotation.z = -0.34;
      pg.add(frond);
    }
    palmGroup.add(pg);
  }
  palmGroup.visible = false;
  g.add(palmGroup);

  scene.add(g);
  return {
    terrainGeo,
    roadOuterMat,
    roadInnerMat,
    creekMat,
    pineC1Mat,
    pineC2Mat,
    pineC3Mat,
    oakC1Mat,
    oakC2Mat,
    bushMat,
    rockMat,
    pineMeshes: [pineTrunk, pineC1, pineC2, pineC3],
    oakMeshes: [oakTrunk, oakCrown1, oakCrown2],
    hayMeshes: [hayInst, hayBandInst],
    flowerMeshes: [stemInst, flowerInst],
    palmGroup,
  };
}

// Kőboltíves BEJÁRAT + lógó "BEJÁRAT" fatábla (2. referencia kép!)
function createEntranceArchway(x, z) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  const stoneMat = lowMat(0x968e82);
  const woodMat = lowMat(0x523118);

  for (const dx of [-1.42, 1.42]) {
    const col = new THREE.Mesh(getBoxGeo(0.45, 2.35, 0.78), stoneMat);
    col.position.set(dx, 1.18, 0);
    g.add(col);
  }
  for (let i = 0; i < 7; i++) {
    const ang = (i / 6) * Math.PI;
    const ax = Math.cos(ang) * 1.32;
    const ay = 2.18 + Math.sin(ang) * 0.85;
    const block = new THREE.Mesh(getBoxGeo(0.46, 0.36, 0.82), stoneMat);
    block.position.set(ax, ay, 0);
    block.rotation.z = ang - Math.PI / 2;
    g.add(block);
  }

  // Festett fa "BEJÁRAT" tábla
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 96;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#9c6e40';
  ctx.fillRect(0, 0, 256, 96);
  ctx.strokeStyle = '#3b2110';
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, 246, 86);
  ctx.fillStyle = '#24140a';
  ctx.font = 'bold 42px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('BEJÁRAT', 128, 52);
  const signTex = new THREE.CanvasTexture(c);
  signTex.colorSpace = THREE.SRGBColorSpace;

  const signBoard = new THREE.Mesh(
    getBoxGeo(1.55, 0.56, 0.1),
    new THREE.MeshLambertMaterial({ map: signTex })
  );
  signBoard.position.set(0, 2.32, 0.34);
  g.add(signBoard);

  for (const dx of [-0.52, 0.52]) {
    const chain = new THREE.Mesh(getCylGeo(0.025, 0.025, 0.42, 5), lowMat(0x2f3138));
    chain.position.set(dx, 2.72, 0.34);
    g.add(chain);
  }

  // Nyitható fa kocsmaajtó-szárny (előkészület alatt zárva, [E] nyitáskor kitárul!)
  const doorPivot = new THREE.Group();
  doorPivot.position.set(-1.16, 0, 0.14);
  const doorPlanks = new THREE.Mesh(getBoxGeo(2.32, 2.24, 0.16), lowMat(0x6e3f1d));
  doorPlanks.position.set(1.16, 1.12, 0);
  doorPivot.add(doorPlanks);
  const strapMat = lowMat(0x3a3f4a);
  for (const sy of [0.55, 1.65]) {
    const strap = new THREE.Mesh(getBoxGeo(2.26, 0.14, 0.2), strapMat);
    strap.position.set(1.16, sy, 0);
    doorPivot.add(strap);
  }
  const brassHandle = new THREE.Mesh(getTorusGeo(0.11, 0.032, 6, 10), lowMat(0xf0c240));
  brassHandle.position.set(1.96, 1.05, 0.13);
  doorPivot.add(brassHandle);
  g.add(doorPivot);

  // Ragyogó zöldes-arany nyitási padlógyűrű közvetlenül az ajtó előtt bent
  const doorBeacon = new THREE.Mesh(
    new THREE.RingGeometry(0.85, 1.25, 22),
    new THREE.MeshBasicMaterial({
      color: 0x7ef29a,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
    })
  );
  doorBeacon.rotation.x = -Math.PI / 2;
  doorBeacon.position.set(0, 0.12, 1.55);
  g.add(doorBeacon);

  return {
    group: g,
    doorPivot,
    doorBeacon,
    standX: x,
    standZ: z + 1.6,
    radius: 2.85,
    labelPos: { x, y: 3.18, z: z + 0.55 },
  };
}

// Kovácsoltvas gyertyás kerékcsillár fagerendán (2. referencia kép!)
function createChandelier(x, y, z) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  const iron = lowMat(0x363840);
  const wax = lowMat(0xfff1cf);
  const flameMat = new THREE.MeshBasicMaterial({ color: 0xffd55c });

  const chain = new THREE.Mesh(getCylGeo(0.035, 0.035, 1.1, 5), iron);
  chain.position.y = 0.55;
  g.add(chain);

  const ring = new THREE.Mesh(getTorusGeo(0.82, 0.06, 6, 14), iron);
  ring.rotation.x = Math.PI / 2;
  g.add(ring);

  for (let i = 0; i < 4; i++) {
    const spoke = new THREE.Mesh(getBoxGeo(1.6, 0.05, 0.05), iron);
    spoke.rotation.y = (i * Math.PI) / 4;
    g.add(spoke);
  }

  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const cx = Math.cos(a) * 0.82;
    const cz = Math.sin(a) * 0.82;
    const candle = new THREE.Mesh(getCylGeo(0.045, 0.05, 0.24, 5), wax);
    candle.position.set(cx, 0.14, cz);
    g.add(candle);
    const flame = new THREE.Mesh(getConeGeo(0.055, 0.17, 5), flameMat);
    flame.position.set(cx, 0.32, cz);
    g.add(flame);
  }

  return g;
}

// VIP arany liliomos vörös falikárpit textúra (2. referencia kép!)
let tapestryTexCache = null;
function getVipTapestryTexture() {
  if (tapestryTexCache) return tapestryTexCache;
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 192;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#8f1f2b';
  ctx.fillRect(0, 0, 128, 192);
  ctx.strokeStyle = '#dcb04b';
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, 108, 172);
  // Stilizált arany liliom (fleur-de-lis)
  ctx.fillStyle = '#e5be5c';
  ctx.beginPath();
  ctx.ellipse(64, 72, 11, 28, 0, 0, Math.PI * 2);
  ctx.ellipse(42, 88, 10, 20, -0.5, 0, Math.PI * 2);
  ctx.ellipse(86, 88, 10, 20, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(42, 102, 44, 9);
  ctx.beginPath();
  ctx.ellipse(64, 122, 9, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  tapestryTexCache = new THREE.CanvasTexture(c);
  tapestryTexCache.colorSpace = THREE.SRGBColorSpace;
  return tapestryTexCache;
}

// Pince fa padló-csapóajtó díszlet (2. referencia kép!)
function createCellarFloorTrapdoor(x, z) {
  const g = new THREE.Group();
  g.position.set(x, 0.04, z);
  const frame = new THREE.Mesh(getBoxGeo(2.3, 0.08, 1.9), lowMat(0x4b2d16));
  g.add(frame);
  const hatch = new THREE.Mesh(getBoxGeo(2.05, 0.09, 1.65), lowMat(0x8c5a30));
  hatch.position.y = 0.015;
  g.add(hatch);
  const iron = lowMat(0x363840);
  for (const dz of [-0.45, 0.45]) {
    const strap = new THREE.Mesh(getBoxGeo(2.02, 0.11, 0.1), iron);
    strap.position.set(0, 0.02, dz);
    g.add(strap);
  }
  const ring = new THREE.Mesh(getTorusGeo(0.14, 0.035, 5, 8), iron);
  ring.rotation.x = Math.PI / 2;
  ring.position.set(0.65, 0.08, 0);
  g.add(ring);
  return g;
}

// Kocsmai fali díszletek: kis keretes képek, ólomüveg ablak és leomló borostyán indák (referencia hangulat!)
function addTavernWallDecor(scene, timberMat) {
  // 1. Ólomüveg ablak az északi falon (jobbra a kandallótól)
  const winGroup = new THREE.Group();
  winGroup.position.set(5.4, 2.25, -8.76);
  const winFrame = new THREE.Mesh(getBoxGeo(1.75, 1.45, 0.16), timberMat);
  winGroup.add(winFrame);
  const glass = new THREE.Mesh(
    getBoxGeo(1.42, 1.12, 0.18),
    new THREE.MeshLambertMaterial({
      map: createStainedGlassTexture(),
      emissive: 0x3b2a1a,
      emissiveIntensity: 0.35,
    })
  );
  winGroup.add(glass);
  scene.add(winGroup);

  // 2. Kis bekeretezett középkori rajzok + fali korsópolc + keresztezett kardok a falon (2. referencia!)
  const pictureSpecs = [
    [-4.1, 2.35, -8.76, 0.56, 0.68, 0xcab089],
    [-3.35, 2.62, -8.76, 0.42, 0.5, 0xb89c74],
    [2.85, 2.52, -8.76, 0.46, 0.56, 0xc7ac82],
    [3.5, 2.24, -8.76, 0.52, 0.62, 0xbca078],
  ];
  for (const [px, py, pz, pw, ph, canvasCol] of pictureSpecs) {
    const frame = new THREE.Mesh(getBoxGeo(pw + 0.1, ph + 0.1, 0.08), timberMat);
    frame.position.set(px, py, pz);
    scene.add(frame);
    const pic = new THREE.Mesh(getBoxGeo(pw, ph, 0.1), lowMat(canvasCol));
    pic.position.set(px, py, pz + 0.01);
    scene.add(pic);
  }

  // Fali fapolc korsókkal és kancsókkal a bal északi falon (-5.4, 2.25, -8.65)
  const shelf = new THREE.Mesh(getBoxGeo(1.75, 0.12, 0.36), timberMat);
  shelf.position.set(-5.4, 1.95, -8.64);
  scene.add(shelf);
  const jugCols = [0xc98c38, 0x9c4b2c, 0x8b959e, 0xd4a44a];
  for (let j = 0; j < 4; j++) {
    const jug = new THREE.Mesh(getCylGeo(0.11, 0.14, 0.34, 7), lowMat(jugCols[j]));
    jug.position.set(-6.0 + j * 0.4, 2.18, -8.62);
    scene.add(jug);
  }

  // Keresztezett lovagi kardok a falon a kandalló mellett (2.15, 2.55, -8.76)
  const bladeMat = lowMat(0xb8c0c9);
  const hiltMat = lowMat(0xd9a83e);
  for (const sgn of [-1, 1]) {
    const sword = new THREE.Group();
    sword.position.set(2.15, 2.52, -8.74);
    sword.rotation.z = sgn * 0.58;
    const blade = new THREE.Mesh(getBoxGeo(0.08, 1.15, 0.04), bladeMat);
    blade.position.y = 0.25;
    sword.add(blade);
    const guard = new THREE.Mesh(getBoxGeo(0.36, 0.08, 0.06), hiltMat);
    guard.position.y = -0.32;
    sword.add(guard);
    const grip = new THREE.Mesh(getBoxGeo(0.07, 0.26, 0.05), timberMat);
    grip.position.y = -0.48;
    sword.add(grip);
    scene.add(sword);
  }

  // Meleg lógó lámpás a BEJÁRAT kőboltív alatt (-8.0, 2.6, -8.62)
  const entLamp = new THREE.Mesh(
    getBoxGeo(0.24, 0.32, 0.24),
    new THREE.MeshBasicMaterial({ color: 0xffd766 })
  );
  entLamp.position.set(-8.0, 2.62, -8.56);
  scene.add(entLamp);

  // 3. Kúszó zöld borostyán levelek az oszlopok és gerendák körül (összeköti a kocsma hangulatát a mezővel!)
  const ivySpots = [
    [6.7, 3.1, -8.65], [7.0, 2.8, -8.65], [6.5, 2.5, -8.65], [7.2, 2.2, -8.65], [6.9, 1.85, -8.65],
    [8.2, 3.25, -8.65], [8.6, 2.95, -8.65], [8.9, 2.6, -8.65],
    [-5.8, 3.15, -8.65], [-6.1, 2.85, -8.65], [-5.6, 2.6, -8.65],
    [-0.1, 3.0, 6.95], [0.2, 2.7, 6.95], [5.1, 2.95, 6.95], [5.25, 2.55, 6.95], [5.15, 2.15, 6.95],
  ];
  const ivyInst = new THREE.InstancedMesh(getDodecaGeo(0.22), lowMat(0x3f6e2d), ivySpots.length);
  const dummy = new THREE.Object3D();
  ivySpots.forEach(([ix, iy, iz], i) => {
    dummy.position.set(ix, iy, iz);
    dummy.rotation.set(i * 0.7, i * 1.1, i * 0.5);
    dummy.scale.set(1.2, 0.85, 0.65);
    dummy.updateMatrix();
    ivyInst.setMatrixAt(i, dummy.matrix);
  });
  ivyInst.instanceMatrix.needsUpdate = true;
  scene.add(ivyInst);
}

// Teljes 3D kocsma felépítése (Főterem + Pincehelyiség + VIP Különterem + harmonizált mező)
export const REGION_VISUAL_THEMES = {
  magyarorszag: {
    terrain: [0x5e8e38, 0x78ab46, 0x90be56, 0x9ec961], // Üde magyar zöld rét
    roadOuter: 0x9b7c52,
    roadInner: 0xcab082,
    creek: 0x4ca3d8,
    creekEmissive: 0x164266,
    pine: [0x346630, 0x437a39, 0x559144],
    oak: [0x6ea33d, 0x84b848],
    bush: 0x4b8736,
    rock: 0x888b90,
    showPines: true,
    showOaks: true,
    showHay: true,
    showFlowers: true,
    showPalms: false,
    wallTint: 0xffffff,
    floorTint: 0xffffff,
    plinthTint: 0xffffff,
    bannerColors: [0xc82b2b, 0xf4f1e8, 0x3b8a42], // Magyar piros-fehér-zöld szalag!
    skyTint: 0xffe4c4,
    skyBlend: 0.0,
  },
  norvegia: {
    terrain: [0xa6bdd1, 0xcadbed, 0xe2eef8, 0xf2f8ff], // Havas skandináv fjord & hóbuckák!
    roadOuter: 0x8c9aa8,
    roadInner: 0xbcc8d4,
    creek: 0x59b8dc,
    creekEmissive: 0x1c4f73,
    pine: [0x22493b, 0x346252, 0xe6f2fa], // Havas csúcsú északi fenyők!
    oak: [0x5a7e72, 0xd8e8f5],
    bush: 0x5e827a,
    rock: 0x5f6b78,
    showPines: true,
    showOaks: false,
    showHay: false,
    showFlowers: false,
    showPalms: false,
    wallTint: 0xe6f0fa,
    floorTint: 0xdde7f2,
    plinthTint: 0xc2d0de,
    bannerColors: [0xba1c2c, 0x1b3f8c, 0xf5f7fa], // Skandináv vörös-kék-fehér!
    skyTint: 0x9cc6ed,
    skyBlend: 0.24,
  },
  torokorszag: {
    terrain: [0x8f8a48, 0xb89c54, 0xcfad64, 0xdcc07c], // Napégette mediterrán anatóliai dombok!
    roadOuter: 0xa67446,
    roadInner: 0xd6ad78,
    creek: 0x389ea8,
    creekEmissive: 0x144f57,
    pine: [0x4c6b39, 0x5d7d44, 0x729152],
    oak: [0x7e8f42, 0x9ca852],
    bush: 0x6b7d3b,
    rock: 0xb5825b,
    showPines: true,
    showOaks: true,
    showHay: true,
    showFlowers: true,
    showPalms: false,
    wallTint: 0xffe8cf,
    floorTint: 0xf7dec0,
    plinthTint: 0xe8c7a0,
    bannerColors: [0xc41e2e, 0xf2c249, 0xc41e2e], // Török bíbor-arany bazárszalag!
    skyTint: 0xf5b076,
    skyBlend: 0.18,
  },
  szaud_arabia: {
    terrain: [0xb8863d, 0xcfa056, 0xe2ba72, 0xf0cf8d], // Arábiai arany sivatagi dűnék!
    roadOuter: 0xb88246,
    roadInner: 0xe3be84,
    creek: 0x2cb5b0, // Türkiz oázis!
    creekEmissive: 0x10595c,
    pine: [0x4c6b39, 0x5d7d44, 0x729152],
    oak: [0x7e8f42, 0x9ca852],
    bush: 0x708c46,
    rock: 0xc2935e,
    showPines: false,
    showOaks: false,
    showHay: false,
    showFlowers: false,
    showPalms: true, // Sivatagi pálmafák az oázis körül!
    wallTint: 0xfff0d4,
    floorTint: 0xf5dcb0,
    plinthTint: 0xe6c38c,
    bannerColors: [0x147a43, 0xf0c954, 0x147a43], // Szaúdi smaragd-arany zászló!
    skyTint: 0xffc66e,
    skyBlend: 0.28,
  },
};

export function applyRegionVisualTheme(env, regionId = 'magyarorszag') {
  if (!env) return;
  const theme = REGION_VISUAL_THEMES[regionId] || REGION_VISUAL_THEMES.magyarorszag;
  const out = env.outdoor;

  if (out) {
    // 1. Kültéri domborzat vertex színeinek azonnali átfestése (0.2 ms!)
    const posAttr = out.terrainGeo.attributes.position;
    const colAttr = out.terrainGeo.attributes.color;
    const cDark = new THREE.Color(theme.terrain[0]);
    const cMid1 = new THREE.Color(theme.terrain[1]);
    const cMid2 = new THREE.Color(theme.terrain[2]);
    const cHigh = new THREE.Color(theme.terrain[3]);
    const cScratch = new THREE.Color();
    for (let i = 0; i < posAttr.count; i++) {
      const x = posAttr.getX(i);
      const y = posAttr.getY(i);
      const z = posAttr.getZ(i);
      const n = Math.sin(x * 0.14 + z * 0.11) * 0.5 + 0.5;
      const n2 = Math.cos(x * 0.24 - z * 0.19) * 0.5 + 0.5;
      if (y > 2.2) cScratch.copy(cMid2).lerp(cHigh, n2 * 0.55);
      else if (y > 0.8) cScratch.copy(cMid1).lerp(cMid2, n);
      else cScratch.copy(cDark).lerp(cMid1, n * 0.75 + n2 * 0.25);
      colAttr.setXYZ(i, cScratch.r, cScratch.g, cScratch.b);
    }
    colAttr.needsUpdate = true;

    // 2. Út, patak/oázis, fák, bokrok, sziklák színei és láthatósága
    out.roadOuterMat.color.setHex(theme.roadOuter);
    out.roadInnerMat.color.setHex(theme.roadInner);
    out.creekMat.color.setHex(theme.creek);
    out.creekMat.emissive.setHex(theme.creekEmissive);
    out.pineC1Mat.color.setHex(theme.pine[0]);
    out.pineC2Mat.color.setHex(theme.pine[1]);
    out.pineC3Mat.color.setHex(theme.pine[2]);
    out.oakC1Mat.color.setHex(theme.oak[0]);
    out.oakC2Mat.color.setHex(theme.oak[1]);
    out.bushMat.color.setHex(theme.bush);
    out.rockMat.color.setHex(theme.rock);

    for (const m of out.pineMeshes) m.visible = theme.showPines;
    for (const m of out.oakMeshes) m.visible = theme.showOaks;
    for (const m of out.hayMeshes) m.visible = theme.showHay;
    for (const m of out.flowerMeshes) m.visible = theme.showFlowers;
    if (out.palmGroup) out.palmGroup.visible = theme.showPalms;
  }

  // 3. Kocsma fal / padló / lábazat finom árnyalása és bejárati régió-zászló!
  if (env.mainWallMat) env.mainWallMat.color.setHex(theme.wallTint);
  if (env.sideWallMat) env.sideWallMat.color.setHex(theme.wallTint);
  if (env.mainFloorMat) env.mainFloorMat.color.setHex(theme.floorTint);
  if (env.plinthMat) env.plinthMat.color.setHex(theme.plinthTint);
  if (env.regionBanner) {
    env.regionBanner.topMat.color.setHex(theme.bannerColors[0]);
    env.regionBanner.midMat.color.setHex(theme.bannerColors[1]);
    env.regionBanner.botMat.color.setHex(theme.bannerColors[2]);
  }
}

export function buildTavernEnvironment(scene) {
  const outdoor = buildOutdoorSurroundings(scene);
  const env = {
    outdoor,
    mainWallMat: null,
    sideWallMat: null,
    mainFloorMat: null,
    plinthMat: null,
    regionBanner: null,
    torches: [],
    fireplace: null,
    fireplaceColdGroup: null,
    bar: null,
    barRickety: null,
    cobwebsGroup: null,
    dustyPropsGroup: null,
    chandelierGroups: [],
    tableGroups: [],
    restroomGroup: null,
    houseRulesGroup: null,
    mirrorGroup: null,
    velvetChairsGroup: null,
    frontDoor: null,
    mirrorPos: { x: -3.2, z: -8.55 },
    cellarDoors: [],
    vipDoors: [],
    cellarVeil: null,
    vipVeil: null,
    cellarBorder: null,
    vipBorder: null,
    vipSlotMachine: null,
    smokePuffs: [],
    pathGroup: new THREE.Group(),
  };

  // Finom felszálló kéményfüst pamacsok (nem áttetsző -> zéró alpha-overdraw terhelés!)
  const smokeMat = lowMat(0xeef3f7);
  for (let i = 0; i < 4; i++) {
    const puff = new THREE.Mesh(getDodecaGeo(0.32), smokeMat);
    puff.position.set(0, 4.9 + i * 0.85, -8.45);
    scene.add(puff);
    env.smokePuffs.push({ mesh: puff, phase: i / 4 });
  }

  const woodMainTex = createWoodFloorTexture('#965c2c', '#4c2910');
  woodMainTex.repeat.set(6, 5);
  const woodVipTex = createWoodFloorTexture('#75322e', '#3d1514');
  woodVipTex.repeat.set(3, 4);
  const stoneFloorTex = createStoneTexture('#635a52', '#3a342e');
  stoneFloorTex.repeat.set(4, 4);

  // Referencia stílusú félfás falak: fa lambéria + meleg krém vakolat + sötét tölgy koszorúgerenda
  const mainWallTex = createTavernWallTexture('#6e3d1b', '#e0c89e', '#3c2110');
  mainWallTex.repeat.set(4, 1);
  const sideWallTex = createTavernWallTexture('#6e3d1b', '#e0c89e', '#3c2110');
  sideWallTex.repeat.set(2, 1);
  const vipWallTex = createTavernWallTexture('#5e2127', '#e3cca4', '#3b1919');
  vipWallTex.repeat.set(3, 1);
  const cellarWallTex = createStoneTexture('#6e6459', '#403932');
  cellarWallTex.repeat.set(3, 1.5);

  const mainWallMat = new THREE.MeshLambertMaterial({ map: mainWallTex });
  const sideWallMat = new THREE.MeshLambertMaterial({ map: sideWallTex });
  const vipWallMat = new THREE.MeshLambertMaterial({ map: vipWallTex });
  const cellarWallMat = new THREE.MeshLambertMaterial({ map: cellarWallTex });
  const timberMat = lowMat(0x3d2110);
  env.mainWallMat = mainWallMat;
  env.sideWallMat = sideWallMat;

  // --- 1. FŐTEREM (meleg méz-tölgy padló + vastag kő dióráma-alapzat + fa peremkeret) ---
  const plinthTex = createStoneTexture('#7a746c', '#4a453f');
  plinthTex.repeat.set(6, 1);
  const plinthMat = new THREE.MeshLambertMaterial({ map: plinthTex });
  env.plinthMat = plinthMat;

  const mainPlinth = new THREE.Mesh(new THREE.BoxGeometry(22.8, 0.9, 18.8), plinthMat);
  mainPlinth.position.set(0, -0.67, 0);
  scene.add(mainPlinth);

  const mainFloorMat = new THREE.MeshLambertMaterial({ map: woodMainTex });
  env.mainFloorMat = mainFloorMat;
  const mainFloor = new THREE.Mesh(new THREE.BoxGeometry(22, 0.44, 18), mainFloorMat);
  mainFloor.position.set(0, -0.22, 0);
  mainFloor.receiveShadow = true;
  scene.add(mainFloor);

  // Ország-specifikus falizászló a bejárat melletti északi falon (Magyar / Norvég / Török / Szaúdi színek!)
  const bannerGroup = new THREE.Group();
  bannerGroup.position.set(-5.6, 2.38, -8.72);
  const bRod = new THREE.Mesh(getCylGeo(0.045, 0.045, 1.35, 6), lowMat(0xd4a438));
  bRod.rotation.z = Math.PI / 2;
  bRod.position.y = 0.62;
  bannerGroup.add(bRod);
  const bTopMat = new THREE.MeshLambertMaterial({ color: 0xc82b2b, flatShading: true });
  const bMidMat = new THREE.MeshLambertMaterial({ color: 0xf4f1e8, flatShading: true });
  const bBotMat = new THREE.MeshLambertMaterial({ color: 0x3b8a42, flatShading: true });
  const bTop = new THREE.Mesh(getBoxGeo(1.06, 0.36, 0.06), bTopMat);
  bTop.position.y = 0.4;
  const bMid = new THREE.Mesh(getBoxGeo(1.06, 0.36, 0.06), bMidMat);
  bMid.position.y = 0.04;
  const bBot = new THREE.Mesh(getBoxGeo(1.06, 0.36, 0.06), bBotMat);
  bBot.position.y = -0.32;
  bannerGroup.add(bTop, bMid, bBot);
  scene.add(bannerGroup);
  env.regionBanner = { group: bannerGroup, topMat: bTopMat, midMat: bMidMat, botMat: bBotMat };

  // Kőboltíves BEJÁRAT + "BEJÁRAT" tábla + nyitható fa kocsmaajtó ([E] nyitás!)
  const entrance = createEntranceArchway(-8.0, -9.1);
  scene.add(entrance.group);
  env.frontDoor = entrance;

  // Felső fagerendák (0. szinten csupaszok; Csillárok I–II feloldásával csillárok lógnak róluk!)
  const rafter1 = new THREE.Mesh(getBoxGeo(0.28, 0.28, 7.6), timberMat);
  rafter1.position.set(-4.6, 3.65, -5.2);
  scene.add(rafter1);
  const rafter2 = new THREE.Mesh(getBoxGeo(0.28, 0.28, 7.6), timberMat);
  rafter2.position.set(4.4, 3.65, -5.2);
  scene.add(rafter2);

  // Csillárok 1. szint (2 kovácsoltvas gyertyás csillár + meleg fény)
  const chandT1 = new THREE.Group();
  chandT1.add(createChandelier(-4.6, 2.75, -5.0));
  chandT1.add(createChandelier(4.4, 2.75, -5.0));
  const chandLight1 = new THREE.PointLight(0xffcb78, 7.5, 22, 1.35);
  chandLight1.position.set(-4.6, 2.5, -5.0);
  const chandLight2 = new THREE.PointLight(0xffcb78, 7.5, 22, 1.35);
  chandLight2.position.set(4.4, 2.5, -5.0);
  chandT1.add(chandLight1, chandLight2);
  scene.add(chandT1);

  // Csillárok 2. szint (2 további csillár elöl + arany ragyogás)
  const chandT2 = new THREE.Group();
  const rafter3 = new THREE.Mesh(getBoxGeo(0.26, 0.26, 5.2), timberMat);
  rafter3.position.set(-4.6, 3.65, 2.2);
  const rafter4 = new THREE.Mesh(getBoxGeo(0.26, 0.26, 5.2), timberMat);
  rafter4.position.set(4.4, 3.65, 2.2);
  chandT2.add(rafter3, rafter4);
  chandT2.add(createChandelier(-4.6, 2.78, 2.0));
  chandT2.add(createChandelier(4.4, 2.78, 2.0));
  const chandLight3 = new THREE.PointLight(0xffd78c, 8.2, 24, 1.3);
  chandLight3.position.set(0, 2.9, 1.6);
  chandT2.add(chandLight3);
  scene.add(chandT2);
  env.chandelierGroups = [chandT1, chandT2];

  const addWall = (w, h, d, x, y, z, mat = mainWallMat, castShadow = false) => {
    const m = new THREE.Mesh(getBoxGeo(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = castShadow;
    m.receiveShadow = true;
    scene.add(m);
    return m;
  };

  // Főterem északi félfás fal + vastag tölgy gerendakorona
  addWall(1.8, 3.6, 0.62, -10.2, 1.8, -9.1, sideWallMat, true);
  addWall(17.8, 3.6, 0.62, 2.2, 1.8, -9.1, mainWallMat, true);
  addWall(3.2, 0.62, 0.78, -8.0, 3.3, -9.1, timberMat);
  // Vastag felső díszgerenda az északi fal tetején
  addWall(22.6, 0.36, 0.84, 0, 3.74, -9.1, timberMat);
  // Déli dióráma fa peremgerenda + sarokoszlopok (pont mint a referencia elülső vágott széle!)
  addWall(22.6, 0.68, 0.56, 0, 0.3, 9.12, timberMat);
  for (const px of [-11.0, -5.5, 5.5, 11.0]) {
    addWall(0.55, 0.92, 0.68, px, 0.42, 9.12, timberMat);
  }

  // Főterem nyugati és keleti félfás elválasztó falak
  addWall(0.62, 3.55, 2.7, -11.0, 1.77, -7.85, sideWallMat, true);
  addWall(0.62, 3.55, 6.7, -11.0, 1.77, -0.6, sideWallMat, true);
  addWall(0.62, 3.55, 3.9, -11.0, 1.77, 7.25, sideWallMat, true);
  addWall(0.84, 0.36, 18.6, -11.0, 3.72, 0, timberMat);

  addWall(0.62, 3.55, 4.1, 11.0, 1.77, -7.15, sideWallMat, true);
  addWall(0.62, 3.55, 5.8, 11.0, 1.77, 0.35, sideWallMat, true);
  addWall(0.62, 3.55, 3.4, 11.0, 1.77, 7.45, sideWallMat, true);
  addWall(0.84, 0.36, 18.6, 11.0, 3.72, 0, timberMat);

  // Vaskos belső fa tartóoszlopok + átlós könyökfák a sarkokban!
  for (const [bx, bz] of [
    [-10.55, -8.68],
    [-4.6, -8.68],
    [4.4, -8.68],
    [10.55, -8.68],
  ]) {
    addWall(0.42, 3.75, 0.42, bx, 1.88, bz, timberMat);
  }
  for (const [cx, dir] of [
    [-9.9, 1],
    [9.9, -1],
  ]) {
    const brace = new THREE.Mesh(getBoxGeo(0.24, 1.25, 0.24), timberMat);
    brace.position.set(cx, 3.18, -8.68);
    brace.rotation.z = dir * 0.72;
    scene.add(brace);
  }

  addTavernWallDecor(scene, timberMat);

  // Kandalló: hideg kőtörmelék alap (0. szint) vs. lobogó 3D kandalló (Kandalló feloldva)
  env.fireplaceColdGroup = createColdHearth(0, -8.4);
  scene.add(env.fireplaceColdGroup);

  env.fireplace = createFireplace(0, -8.4);
  scene.add(env.fireplace.group);

  // Söntéspult: düledező 0. szint vs. felújított 1–2. szint
  env.barRickety = createRicketyBarCounter(2.5, 7.55);
  scene.add(env.barRickety.group);

  env.bar = createBarCounter(2.5, 7.55);
  scene.add(env.bar.group);

  // Pókhálók a lepukkant kocsma sarkaiban és a gerendákon (felújításkor eltűnnek!)
  const cobwebsGroup = new THREE.Group();
  cobwebsGroup.add(createCobwebMesh(-10.5, 3.4, -8.55, 0, 1.35));
  cobwebsGroup.add(createCobwebMesh(10.5, 3.4, -8.55, Math.PI, 1.35));
  cobwebsGroup.add(createCobwebMesh(-10.5, 3.3, 8.5, Math.PI * 0.5, 1.25));
  cobwebsGroup.add(createCobwebMesh(10.5, 3.3, 8.5, -Math.PI * 0.5, 1.25));
  cobwebsGroup.add(createCobwebMesh(-4.5, 3.55, -8.4, 0.25, 1.0));
  cobwebsGroup.add(createCobwebMesh(4.4, 3.55, -8.4, Math.PI - 0.25, 1.0));
  scene.add(cobwebsGroup);
  env.cobwebsGroup = cobwebsGroup;

  // Lepukkant állapot egyetlen felborult ládája
  const dustyProps = new THREE.Group();
  const brokenCrate = new THREE.Mesh(getBoxGeo(0.9, 0.72, 0.85), lowMat(0x5c3c22));
  brokenCrate.position.set(-9.6, 0.36, 7.1);
  brokenCrate.rotation.set(0.18, 0.52, -0.25);
  dustyProps.add(brokenCrate);
  scene.add(dustyProps);
  env.dustyPropsGroup = dustyProps;

  for (const [tx, ty, tz, rot] of [
    [-5.2, 2.3, -8.72, 0],
    [7.8, 2.3, -8.72, 0],
    [-10.58, 2.3, -1.0, Math.PI / 2],
    [10.58, 2.3, 0.5, -Math.PI / 2],
  ]) {
    const t = createWallTorch(tx, ty, tz, rot);
    scene.add(t.group);
    env.torches.push(t);
  }

  // ASZTALOK ÉS PADOK I–III (0. szinten üres a terem; fokozatosan népesül be!)
  const tblT1 = new THREE.Group();
  tblT1.add(createTableSet(-9.4, 7.1, false));
  tblT1.add(createTableSet(9.5, -6.9, false));
  tblT1.add(createBarrelProp(-10.1, -3.2, 0.95));
  scene.add(tblT1);

  const tblT2 = new THREE.Group();
  tblT2.add(createTableSet(2.1, 0.35, false));
  const rug = new THREE.Mesh(getBoxGeo(2.8, 0.04, 1.8), lowMat(0x8e2c26));
  rug.position.set(2.1, 0.02, 0.35);
  tblT2.add(rug);
  tblT2.add(createBarrelProp(-10.1, -2.1, 0.85));
  tblT2.add(createBarrelProp(9.9, 7.2, 1.0));
  scene.add(tblT2);

  const tblT3 = new THREE.Group();
  tblT3.add(createTableSet(-9.2, -6.4, false));
  tblT3.add(createTableSet(9.2, 4.4, true));
  tblT3.add(createBarrelProp(-2.5, 7.8, 0.95));
  tblT3.add(createBarrelProp(-1.4, 8.0, 0.85));
  scene.add(tblT3);
  env.tableGroups = [tblT1, tblT2, tblT3];

  // --- REJTETT KOCSMA-ÖKOSZISZTÉMA 4 ÚJ 3D BERENDEZÉS (Parafatabla 2. fül) ---
  // 1) MOSDÓ ÉS KÉZMOSÓ DÉZSA (északi fal jobb oldalán: x=5.4, z=-7.85)
  const restroomGroup = new THREE.Group();
  const wcCabin = new THREE.Group();
  wcCabin.position.set(5.4, 0, -7.85);
  const wcWoodMat = lowMat(0x7a4a24);
  const wcDarkMat = lowMat(0x4a2912);
  const wcBody = new THREE.Mesh(getBoxGeo(1.75, 2.55, 1.35), wcWoodMat);
  wcBody.position.y = 1.28;
  wcCabin.add(wcBody);
  const wcRoof = new THREE.Mesh(getBoxGeo(1.95, 0.22, 1.55), wcDarkMat);
  wcRoof.position.y = 2.62;
  wcCabin.add(wcRoof);
  const wcDoor = new THREE.Mesh(getBoxGeo(1.12, 2.15, 0.1), lowMat(0x945b2d));
  wcDoor.position.set(0, 1.1, 0.68);
  wcCabin.add(wcDoor);
  const wcMoon = new THREE.Mesh(
    getCylGeo(0.16, 0.16, 0.04, 10),
    lowMat(0xffe07d, { emissive: 0x6b4b0c, emissiveIntensity: 0.45 })
  );
  wcMoon.rotation.x = Math.PI / 2;
  wcMoon.position.set(0, 1.78, 0.74);
  wcCabin.add(wcMoon);
  const wcKnob = new THREE.Mesh(getSphereGeo(0.06, 6, 5), lowMat(0xe5b842));
  wcKnob.position.set(0.38, 1.05, 0.76);
  wcCabin.add(wcKnob);
  // Kézmosó dézsa vízzel, rézcsappal és lenvászon törölközővel mellette
  const basinTub = new THREE.Mesh(getCylGeo(0.46, 0.38, 0.74, 10), lowMat(0x8a562a));
  basinTub.position.set(1.38, 0.37, 0.12);
  wcCabin.add(basinTub);
  const basinHoop = new THREE.Mesh(getCylGeo(0.45, 0.43, 0.08, 10), lowMat(0x4b525e));
  basinHoop.position.set(1.38, 0.56, 0.12);
  wcCabin.add(basinHoop);
  const basinWater = new THREE.Mesh(
    getCylGeo(0.39, 0.39, 0.05, 10),
    lowMat(0x52c4eb, { emissive: 0x15526b, emissiveIntensity: 0.4 })
  );
  basinWater.position.set(1.38, 0.73, 0.12);
  wcCabin.add(basinWater);
  const faucet = new THREE.Mesh(getBoxGeo(0.08, 0.24, 0.26), lowMat(0xd9a43d));
  faucet.position.set(1.38, 0.96, -0.22);
  wcCabin.add(faucet);
  const towel = new THREE.Mesh(getBoxGeo(0.34, 0.52, 0.06), lowMat(0xf4ecd8));
  towel.position.set(1.86, 1.12, -0.35);
  wcCabin.add(towel);
  restroomGroup.add(wcCabin);
  restroomGroup.visible = false;
  scene.add(restroomGroup);
  env.restroomGroup = restroomGroup;

  // 2) ARANYKERETES FALITÜKÖR (északi falon a kandallótól balra: x=-3.2, y=2.0, z=-8.55)
  const mirrorGroup = new THREE.Group();
  mirrorGroup.position.set(-3.2, 2.02, -8.56);
  const goldFrameMat = lowMat(0xebb834, { emissive: 0x5c3c06, emissiveIntensity: 0.28 });
  const mOuter = new THREE.Mesh(getBoxGeo(1.76, 2.26, 0.16), goldFrameMat);
  mirrorGroup.add(mOuter);
  const mCrown = new THREE.Mesh(getCylGeo(0.82, 0.88, 0.18, 10), goldFrameMat);
  mCrown.rotation.x = Math.PI / 2;
  mCrown.scale.set(1, 1, 0.55);
  mCrown.position.y = 1.12;
  mirrorGroup.add(mCrown);
  const mGlass = new THREE.Mesh(
    getBoxGeo(1.38, 1.88, 0.08),
    new THREE.MeshPhongMaterial({
      color: 0xc8ebff,
      emissive: 0x2a526e,
      emissiveIntensity: 0.35,
      specular: 0xffffff,
      shininess: 95,
    })
  );
  mGlass.position.z = 0.08;
  mirrorGroup.add(mGlass);
  const mShine = new THREE.Mesh(
    getBoxGeo(0.18, 1.55, 0.04),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.42 })
  );
  mShine.position.set(-0.28, 0.05, 0.13);
  mShine.rotation.z = -0.28;
  mirrorGroup.add(mShine);
  // Két kis falikar gyertyával + faragott konzolasztalka a tükör alatt
  for (const sx of [-1.14, 1.14]) {
    const sconce = new THREE.Mesh(getBoxGeo(0.14, 0.28, 0.26), goldFrameMat);
    sconce.position.set(sx, 0.05, 0.14);
    mirrorGroup.add(sconce);
    const candle = new THREE.Mesh(getCylGeo(0.05, 0.06, 0.24, 6), lowMat(0xfff4d6));
    candle.position.set(sx, 0.28, 0.22);
    mirrorGroup.add(candle);
    const flame = new THREE.Mesh(
      getSphereGeo(0.07, 6, 5),
      new THREE.MeshBasicMaterial({ color: 0xffd75e })
    );
    flame.position.set(sx, 0.45, 0.22);
    mirrorGroup.add(flame);
  }
  const mShelf = new THREE.Mesh(getBoxGeo(1.92, 0.16, 0.46), lowMat(0x63391a));
  mShelf.position.set(0, -1.25, 0.2);
  mirrorGroup.add(mShelf);
  mirrorGroup.visible = false;
  scene.add(mirrorGroup);
  env.mirrorGroup = mirrorGroup;

  // 3) HÁZIREND TÁBLA ÉS VASPÁNTOS TÖLGYFA DORONG (Söntéspult mellett: x=7.15, z=7.15)
  const houseRulesGroup = new THREE.Group();
  houseRulesGroup.position.set(7.15, 0, 7.15);
  houseRulesGroup.rotation.y = -0.35;
  const standPostL = new THREE.Mesh(getBoxGeo(0.14, 2.05, 0.14), lowMat(0x4a2a12));
  standPostL.position.set(-0.62, 1.02, 0);
  const standPostR = new THREE.Mesh(getBoxGeo(0.14, 2.05, 0.14), lowMat(0x4a2a12));
  standPostR.position.set(0.62, 1.02, 0);
  const boardFrame = new THREE.Mesh(getBoxGeo(1.48, 1.18, 0.14), lowMat(0x6b3e1b));
  boardFrame.position.set(0, 1.5, 0);
  const parchment = new THREE.Mesh(getBoxGeo(1.22, 0.92, 0.06), lowMat(0xf2e2be));
  parchment.position.set(0, 1.5, 0.07);
  const waxSeal = new THREE.Mesh(getCylGeo(0.11, 0.11, 0.05, 8), lowMat(0xb82222));
  waxSeal.rotation.x = Math.PI / 2;
  waxSeal.position.set(0.36, 1.22, 0.11);
  // Vaspántos kidobó-dorong nekitámasztva a táblának
  const clubGroup = new THREE.Group();
  clubGroup.position.set(0.95, 0.65, 0.18);
  clubGroup.rotation.z = 0.24;
  const clubBody = new THREE.Mesh(getCylGeo(0.14, 0.07, 1.38, 8), lowMat(0x7c4820));
  const clubBand1 = new THREE.Mesh(getCylGeo(0.15, 0.13, 0.12, 8), lowMat(0x454b56));
  clubBand1.position.y = 0.34;
  const clubBand2 = new THREE.Mesh(getCylGeo(0.13, 0.11, 0.1, 8), lowMat(0x454b56));
  clubBand2.position.y = 0.06;
  clubGroup.add(clubBody, clubBand1, clubBand2);
  houseRulesGroup.add(standPostL, standPostR, boardFrame, parchment, waxSeal, clubGroup);
  houseRulesGroup.visible = false;
  scene.add(houseRulesGroup);
  env.houseRulesGroup = houseRulesGroup;

  // 4) BÁRSONYOSSZÉKEK (karmazsinvörös aranygombos díszszékek és futószőnyeg a főteremben!)
  const velvetChairsGroup = new THREE.Group();
  const velvetMat = lowMat(0x9e192a);
  const velvetGoldMat = lowMat(0xe5b842);
  const chairWoodMat = lowMat(0x522e14);
  const makeVelvetChair = (cx, cz, rotY) => {
    const ch = new THREE.Group();
    ch.position.set(cx, 0, cz);
    ch.rotation.y = rotY;
    for (const [lx, lz] of [[-0.26, -0.24], [0.26, -0.24], [-0.26, 0.24], [0.26, 0.24]]) {
      const leg = new THREE.Mesh(getBoxGeo(0.08, 0.56, 0.08), chairWoodMat);
      leg.position.set(lx, 0.28, lz);
      ch.add(leg);
    }
    const seat = new THREE.Mesh(getBoxGeo(0.64, 0.14, 0.58), velvetMat);
    seat.position.y = 0.58;
    const backFrame = new THREE.Mesh(getBoxGeo(0.64, 0.88, 0.1), chairWoodMat);
    backFrame.position.set(0, 1.04, -0.25);
    const backPad = new THREE.Mesh(getBoxGeo(0.5, 0.72, 0.08), velvetMat);
    backPad.position.set(0, 1.04, -0.21);
    const finialL = new THREE.Mesh(getSphereGeo(0.065, 6, 5), velvetGoldMat);
    finialL.position.set(-0.28, 1.52, -0.25);
    const finialR = new THREE.Mesh(getSphereGeo(0.065, 6, 5), velvetGoldMat);
    finialR.position.set(0.28, 1.52, -0.25);
    const goldStud = new THREE.Mesh(getSphereGeo(0.06, 6, 5), velvetGoldMat);
    goldStud.position.set(0, 1.15, -0.15);
    ch.add(seat, backFrame, backPad, finialL, finialR, goldStud);
    return ch;
  };
  // Díszes bársonyszékek a főtermi asztalok és a központi pihenősarok köré
  velvetChairsGroup.add(makeVelvetChair(0.9, 0.35, Math.PI / 2));
  velvetChairsGroup.add(makeVelvetChair(3.3, 0.35, -Math.PI / 2));
  velvetChairsGroup.add(makeVelvetChair(2.1, -0.85, 0));
  velvetChairsGroup.add(makeVelvetChair(-8.1, 7.1, -Math.PI / 2));
  velvetChairsGroup.add(makeVelvetChair(8.2, -6.9, Math.PI / 2));
  velvetChairsGroup.add(makeVelvetChair(8.0, 4.4, Math.PI / 2));
  // Karmazsinvörös arany-szegélyes díszszőnyeg a kandalló előtt
  const royalRug = new THREE.Mesh(getBoxGeo(4.4, 0.045, 2.2), velvetMat);
  royalRug.position.set(0, 0.025, -6.3);
  const royalTrim = new THREE.Mesh(getBoxGeo(4.65, 0.032, 2.42), velvetGoldMat);
  royalTrim.position.set(0, 0.018, -6.3);
  velvetChairsGroup.add(royalRug, royalTrim);
  velvetChairsGroup.visible = false;
  scene.add(velvetChairsGroup);
  env.velvetChairsGroup = velvetChairsGroup;

  // --- 2. PINCEHELYISÉG (kőalapzat + kőpadló + fa csapóajtó + boroshordó piramis) ---
  const cellarPlinth = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.9, 17.2), plinthMat);
  cellarPlinth.position.set(-16.7, -0.67, 0);
  scene.add(cellarPlinth);

  const cellarFloor = new THREE.Mesh(
    new THREE.BoxGeometry(11.4, 0.44, 16.4),
    new THREE.MeshLambertMaterial({ map: stoneFloorTex })
  );
  cellarFloor.position.set(-16.7, -0.22, 0);
  cellarFloor.receiveShadow = true;
  scene.add(cellarFloor);

  addWall(11.8, 3.4, 0.6, -16.8, 1.7, -8.3, cellarWallMat);
  addWall(0.6, 3.4, 17.0, -22.5, 1.7, 0, cellarWallMat);
  addWall(12.0, 0.34, 0.8, -16.8, 3.55, -8.3, timberMat);
  addWall(0.8, 0.34, 17.2, -22.5, 3.55, 0, timberMat);
  addWall(11.8, 0.66, 0.55, -16.8, 0.3, 8.3, timberMat);

  // 3 hordós piramis a pince sarkában + padló csapóajtó (2. referencia!)
  scene.add(createBarrelProp(-21.2, -6.5, 1.25, true));
  scene.add(createBarrelProp(-21.2, -5.0, 1.25, true));
  const topCellarBarrel = createBarrelProp(-21.2, -5.75, 1.25, true);
  topCellarBarrel.position.y += 1.05;
  scene.add(topCellarBarrel);
  scene.add(createBarrelProp(-21.2, 4.8, 1.3, true));
  scene.add(createBarrelProp(-12.2, -6.9, 1.05));
  scene.add(createCellarFloorTrapdoor(-19.2, 6.2));

  const cellarTorch = createWallTorch(-16.5, 2.2, -7.95, 0);
  scene.add(cellarTorch.group);
  env.torches.push(cellarTorch);

  const cellarVeil = new THREE.Mesh(
    new THREE.PlaneGeometry(11.2, 16.2),
    new THREE.MeshBasicMaterial({ color: 0x10141c, transparent: true, opacity: 0.5, depthWrite: false })
  );
  cellarVeil.rotation.x = -Math.PI / 2;
  cellarVeil.position.set(-16.7, 0.16, 0);
  scene.add(cellarVeil);
  env.cellarVeil = cellarVeil;

  env.cellarBorder = createRoomBlueprintBorder(-16.7, 0, 10.6, 15.6, 0x8cc8ff);
  scene.add(env.cellarBorder);

  for (const dz of [-5.2, 4.0]) {
    const d = createRoomDoor(-11.0, dz, false);
    scene.add(d.group);
    env.cellarDoors.push(d);
  }

  // --- 3. VIP KÜLÖNTEREM (kőalapzat + bordó lambéria + arany liliomos falikárpitok!) ---
  const vipPlinth = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.9, 17.2), plinthMat);
  vipPlinth.position.set(16.7, -0.67, 0);
  scene.add(vipPlinth);

  const vipFloor = new THREE.Mesh(
    new THREE.BoxGeometry(11.4, 0.44, 16.4),
    new THREE.MeshLambertMaterial({ map: woodVipTex })
  );
  vipFloor.position.set(16.7, -0.22, 0);
  vipFloor.receiveShadow = true;
  scene.add(vipFloor);

  const vipCarpet = new THREE.Mesh(getBoxGeo(8.5, 0.04, 12.6), lowMat(0x8c1931));
  vipCarpet.position.set(16.6, 0.02, 0.2);
  vipCarpet.receiveShadow = true;
  scene.add(vipCarpet);

  addWall(11.8, 3.6, 0.6, 16.8, 1.8, -8.3, vipWallMat);
  addWall(0.6, 3.6, 17.0, 22.5, 1.8, 0, vipWallMat);
  addWall(12.0, 0.34, 0.8, 16.8, 3.74, -8.3, timberMat);
  addWall(0.8, 0.34, 17.2, 22.5, 3.74, 0, timberMat);
  addWall(11.8, 0.66, 0.55, 16.8, 0.3, 8.3, timberMat);

  // 3 arany liliomos vörös falikárpit a VIP falakon (2. referencia kép!)
  const tapMat = new THREE.MeshLambertMaterial({ map: getVipTapestryTexture() });
  for (const tx of [14.0, 19.2]) {
    const tap = new THREE.Mesh(getBoxGeo(1.15, 1.65, 0.08), tapMat);
    tap.position.set(tx, 2.25, -7.95);
    scene.add(tap);
  }
  const tapEast = new THREE.Mesh(getBoxGeo(0.08, 1.65, 1.15), tapMat);
  tapEast.position.set(22.14, 2.25, 0.4);
  scene.add(tapEast);

  scene.add(createTableSet(20.1, 6.2, true));
  scene.add(createTableSet(13.0, -6.5, true));
  scene.add(createTableSet(13.2, 6.4, true));

  // VIP SZERENCSEAUTOMATA (3 tárcsás réz-tölgy nyerőgép ragyogó fényekkel — VIP feloldás után aktív!)
  const vipSlot = createVipSlotMachineMesh(19.6, -7.1);
  vipSlot.group.visible = false;
  scene.add(vipSlot.group);
  env.vipSlotMachine = vipSlot;

  const vipTorch = createWallTorch(16.5, 2.3, -7.95, 0);
  scene.add(vipTorch.group);
  env.torches.push(vipTorch);

  const vipVeil = new THREE.Mesh(
    new THREE.PlaneGeometry(11.2, 16.2),
    new THREE.MeshBasicMaterial({ color: 0x1a0d12, transparent: true, opacity: 0.5, depthWrite: false })
  );
  vipVeil.rotation.x = -Math.PI / 2;
  vipVeil.position.set(16.7, 0.16, 0);
  scene.add(vipVeil);
  env.vipVeil = vipVeil;

  env.vipBorder = createRoomBlueprintBorder(16.7, 0, 10.6, 15.6, 0xffd25a);
  scene.add(env.vipBorder);

  for (const dz of [-3.8, 4.5]) {
    const d = createRoomDoor(11.0, dz, true);
    scene.add(d.group);
    env.vipDoors.push(d);
  }

  scene.add(env.pathGroup);
  return env;
}

// 3D low-poly réz-és-tölgyfa VIP Szerencseautomata (3 tárcsa, ragyogó fények, lehúzható kar!)
function createVipSlotMachineMesh(x, z) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);

  const oakDark = lowMat(0x472512);
  const oakRich = lowMat(0x6e3a1c);
  const velvetRed = lowMat(0x8e1928);
  const brass = lowMat(0xe5b242, { emissive: 0x5c3c08, emissiveIntensity: 0.28 });
  const brassBright = lowMat(0xffd966, { emissive: 0x9e6a10, emissiveIntensity: 0.45 });
  const chrome = lowMat(0xcfd6de);
  const reelMat = lowMat(0xf7ebd2, { emissive: 0x3b2f18, emissiveIntensity: 0.25 });

  // Masszív talapzat és tölgyfa szekrény
  const pedestal = new THREE.Mesh(getBoxGeo(1.75, 0.24, 1.2), oakDark);
  pedestal.position.y = 0.12;
  pedestal.castShadow = true;
  g.add(pedestal);

  const lowerCab = new THREE.Mesh(getBoxGeo(1.52, 0.92, 1.02), oakRich);
  lowerCab.position.y = 0.7;
  lowerCab.castShadow = true;
  g.add(lowerCab);

  // Elülső vörös bársony panel + réz keret + érmekiöntő tálca
  const frontVelvet = new THREE.Mesh(getBoxGeo(1.18, 0.62, 0.08), velvetRed);
  frontVelvet.position.set(0, 0.74, 0.51);
  g.add(frontVelvet);

  const coinTray = new THREE.Mesh(getBoxGeo(1.24, 0.14, 0.28), brass);
  coinTray.position.set(0, 0.34, 0.62);
  g.add(coinTray);

  // Felső tárcsás ház (réz oldallécekkel)
  const upperCab = new THREE.Mesh(getBoxGeo(1.48, 0.92, 0.92), oakRich);
  upperCab.position.set(0, 1.6, -0.02);
  upperCab.castShadow = true;
  g.add(upperCab);

  for (const sx of [-0.75, 0.75]) {
    const trim = new THREE.Mesh(getBoxGeo(0.08, 1.88, 0.12), brass);
    trim.position.set(sx, 1.15, 0.46);
    g.add(trim);
  }

  // Sötét mélyedés a 3 tárcsának + 3 forgó dob + színes szimbólum-csíkok
  const windowRecess = new THREE.Mesh(getBoxGeo(1.18, 0.56, 0.14), lowMat(0x1b120d));
  windowRecess.position.set(0, 1.62, 0.41);
  g.add(windowRecess);

  const reels = [];
  const bandColors = [0xffcf40, 0xd47d32, 0xc0d4eb];
  for (let i = 0; i < 3; i++) {
    const rx = -0.36 + i * 0.36;
    const drumGroup = new THREE.Group();
    drumGroup.position.set(rx, 1.62, 0.44);

    const drum = new THREE.Mesh(getCylGeo(0.21, 0.21, 0.27, 12), reelMat);
    drum.rotation.z = Math.PI / 2;
    drumGroup.add(drum);

    // 3 színes szimbólum-jelölés a dobon
    for (let k = 0; k < 3; k++) {
      const ang = (k / 3) * Math.PI * 2;
      const sym = new THREE.Mesh(
        getBoxGeo(0.18, 0.09, 0.06),
        lowMat(bandColors[(i + k) % 3], { emissive: bandColors[(i + k) % 3], emissiveIntensity: 0.4 })
      );
      sym.position.set(0, Math.sin(ang) * 0.21, Math.cos(ang) * 0.21);
      sym.rotation.x = -ang;
      drumGroup.add(sym);
    }
    g.add(drumGroup);
    reels.push(drumGroup);
  }

  // Arany nyerővonal keret a tárcsák előtt
  const frameTop = new THREE.Mesh(getBoxGeo(1.26, 0.08, 0.12), brassBright);
  frameTop.position.set(0, 1.92, 0.48);
  g.add(frameTop);
  const frameBot = new THREE.Mesh(getBoxGeo(1.26, 0.08, 0.12), brassBright);
  frameBot.position.set(0, 1.32, 0.48);
  g.add(frameBot);

  // Ívelt réz korona-fejrész ragyogó izzókkal (VIP marquee!)
  const crown = new THREE.Mesh(getCylGeo(0.68, 0.74, 0.22, 12), brass);
  crown.rotation.x = Math.PI / 2;
  crown.scale.set(1.05, 1, 0.62);
  crown.position.set(0, 2.26, 0.05);
  g.add(crown);

  const marqueeFace = new THREE.Mesh(
    getBoxGeo(1.22, 0.34, 0.12),
    lowMat(0xffd764, { emissive: 0xffa61a, emissiveIntensity: 0.95 })
  );
  marqueeFace.position.set(0, 2.24, 0.44);
  g.add(marqueeFace);

  const bulbs = [];
  for (let b = 0; b < 5; b++) {
    const bx = -0.52 + b * 0.26;
    const bulbMat = lowMat(0xfff0a6, { emissive: 0xffc83d, emissiveIntensity: 1.4 });
    const bulb = new THREE.Mesh(getSphereGeo(0.06, 6, 5), bulbMat);
    bulb.position.set(bx, 2.48 - Math.abs(b - 2) * 0.05, 0.5);
    g.add(bulb);
    bulbs.push({ mesh: bulb, mat: bulbMat, phase: b * 0.9 });
  }

  // Jobb oldali mechanikus lehúzható kar piros gömbfogantyúval!
  const leverMount = new THREE.Mesh(getCylGeo(0.11, 0.12, 0.14, 8), brass);
  leverMount.rotation.z = Math.PI / 2;
  leverMount.position.set(0.8, 1.34, 0.05);
  g.add(leverMount);

  const leverPivot = new THREE.Group();
  leverPivot.position.set(0.86, 1.34, 0.05);
  const leverRod = new THREE.Mesh(getCylGeo(0.038, 0.045, 0.85, 8), chrome);
  leverRod.position.set(0.08, 0.38, 0.06);
  leverRod.rotation.z = -0.14;
  leverPivot.add(leverRod);
  const leverKnob = new THREE.Mesh(
    getSphereGeo(0.14, 8, 6),
    lowMat(0xd92626, { emissive: 0x8f1010, emissiveIntensity: 0.45 })
  );
  leverKnob.position.set(0.14, 0.82, 0.08);
  leverPivot.add(leverKnob);
  g.add(leverPivot);

  // Ragyogó arany fény és padló interakciós gyűrű az automata előtt
  const light = new THREE.PointLight(0xffcb52, 5.2, 8.5, 1.6);
  light.position.set(0, 2.35, 1.05);
  g.add(light);

  const glowRing = new THREE.Mesh(
    new THREE.RingGeometry(0.76, 0.96, 28),
    new THREE.MeshBasicMaterial({
      color: 0xffdf68,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    })
  );
  glowRing.rotation.x = -Math.PI / 2;
  glowRing.position.set(0, 0.06, 1.55);
  g.add(glowRing);

  return {
    group: g,
    reels,
    leverPivot,
    bulbs,
    light,
    glowRing,
    x,
    z,
    standX: x,
    standZ: z + 1.55,
    radius: 2.35,
    labelPos: { x, y: 2.95, z: z + 0.2 },
    leverAnim: 0,
  };
}

// Optimalizált, Z-fighting mentes macskaköves ösvény (kanyarokban külön sarokelem, zéró átfedés!)
export function rebuildCobblestonePath(pathGroup, waypoints) {
  while (pathGroup.children.length > 0) {
    const child = pathGroup.children[0];
    pathGroup.remove(child);
    if (child.geometry && !child.userData.sharedGeo) child.geometry.dispose();
    if (child.material && !child.userData.sharedMat) {
      if (child.material.map && child.material.map !== cobbleTextureCache) {
        child.material.map.dispose();
      }
      child.material.dispose();
    }
  }

  const baseTex = getCobblestoneTexture();
  const arrowMat = lowMat(0xd6a545, { emissive: 0x5c3e0e, emissiveIntensity: 0.45 });
  const arrowGeo = getConeGeo(0.24, 0.48, 3);

  const W = 1.78;
  const H = 0.05;
  const Y = 0.045; // Teteje 0.07 -> tisztán a padló (0.00) és a szőnyegek (0.04) felett

  // 1. Egyetlen pontosan illeszkedő saroklap minden belső kanyarpontra (zéró átfedés!)
  const cornerGeo = getBoxGeo(W, H, W);
  const cornerMat = new THREE.MeshLambertMaterial({ map: baseTex });
  for (let k = 1; k < waypoints.length - 1; k++) {
    const p = waypoints[k];
    const corner = new THREE.Mesh(cornerGeo, cornerMat);
    corner.userData.sharedGeo = true;
    corner.userData.sharedMat = true;
    corner.position.set(p.x, Y, p.z);
    corner.receiveShadow = true;
    pathGroup.add(corner);
  }

  // 2. Egyenes szakaszok pontosan a saroklapok széléig vágva
  for (let i = 0; i < waypoints.length - 1; i++) {
    const a = waypoints[i];
    const b = waypoints[i + 1];
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const len = Math.hypot(dx, dz);
    if (len < 0.01) continue;

    const trimStart = i > 0 ? W * 0.5 : 0;
    const trimEnd = i + 1 < waypoints.length - 1 ? W * 0.5 : 0;
    const segLen = len - trimStart - trimEnd;
    if (segLen <= 0.02) continue;

    const ux = dx / len;
    const uz = dz / len;
    const midX = a.x + ux * (trimStart + segLen * 0.5);
    const midZ = a.z + uz * (trimStart + segLen * 0.5);
    const angle = Math.atan2(dx, dz);

    const segTex = baseTex.clone();
    segTex.needsUpdate = true;
    segTex.repeat.set(1, Math.max(0.45, segLen / W));

    const stripMat = new THREE.MeshLambertMaterial({ map: segTex });
    const strip = new THREE.Mesh(new THREE.BoxGeometry(W, H, segLen), stripMat);
    strip.position.set(midX, Y, midZ);
    strip.rotation.y = angle;
    strip.receiveShadow = true;
    pathGroup.add(strip);

    if (segLen > 1.8) {
      const arrow = new THREE.Mesh(arrowGeo, arrowMat);
      arrow.userData.sharedGeo = true;
      arrow.userData.sharedMat = true;
      arrow.rotation.x = Math.PI / 2;
      arrow.rotation.z = -angle;
      arrow.position.set(midX, 0.1, midZ);
      pathGroup.add(arrow);
    }
  }
}

// Szaggatott arany gyűrű textúra a TORONY HELYEK-hez (pont mint a 2. referencia képen!)
let dashedPadRingTex = null;
function getDashedPadRingTexture() {
  if (dashedPadRingTex) return dashedPadRingTex;
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 128, 128);
  ctx.strokeStyle = '#ffdf78';
  ctx.lineWidth = 5;
  ctx.setLineDash([14, 10]);
  ctx.beginPath();
  ctx.arc(64, 64, 56, 0, Math.PI * 2);
  ctx.stroke();
  dashedPadRingTex = new THREE.CanvasTexture(c);
  dashedPadRingTex.colorSpace = THREE.SRGBColorSpace;
  return dashedPadRingTex;
}

// Kőgyűrűs építési pont textúra: egyedi kőtéglák fugával + fapadló belső (pont mint a 2. referencia képen!)
let stonePadTexCache = null;
function getStonePadTopTexture() {
  if (stonePadTexCache) return stonePadTexCache;
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#53493f';
  ctx.fillRect(0, 0, 128, 128);

  // 12 kőtégla cikkely a gyűrű mentén
  const count = 12;
  for (let i = 0; i < count; i++) {
    const a0 = (i / count) * Math.PI * 2 + 0.05;
    const a1 = ((i + 1) / count) * Math.PI * 2 - 0.05;
    ctx.fillStyle = i % 2 === 0 ? '#a89f91' : '#968d7f';
    ctx.beginPath();
    ctx.arc(64, 64, 62, a0, a1);
    ctx.arc(64, 64, 46, a1, a0, true);
    ctx.closePath();
    ctx.fill();
  }

  // Belső meleg fa deszka kör
  ctx.fillStyle = '#925c2d';
  ctx.beginPath();
  ctx.arc(64, 64, 45, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#4c2a12';
  ctx.lineWidth = 2;
  for (let y = 26; y <= 102; y += 16) {
    ctx.beginPath();
    ctx.moveTo(20, y);
    ctx.lineTo(108, y);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(64, 64, 45, 0, Math.PI * 2);
  ctx.stroke();

  stonePadTexCache = new THREE.CanvasTexture(c);
  stonePadTexCache.colorSpace = THREE.SRGBColorSpace;
  return stonePadTexCache;
}

// Kőgyűrűs építési pont + szaggatott arany jelölőgyűrű (2. referencia kép: "TORONY HELYEK"!)
const padHitMat = new THREE.MeshBasicMaterial({ visible: false });
export function createBuildPadMesh(padData) {
  const g = new THREE.Group();
  g.position.set(padData.x, 0.03, padData.z);

  // Kőtégla perem + egyedi textúrázott kőgyűrűs teteje
  const stoneRim = new THREE.Mesh(getCylGeo(0.99, 1.04, 0.08, 14), lowMat(0x8a8175));
  stoneRim.receiveShadow = true;
  g.add(stoneRim);

  const inner = new THREE.Mesh(
    new THREE.CircleGeometry(0.98, 16),
    new THREE.MeshLambertMaterial({ map: getStonePadTopTexture() })
  );
  inner.rotation.x = -Math.PI / 2;
  inner.position.y = 0.048;
  inner.receiveShadow = true;
  g.add(inner);

  // Külső szaggatott arany ragyogó gyűrű
  const glowRing = new THREE.Mesh(
    new THREE.PlaneGeometry(2.55, 2.55),
    new THREE.MeshBasicMaterial({
      map: getDashedPadRingTexture(),
      color: 0xffe078,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    })
  );
  glowRing.rotation.x = -Math.PI / 2;
  glowRing.position.y = 0.07;
  g.add(glowRing);

  // Gyors, egyszintű raycast célpont a padra és a rajta lévő toronyra kattintáshoz
  const hitCollider = new THREE.Mesh(getCylGeo(1.02, 1.02, 1.7, 8), padHitMat);
  hitCollider.position.y = 0.85;
  g.add(hitCollider);

  g.userData = {
    padId: padData.id,
    room: padData.room,
    innerMesh: inner,
    hitCollider,
    glowRing,
  };
  return g;
}

// Friss ital-kellék és lövedékek (Sörágyú = Repülő Söröskorsó!)
function createBeerMugMesh(scale = 1) {
  const g = new THREE.Group();
  const wood = lowMat(0xad6c34, { tex: 'barrel' });
  const woodDark = lowMat(0x70411c, { tex: 'wood' });
  const iron = lowMat(0x4a505c, { tex: 'metal' });
  const foamMat = lowMat(0xfff6dc, { tex: 'foam' });

  // Fa korsótest (enyhén kúpos hordódonga forma)
  const body = new THREE.Mesh(getCylGeo(0.145, 0.165, 0.32, 8), wood);
  body.position.y = 0.16;
  g.add(body);

  // Két sötét vaspánt a korsón
  for (const [by, br] of [
    [0.08, 0.167],
    [0.24, 0.157],
  ]) {
    const band = new THREE.Mesh(getCylGeo(br, br, 0.04, 8), iron);
    band.position.y = by;
    g.add(band);
  }

  // Masszív korsófül (+X oldalon)
  const handleTop = new THREE.Mesh(getBoxGeo(0.12, 0.045, 0.055), woodDark);
  handleTop.position.set(0.19, 0.25, 0);
  g.add(handleTop);
  const handleBot = new THREE.Mesh(getBoxGeo(0.12, 0.045, 0.055), woodDark);
  handleBot.position.set(0.19, 0.08, 0);
  g.add(handleBot);
  const handleVert = new THREE.Mesh(getBoxGeo(0.05, 0.21, 0.055), iron);
  handleVert.position.set(0.24, 0.165, 0);
  g.add(handleVert);

  // Habzó, kicsorduló sörhab korona a korsó tetején
  const foamCenter = new THREE.Mesh(getDodecaGeo(0.145), foamMat);
  foamCenter.position.set(0, 0.35, 0);
  foamCenter.scale.set(1.05, 0.72, 1.05);
  g.add(foamCenter);

  const foamSide1 = new THREE.Mesh(getDodecaGeo(0.085), foamMat);
  foamSide1.position.set(-0.08, 0.32, 0.08);
  g.add(foamSide1);

  const foamDrip = new THREE.Mesh(getDodecaGeo(0.065), foamMat);
  foamDrip.position.set(-0.12, 0.24, 0.09);
  foamDrip.scale.set(0.75, 1.35, 0.75);
  g.add(foamDrip);

  if (scale !== 1) g.scale.setScalar(scale);
  return g;
}

function getPitDeckGeo() {
  const k = 'beer_pit_deck_v1';
  if (geometryCache.has(k)) return geometryCache.get(k);
  const shape = new THREE.Shape();
  shape.absarc(0, 0, 0.95, 0, Math.PI * 2, false);
  const hole = new THREE.Path();
  const h = 0.46;
  hole.moveTo(-h, -h);
  hole.lineTo(h, -h);
  hole.lineTo(h, h);
  hole.lineTo(-h, h);
  hole.closePath();
  shape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.2,
    bevelEnabled: false,
    curveSegments: 16,
  });
  geo.rotateX(-Math.PI / 2);
  geometryCache.set(k, geo);
  return geo;
}

export function createDrinkPropMesh(drinkType) {
  if (drinkType === 'sor') {
    return createBeerMugMesh(1.05);
  }
  const g = new THREE.Group();
  if (drinkType === 'palinka') {
    const glass = new THREE.Mesh(
      getCylGeo(0.16, 0.1, 0.3, 6),
      lowMat(0xffc966, { emissive: 0xd46a10, emissiveIntensity: 0.45 })
    );
    glass.position.y = 0.15;
    g.add(glass);
  } else if (drinkType === 'koktel') {
    const stem = new THREE.Mesh(getCylGeo(0.03, 0.11, 0.22, 6), lowMat(0xd8f3f8));
    stem.position.y = 0.11;
    g.add(stem);
    const cone = new THREE.Mesh(
      getConeGeo(0.22, 0.26, 7),
      lowMat(0xff4f9a, { emissive: 0x991850, emissiveIntensity: 0.35 })
    );
    cone.rotation.x = Math.PI;
    cone.position.y = 0.3;
    g.add(cone);
    const umbrella = new THREE.Mesh(getConeGeo(0.14, 0.1, 6), specialMat('umbrellaStripes'));
    umbrella.position.set(0.08, 0.48, 0);
    umbrella.rotation.z = -0.35;
    g.add(umbrella);
  } else {
    const body = new THREE.Mesh(getCylGeo(0.14, 0.16, 0.36, 7), lowMat(0x6e2414, { tex: 'barrel' }));
    body.position.y = 0.18;
    g.add(body);
    const neck = new THREE.Mesh(getCylGeo(0.06, 0.08, 0.18, 6), lowMat(0x4f1a0e, { tex: 'metal' }));
    neck.position.y = 0.43;
    g.add(neck);
    const label = new THREE.Mesh(getBoxGeo(0.2, 0.14, 0.3), specialMat('rumLabel'));
    label.position.y = 0.2;
    g.add(label);
  }
  return g;
}

// 3 szintű, részletes low-poly SÖRÁGYÚ (dongázott hordókorsó + kalapált fém/réz + festett nyomásmérő + sörhab!)
function createBeerCannonMesh(level = 1) {
  const g = new THREE.Group();
  const wood = lowMat(0x965b2b, { tex: 'barrel' });
  const woodLight = lowMat(0xb2733a, { tex: 'wood' });
  const woodRim = lowMat(0xc78748, { tex: 'wood' });
  const woodDark = lowMat(0x543117, { tex: 'wood' });
  const woodPit = lowMat(0x3a210f, { tex: 'wood' });
  const woodDeck = lowMat(0x9e6533, { tex: 'wood' });
  const iron = lowMat(0x4b515c, { tex: 'metal' });
  const ironDark = lowMat(0x31363f, { tex: 'metal' });
  const ironLight = lowMat(0x767f8e, { tex: 'metal' });
  const brass = lowMat(0xe8b240, { tex: 'brass' });
  const brassDark = lowMat(0xc28c2b, { tex: 'brass' });
  const copper = lowMat(0xcc7035, { tex: 'brass' });
  const foamMat = lowMat(0xfff6dc, { tex: 'foam' });
  const dialMat = specialMat('pressureGauge');
  const boreMat = lowMat(0x1a0f08, { tex: 'none' });

  // Segédfüggvény: fogazott bronz/réz fogaskerék az aknába
  const buildGear = (radius, teeth, mat) => {
    const gg = new THREE.Group();
    const hub = new THREE.Mesh(getCylGeo(radius, radius, 0.055, 10), mat);
    hub.rotation.x = Math.PI / 2;
    gg.add(hub);
    const center = new THREE.Mesh(getCylGeo(radius * 0.36, radius * 0.36, 0.075, 8), ironDark);
    center.rotation.x = Math.PI / 2;
    gg.add(center);
    const toothGeo = getBoxGeo(radius * 0.28, radius * 0.32, 0.05);
    for (let i = 0; i < teeth; i++) {
      const a = (i / teeth) * Math.PI * 2;
      const tooth = new THREE.Mesh(toothGeo, mat);
      tooth.position.set(Math.cos(a) * (radius + radius * 0.08), Math.sin(a) * (radius + radius * 0.08), 0);
      tooth.rotation.z = a;
      gg.add(tooth);
    }
    return gg;
  };

  // Segédfüggvény: oldalra szerelhető nyomásmérő óra (sárgaréz keret, számlap, mutató)
  const buildPressureGauge = (gx, gy, gz, sideSign = 1) => {
    const pg = new THREE.Group();
    pg.position.set(gx, gy, gz);
    const bezel = new THREE.Mesh(getCylGeo(0.115, 0.115, 0.055, 10), brass);
    bezel.rotation.z = Math.PI / 2;
    pg.add(bezel);
    const face = new THREE.Mesh(getCylGeo(0.088, 0.088, 0.062, 10), dialMat);
    face.rotation.z = Math.PI / 2;
    pg.add(face);
    const needle = new THREE.Mesh(getBoxGeo(0.068, 0.016, 0.065), ironDark);
    needle.position.set(sideSign * 0.008, 0.018, 0.015);
    needle.rotation.x = -0.65;
    pg.add(needle);
    return pg;
  };

  // 1. PADLÓ CSAPÓAJTÓ & NYITOTT AKNA (kör fa talpazat négyzet kivágással, valódi 3D mélységgel!)
  const deck = new THREE.Mesh(getPitDeckGeo(), woodDeck);
  deck.position.y = 0.0;
  deck.receiveShadow = true;
  g.add(deck);

  const trimRing = new THREE.Mesh(
    getCylGeo(0.96, 0.99, 0.09, 16),
    new THREE.MeshLambertMaterial({
      color: level === 1 ? 0x5c371c : level === 2 ? 0x4b4f59 : 0x3b3f48,
      flatShading: true,
    })
  );
  trimRing.position.y = 0.035;
  g.add(trimRing);

  // Sötét aknafenék és 4 belső faburkolatú aknafal
  const pitBottom = new THREE.Mesh(getBoxGeo(0.92, 0.02, 0.92), boreMat);
  pitBottom.position.y = 0.01;
  g.add(pitBottom);

  for (const [wx, wz, bw, bd] of [
    [0, -0.45, 0.92, 0.04],
    [0, 0.45, 0.92, 0.04],
    [-0.45, 0, 0.04, 0.92],
    [0.45, 0, 0.04, 0.92],
  ]) {
    const wall = new THREE.Mesh(getBoxGeo(bw, 0.2, bd), woodPit);
    wall.position.set(wx, 0.1, wz);
    g.add(wall);
  }

  // Négyzet alakú fém aknakeret + sarokszegecsek
  const rimBarH = getBoxGeo(1.06, 0.055, 0.08);
  const rimBarV = getBoxGeo(0.08, 0.055, 1.06);
  for (const dz of [-0.49, 0.49]) {
    const bar = new THREE.Mesh(rimBarH, iron);
    bar.position.set(0, 0.215, dz);
    g.add(bar);
  }
  for (const dx of [-0.49, 0.49]) {
    const bar = new THREE.Mesh(rimBarV, iron);
    bar.position.set(dx, 0.215, 0);
    g.add(bar);
  }
  const rivetMat = level >= 3 ? brass : ironLight;
  const rivetGeo = getCylGeo(0.026, 0.026, 0.07, 6);
  for (const rx of [-0.49, 0, 0.49]) {
    for (const rz of [-0.49, 0.49]) {
      const rv = new THREE.Mesh(rivetGeo, rivetMat);
      rv.position.set(rx, 0.22, rz);
      g.add(rv);
    }
  }

  // NYITOTT FA CSAPÓAJTÓ (-X oldalon, kifelé nyitva ~116°, pántokkal, kulcslyukkal és láncokkal!)
  const trapdoorBaseAngle = 2.02;
  const trapdoorPivot = new THREE.Group();
  trapdoorPivot.position.set(-0.49, 0.23, 0);
  trapdoorPivot.rotation.z = trapdoorBaseAngle;

  const doorBody = new THREE.Mesh(getBoxGeo(0.92, 0.058, 0.9), wood);
  doorBody.position.set(0.46, 0, 0);
  doorBody.castShadow = true;
  trapdoorPivot.add(doorBody);

  // Deszkaközök a csapóajtón (mindkét oldalon látható)
  for (const pz of [-0.22, 0, 0.22]) {
    const seam = new THREE.Mesh(getBoxGeo(0.84, 0.068, 0.022), woodDark);
    seam.position.set(0.46, 0, pz);
    trapdoorPivot.add(seam);
  }
  // Vaspánt keret az ajtó szélein
  for (const sz of [-0.44, 0.44]) {
    const strap = new THREE.Mesh(getBoxGeo(0.94, 0.072, 0.06), iron);
    strap.position.set(0.46, 0, sz);
    trapdoorPivot.add(strap);
  }
  for (const sx of [0.03, 0.89]) {
    const strap = new THREE.Mesh(getBoxGeo(0.06, 0.072, 0.94), iron);
    strap.position.set(sx, 0, 0);
    trapdoorPivot.add(strap);
  }
  // Középső keresztmerevítő & kulcslyukas zárlap a nyitott belső oldalon
  const lockPlate = new THREE.Mesh(getBoxGeo(0.18, 0.078, 0.14), ironLight);
  lockPlate.position.set(0.72, 0, 0);
  trapdoorPivot.add(lockPlate);
  const keyhole = new THREE.Mesh(getBoxGeo(0.07, 0.086, 0.035), boreMat);
  keyhole.position.set(0.72, 0, 0);
  trapdoorPivot.add(keyhole);

  // Zsanérok
  for (const hz of [-0.3, 0.3]) {
    const hinge = new THREE.Mesh(getCylGeo(0.042, 0.042, 0.14, 6), ironDark);
    hinge.rotation.x = Math.PI / 2;
    hinge.position.set(0, 0, hz);
    trapdoorPivot.add(hinge);
  }
  g.add(trapdoorPivot);

  // Két oldalsó tartólánc a nyitott csapóajtó és az aknakeret között
  const linkGeo = getTorusGeo(0.036, 0.013, 5, 7);
  for (const cz of [-0.43, 0.43]) {
    const x0 = -0.2;
    const y0 = 0.24;
    const x1 = -0.71;
    const y1 = 0.67;
    for (let i = 0; i < 6; i++) {
      const t = (i + 0.5) / 6;
      const sag = Math.sin(t * Math.PI) * 0.04;
      const link = new THREE.Mesh(linkGeo, ironDark);
      link.position.set(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t - sag, cz);
      link.rotation.y = i % 2 === 0 ? 0.2 : Math.PI / 2 + 0.2;
      g.add(link);
    }
  }

  // 2. ALAGSORI KORSÓTÁR ÉS FOGASKEREKEK AZ AKNÁBAN (2. és 3. szinten!)
  const gears = [];
  if (level >= 2) {
    // Fogaskerekek az akna bal oldalán
    const gBig = buildGear(0.14, 9, brassDark);
    gBig.position.set(-0.29, 0.14, 0.06);
    gBig.rotation.y = Math.PI / 2;
    g.add(gBig);
    gears.push({ mesh: gBig, speed: 6.5 });

    const gSmall = buildGear(0.095, 7, brass);
    gSmall.position.set(-0.29, 0.15, -0.17);
    gSmall.rotation.y = Math.PI / 2;
    g.add(gSmall);
    gears.push({ mesh: gSmall, speed: -9.5 });

    // Alagsori korsótár (kis polc az akna hátsó-jobb sarkában, jól láthatóan!)
    const shelf = new THREE.Mesh(getBoxGeo(0.42, 0.045, 0.24), woodDark);
    shelf.position.set(0.22, 0.08, -0.31);
    g.add(shelf);

    const mugOffsets = level === 2 ? [0.12, 0.31] : [0.07, 0.22, 0.36];
    for (const mx of mugOffsets) {
      const miniMug = createBeerMugMesh(0.46);
      miniMug.position.set(mx, 0.1, -0.3);
      miniMug.rotation.y = -0.35;
      g.add(miniMug);
    }
  }

  // 3. szint extra: külső réz nyomáscső az akna bal oldalán + kifröccsent sörhab az aknaperemen!
  if (level >= 3) {
    const extPipeV = new THREE.Mesh(getCylGeo(0.04, 0.04, 0.34, 7), copper);
    extPipeV.position.set(-0.62, 0.24, 0.36);
    extPipeV.rotation.z = 0.22;
    g.add(extPipeV);
    const extPipeH = new THREE.Mesh(getCylGeo(0.04, 0.04, 0.22, 7), copper);
    extPipeH.rotation.z = Math.PI / 2;
    extPipeH.position.set(-0.52, 0.12, 0.36);
    g.add(extPipeH);
    const extRing = new THREE.Mesh(getCylGeo(0.058, 0.058, 0.05, 7), brass);
    extRing.position.set(-0.66, 0.38, 0.36);
    g.add(extRing);

    // Kifröccsent sörhab foltok az aknakereten
    for (const [fx, fz, sc] of [
      [0.36, 0.49, 0.14],
      [0.49, 0.28, 0.11],
      [-0.22, 0.51, 0.12],
      [0.14, 0.52, 0.09],
    ]) {
      const puddle = new THREE.Mesh(getDodecaGeo(sc), foamMat);
      puddle.position.set(fx, 0.24, fz);
      puddle.scale.set(1.35, 0.35, 1.15);
      g.add(puddle);
    }
  }

  // Újratöltéskor az alagsorból felbukkanó friss söröskorsó
  const reloadProp = createBeerMugMesh(0.62);
  reloadProp.position.set(0.24, 0.06, -0.22);
  reloadProp.visible = false;
  g.add(reloadProp);

  // 3. KIEMELŐ RUGÓ (Lv1) VAGY OLLÓS LIFTSZERKEZET (Lv2-3)
  const liftGroup = new THREE.Group();
  liftGroup.position.set(0, 0.02, 0);
  g.add(liftGroup);

  if (level === 1) {
    // 1. SZINT: Acél spirálrugó az akna közepén
    const springBase = new THREE.Mesh(getCylGeo(0.22, 0.26, 0.06, 8), ironDark);
    springBase.position.y = 0.03;
    liftGroup.add(springBase);

    const springPole = new THREE.Mesh(getCylGeo(0.05, 0.05, 0.48, 6), iron);
    springPole.position.y = 0.27;
    liftGroup.add(springPole);

    const coilGeo = getTorusGeo(0.16, 0.036, 6, 10);
    for (let i = 0; i < 5; i++) {
      const coil = new THREE.Mesh(coilGeo, i % 2 === 0 ? ironLight : iron);
      coil.rotation.x = Math.PI / 2 + 0.12;
      coil.position.y = 0.1 + i * 0.095;
      liftGroup.add(coil);
    }

    const springTop = new THREE.Mesh(getCylGeo(0.21, 0.18, 0.06, 8), iron);
    springTop.position.y = 0.54;
    liftGroup.add(springTop);
  } else {
    // 2. & 3. SZINT: Kiemelő X-ollós liftszerkezet + rézperemes emelőlap
    const basePlate = new THREE.Mesh(getBoxGeo(0.56, 0.05, 0.56), ironDark);
    basePlate.position.y = 0.025;
    liftGroup.add(basePlate);

    const strutMat = level === 2 ? brassDark : ironLight;
    const strutGeo = getBoxGeo(0.065, 0.62, 0.055);
    const pinGeo = getCylGeo(0.04, 0.04, 0.09, 7);
    for (const sz of [-0.21, 0.21]) {
      const armA = new THREE.Mesh(strutGeo, strutMat);
      armA.position.set(0, 0.31, sz);
      armA.rotation.z = 0.62;
      liftGroup.add(armA);

      const armB = new THREE.Mesh(strutGeo, strutMat);
      armB.position.set(0, 0.31, sz);
      armB.rotation.z = -0.62;
      liftGroup.add(armB);

      const pin = new THREE.Mesh(pinGeo, brass);
      pin.rotation.x = Math.PI / 2;
      pin.position.set(0, 0.31, sz);
      liftGroup.add(pin);
    }
    // Belső vezető oszlop
    const centerRod = new THREE.Mesh(getCylGeo(0.055, 0.055, 0.56, 6), ironDark);
    centerRod.position.y = 0.3;
    liftGroup.add(centerRod);

    // Felső réz emelőplatform sarokcsavarokkal
    const platW = level === 2 ? 0.58 : 0.68;
    const platH = level === 2 ? 0.075 : 0.095;
    const plat = new THREE.Mesh(getBoxGeo(platW, platH, platW), level === 2 ? brass : iron);
    plat.position.y = 0.6;
    plat.castShadow = true;
    liftGroup.add(plat);

    const platTrim = new THREE.Mesh(getBoxGeo(platW + 0.04, 0.035, platW + 0.04), brass);
    platTrim.position.y = 0.6 + platH * 0.38;
    liftGroup.add(platTrim);
  }

  // 4. FORGÓ ÓRIÁS SÖRÖSKORSÓ ÁGYÚFEJ (célpont felé fordul +Z irányba!)
  const headBaseY = level === 1 ? 0.6 : level === 2 ? 0.68 : 0.72;
  const head = new THREE.Group();
  head.position.set(0, headBaseY, 0);
  g.add(head);

  // Visszarúgás csoport (lövéskor hátrarúg!)
  const recoilGroup = new THREE.Group();
  head.add(recoilGroup);

  const steamPuffs = [];

  if (level === 1) {
    // --- 1. SZINT: KIS KORSÓ-KILÖVŐ ---
    const pivotBase = new THREE.Mesh(getCylGeo(0.18, 0.22, 0.1, 8), ironDark);
    pivotBase.position.y = 0.04;
    head.add(pivotBase);

    const mugBarrel = new THREE.Group();
    mugBarrel.position.set(0, 0.24, 0.04);
    mugBarrel.rotation.x = -0.58; // Felfelé-előre (+Z) megdöntve!
    recoilGroup.add(mugBarrel);

    // Fa korsótest (hordódongás)
    const body = new THREE.Mesh(getCylGeo(0.245, 0.195, 0.56, 10), woodLight);
    body.rotation.x = Math.PI / 2;
    body.castShadow = true;
    mugBarrel.add(body);

    // Fa dongák a korsó körül
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const stave = new THREE.Mesh(getBoxGeo(0.045, 0.035, 0.53), wood);
      stave.position.set(Math.cos(a) * 0.215, Math.sin(a) * 0.215, 0);
      stave.rotation.z = a;
      mugBarrel.add(stave);
    }

    // Két sötét vaspánt
    for (const [bz, br] of [
      [-0.14, 0.22],
      [0.14, 0.245],
    ]) {
      const band = new THREE.Mesh(getCylGeo(br, br, 0.06, 10), iron);
      band.rotation.x = Math.PI / 2;
      band.position.z = bz;
      mugBarrel.add(band);
    }

    // Fa perem + sötét torkolat + kibuggyanó sörhab!
    const rim = new THREE.Mesh(getTorusGeo(0.22, 0.036, 6, 10), woodRim);
    rim.position.z = 0.28;
    mugBarrel.add(rim);

    const bore = new THREE.Mesh(getCylGeo(0.19, 0.19, 0.06, 10), boreMat);
    bore.rotation.x = Math.PI / 2;
    bore.position.z = 0.265;
    mugBarrel.add(bore);

    for (const [fx, fy, fz, fr] of [
      [0, -0.13, 0.3, 0.095],
      [-0.12, -0.09, 0.29, 0.075],
      [0.11, -0.08, 0.29, 0.07],
      [0, -0.21, 0.27, 0.065],
    ]) {
      const fp = new THREE.Mesh(getDodecaGeo(fr), foamMat);
      fp.position.set(fx, fy, fz);
      mugBarrel.add(fp);
    }

    // Masszív fém korsófül a korsó tetején/hátulján
    const hFront = new THREE.Mesh(getBoxGeo(0.07, 0.16, 0.07), ironLight);
    hFront.position.set(0, 0.28, 0.12);
    mugBarrel.add(hFront);
    const hBack = new THREE.Mesh(getBoxGeo(0.07, 0.16, 0.07), ironLight);
    hBack.position.set(0, 0.26, -0.14);
    mugBarrel.add(hBack);
    const hBar = new THREE.Mesh(getBoxGeo(0.075, 0.07, 0.33), iron);
    hBar.position.set(0, 0.36, -0.01);
    mugBarrel.add(hBar);
  } else if (level === 2) {
    // --- 2. SZINT: MEGERŐSÍTETT KORSÓ-ÁGYÚ (Óriás korsó, sárgaréz-fa fül, nyomásmérő, rézcsövek!) ---
    const swivel = new THREE.Mesh(getCylGeo(0.28, 0.32, 0.08, 10), ironDark);
    swivel.position.y = 0.04;
    head.add(swivel);

    for (const sx of [-0.26, 0.26]) {
      const cheek = new THREE.Mesh(getBoxGeo(0.08, 0.26, 0.34), iron);
      cheek.position.set(sx, 0.16, -0.02);
      head.add(cheek);
    }

    const mugBarrel = new THREE.Group();
    mugBarrel.position.set(0, 0.34, 0.04);
    mugBarrel.rotation.x = -0.52;
    recoilGroup.add(mugBarrel);

    // Óriás fa söröskorsó test (hasas, donga bordákkal)
    const body = new THREE.Mesh(getCylGeo(0.33, 0.265, 0.74, 10), woodLight);
    body.rotation.x = Math.PI / 2;
    body.castShadow = true;
    mugBarrel.add(body);

    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const stave = new THREE.Mesh(getBoxGeo(0.055, 0.04, 0.7), wood);
      stave.position.set(Math.cos(a) * 0.295, Math.sin(a) * 0.295, 0);
      stave.rotation.z = a;
      mugBarrel.add(stave);
    }

    // Két vastag szegecselt acél abroncs
    for (const [bz, br] of [
      [-0.18, 0.295],
      [0.18, 0.332],
    ]) {
      const band = new THREE.Mesh(getCylGeo(br, br, 0.085, 10), ironLight);
      band.rotation.x = Math.PI / 2;
      band.position.z = bz;
      mugBarrel.add(band);
      for (let r = 0; r < 6; r++) {
        const ra = (r / 6) * Math.PI * 2 + 0.3;
        const bolt = new THREE.Mesh(getSphereGeo(0.024, 5, 4), ironDark);
        bolt.position.set(Math.cos(ra) * (br + 0.01), Math.sin(ra) * (br + 0.01), bz);
        mugBarrel.add(bolt);
      }
    }

    // Vastag fa torkolatperem + sötét belső + bőséges kicsorduló sörhab!
    const rim = new THREE.Mesh(getTorusGeo(0.3, 0.048, 6, 12), woodRim);
    rim.position.z = 0.37;
    mugBarrel.add(rim);

    const bore = new THREE.Mesh(getCylGeo(0.26, 0.26, 0.08, 10), boreMat);
    bore.rotation.x = Math.PI / 2;
    bore.position.z = 0.35;
    mugBarrel.add(bore);

    for (const [fx, fy, fz, fr] of [
      [0, -0.17, 0.4, 0.125],
      [-0.16, -0.12, 0.39, 0.095],
      [0.15, -0.11, 0.39, 0.09],
      [0.04, -0.28, 0.37, 0.08],
      [-0.11, -0.25, 0.35, 0.07],
    ]) {
      const fp = new THREE.Mesh(getDodecaGeo(fr), foamMat);
      fp.position.set(fx, fy, fz);
      mugBarrel.add(fp);
    }

    // Díszes, vaskos fa + sárgaréz korsófül a korsó tetején
    const hFront = new THREE.Mesh(getBoxGeo(0.11, 0.22, 0.1), brass);
    hFront.position.set(0, 0.37, 0.15);
    mugBarrel.add(hFront);
    const hBack = new THREE.Mesh(getBoxGeo(0.11, 0.22, 0.1), brass);
    hBack.position.set(0, 0.34, -0.19);
    mugBarrel.add(hBack);
    const hGrip = new THREE.Mesh(getBoxGeo(0.095, 0.095, 0.38), wood);
    hGrip.position.set(0, 0.47, -0.02);
    mugBarrel.add(hGrip);
    const hCapF = new THREE.Mesh(getBoxGeo(0.125, 0.06, 0.11), brass);
    hCapF.position.set(0, 0.48, 0.15);
    mugBarrel.add(hCapF);
    const hCapB = new THREE.Mesh(getBoxGeo(0.125, 0.06, 0.11), brass);
    hCapB.position.set(0, 0.46, -0.19);
    mugBarrel.add(hCapB);

    // Nyomásmérő óra mindkét oldalon + ívelt rézcsövek az ágyú alatt!
    mugBarrel.add(buildPressureGauge(-0.33, 0.02, -0.01, -1));
    mugBarrel.add(buildPressureGauge(0.33, 0.02, -0.01, 1));

    for (const sx of [-0.22, 0.22]) {
      const pipeLong = new THREE.Mesh(getCylGeo(0.036, 0.036, 0.46, 7), copper);
      pipeLong.rotation.x = Math.PI / 2;
      pipeLong.position.set(sx, -0.29, 0.05);
      mugBarrel.add(pipeLong);
      const pipeFront = new THREE.Mesh(getCylGeo(0.036, 0.036, 0.14, 7), copper);
      pipeFront.position.set(sx, -0.24, 0.26);
      mugBarrel.add(pipeFront);
      const pipeCollar = new THREE.Mesh(getCylGeo(0.052, 0.052, 0.05, 7), brass);
      pipeCollar.rotation.x = Math.PI / 2;
      pipeCollar.position.set(sx, -0.29, 0.05);
      mugBarrel.add(pipeCollar);
    }
    const underPipe = new THREE.Mesh(getCylGeo(0.036, 0.036, 0.44, 7), copper);
    underPipe.rotation.z = Math.PI / 2;
    underPipe.position.set(0, -0.34, 0.24);
    mugBarrel.add(underPipe);
  } else {
    // --- 3. SZINT: MESTER KORSÓ-ÁGYÚ (MAX) — HÁROMCSÖVŰ SÁRGARÉZ-FA GATLING KORSÓ-ÁGYÚ! ---
    const swivel = new THREE.Mesh(getCylGeo(0.34, 0.38, 0.1, 12), ironDark);
    swivel.position.y = 0.05;
    head.add(swivel);

    for (const sx of [-0.36, 0.36]) {
      const trunnion = new THREE.Mesh(getBoxGeo(0.1, 0.32, 0.4), iron);
      trunnion.position.set(sx, 0.18, -0.02);
      head.add(trunnion);
      const hub = new THREE.Mesh(getCylGeo(0.09, 0.09, 0.12, 8), brass);
      hub.rotation.z = Math.PI / 2;
      hub.position.set(sx, 0.28, -0.02);
      head.add(hub);
    }

    const masterCannon = new THREE.Group();
    masterCannon.position.set(0, 0.38, 0.04);
    masterCannon.rotation.x = -0.46;
    recoilGroup.add(masterCannon);

    // Masszív aranyozott réz & tölgyfa fődob
    const drumCore = new THREE.Mesh(getCylGeo(0.38, 0.34, 0.64, 12), wood);
    drumCore.rotation.x = Math.PI / 2;
    drumCore.position.z = -0.04;
    drumCore.castShadow = true;
    masterCannon.add(drumCore);

    // 3 vastag sárgaréz páncélabroncs + elülső zárókorong
    for (const [bz, br, bh] of [
      [-0.31, 0.365, 0.09],
      [-0.04, 0.4, 0.1],
      [0.24, 0.405, 0.11],
    ]) {
      const band = new THREE.Mesh(getCylGeo(br, br, bh, 12), brass);
      band.rotation.x = Math.PI / 2;
      band.position.z = bz;
      masterCannon.add(band);
    }
    const frontCap = new THREE.Mesh(getCylGeo(0.37, 0.37, 0.05, 12), ironDark);
    frontCap.rotation.x = Math.PI / 2;
    frontCap.position.z = 0.29;
    masterCannon.add(frontCap);

    // HÁROM (3) CSILLOGÓ SÁRGARÉZ TORKOLATÚ CSŐ HÁROMSZÖG ELRENDEZÉSBEN!
    const barrelOffsets = [
      [-0.175, 0.125],
      [0.175, 0.125],
      [0, -0.155],
    ];
    for (const [bx, by] of barrelOffsets) {
      const sleeve = new THREE.Mesh(getCylGeo(0.132, 0.145, 0.32, 10), iron);
      sleeve.rotation.x = Math.PI / 2;
      sleeve.position.set(bx, by, 0.42);
      masterCannon.add(sleeve);

      const collar = new THREE.Mesh(getCylGeo(0.162, 0.135, 0.11, 10), brass);
      collar.rotation.x = Math.PI / 2;
      collar.position.set(bx, by, 0.59);
      masterCannon.add(collar);

      const bore = new THREE.Mesh(getCylGeo(0.112, 0.112, 0.05, 8), boreMat);
      bore.rotation.x = Math.PI / 2;
      bore.position.set(bx, by, 0.625);
      masterCannon.add(bore);

      // Kicsorduló sörhab mindhárom csőszájban!
      const foamA = new THREE.Mesh(getDodecaGeo(0.085), foamMat);
      foamA.position.set(bx, by - 0.06, 0.65);
      masterCannon.add(foamA);
      const foamB = new THREE.Mesh(getDodecaGeo(0.06), foamMat);
      foamB.position.set(bx + 0.06, by - 0.02, 0.64);
      masterCannon.add(foamB);
    }

    // Ívelt réz/sárgaréz cső-fogantyú a fődob tetején
    const hFront = new THREE.Mesh(getCylGeo(0.045, 0.05, 0.22, 7), brass);
    hFront.position.set(0, 0.44, 0.14);
    masterCannon.add(hFront);
    const hBack = new THREE.Mesh(getCylGeo(0.045, 0.05, 0.22, 7), brass);
    hBack.position.set(0, 0.42, -0.16);
    masterCannon.add(hBack);
    const hTop = new THREE.Mesh(getCylGeo(0.048, 0.048, 0.34, 7), copper);
    hTop.rotation.x = Math.PI / 2;
    hTop.position.set(0, 0.54, -0.01);
    masterCannon.add(hTop);

    // Hátsó-felső gőzszelep + animált fehér gőzpamacsok!
    const whistle = new THREE.Mesh(getCylGeo(0.045, 0.06, 0.18, 7), brass);
    whistle.position.set(0, 0.42, -0.32);
    masterCannon.add(whistle);
    const whistleCap = new THREE.Mesh(getCylGeo(0.075, 0.045, 0.06, 7), copper);
    whistleCap.position.set(0, 0.52, -0.32);
    masterCannon.add(whistleCap);

    for (let i = 0; i < 2; i++) {
      const puff = new THREE.Mesh(getDodecaGeo(0.105 + i * 0.03), foamMat);
      puff.position.set(0, 0.66 + i * 0.17, -0.36 - i * 0.08);
      masterCannon.add(puff);
      steamPuffs.push({ mesh: puff, phase: i * 0.5, baseY: 0.62, baseZ: -0.35 });
    }

    // Oldalsó ívelt rézcső-hálózat + nyomásmérők mindkét oldalon!
    for (const sx of [-1, 1]) {
      masterCannon.add(buildPressureGauge(sx * 0.42, 0.04, -0.04, sx));
      const sidePipe = new THREE.Mesh(getCylGeo(0.038, 0.038, 0.52, 7), copper);
      sidePipe.rotation.x = Math.PI / 2;
      sidePipe.position.set(sx * 0.38, -0.18, -0.02);
      masterCannon.add(sidePipe);
      const elbow = new THREE.Mesh(getCylGeo(0.052, 0.052, 0.07, 7), brass);
      elbow.rotation.x = Math.PI / 2;
      elbow.position.set(sx * 0.38, -0.18, 0.22);
      masterCannon.add(elbow);
    }
  }

  g.userData = {
    typeId: 'sorcsap',
    level,
    head,
    recoilGroup,
    liftGroup,
    gears,
    steamPuffs,
    arm: null,
    trapdoorPivot,
    trapdoorBaseAngle,
    reloadProp,
    trimRing,
    isTripleBarrel: level >= 3,
  };
  return g;
}

// Szivárványos világító koktélfolyadék textúra a Koktélágyú tartályaihoz!
let rainbowCocktailTex = null;
function getRainbowCocktailTexture() {
  if (rainbowCocktailTex) return rainbowCocktailTex;
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 128);
  g.addColorStop(0, '#ff64b4');
  g.addColorStop(0.35, '#ff8ce0');
  g.addColorStop(0.68, '#5ae4ee');
  g.addColorStop(1, '#ffe066');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 128);
  // Apró csillogó buborékok a tartályban
  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  for (let i = 0; i < 18; i++) {
    ctx.beginPath();
    ctx.arc((i * 19 + 7) % 58 + 3, (i * 29 + 11) % 116 + 6, 1.8 + (i % 3), 0, Math.PI * 2);
    ctx.fill();
  }
  rainbowCocktailTex = new THREE.CanvasTexture(c);
  rainbowCocktailTex.colorSpace = THREE.SRGBColorSpace;
  return rainbowCocktailTex;
}

// 3 szintű, részletes low-poly KOKTÉLÁGYÚ (a beküldött Koktélágyú toronyterv alapján!)
function createCocktailCannonMesh(level = 1) {
  const g = new THREE.Group();
  const wood = lowMat(0x84542b, { tex: 'wood' });
  const woodDark = lowMat(0x573418, { tex: 'wood' });
  const woodDeck = lowMat(0xa26c3a, { tex: 'wood' });
  const brass = lowMat(0xe4b03f, { tex: 'brass' });
  const copper = lowMat(0xcc7035, { tex: 'brass' });
  const iron = lowMat(0x4b515c, { tex: 'metal' });
  const steelLight = lowMat(0x9099a6, { tex: 'metal' });
  const glassTint = lowMat(0xd8f3f8, { opacity: 0.45, tex: 'none' });
  const lemonMat = specialMat('lemonSlice');
  const redUmbMat = specialMat('umbrellaStripes');
  const liquidMat = new THREE.MeshBasicMaterial({ map: getRainbowCocktailTexture() });

  // Forgatható fa talpazat
  const deck = new THREE.Mesh(getCylGeo(0.92, 0.96, 0.14, 14), woodDeck);
  deck.position.y = 0.08;
  deck.receiveShadow = true;
  g.add(deck);

  // Talpazat perem (2-3. szinten fogaskerekes szegély!)
  const trimRing = new THREE.Mesh(
    getCylGeo(0.96, 0.99, 0.12, 14),
    new THREE.MeshLambertMaterial({ color: level === 1 ? 0x623b1e : 0x523219, flatShading: true })
  );
  trimRing.position.y = 0.04;
  g.add(trimRing);

  if (level >= 2) {
    // Fogaskerekes réz alsó gyűrű (12 fog a talpazat alatt)
    const toothGeo = getBoxGeo(0.14, 0.12, 0.16);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const tooth = new THREE.Mesh(toothGeo, brass);
      tooth.position.set(Math.cos(a) * 0.94, 0.06, Math.sin(a) * 0.94);
      tooth.rotation.y = -a;
      g.add(tooth);
    }
  }

  // Csapóajtós pohártár (2-3. szinten 3 pici pohárral a rekeszben!)
  const hole = new THREE.Mesh(getBoxGeo(0.46, 0.08, 0.42), lowMat(0x1a120c));
  hole.position.set(-0.34, 0.14, 0.36);
  g.add(hole);

  if (level >= 2) {
    for (const gx of [-0.46, -0.34, -0.22]) {
      const miniGlass = new THREE.Mesh(getConeGeo(0.06, 0.1, 6), lowMat(0xdcf5fa));
      miniGlass.rotation.x = Math.PI;
      miniGlass.position.set(gx, 0.16, 0.36);
      g.add(miniGlass);
    }
  }

  const trapdoorPivot = new THREE.Group();
  trapdoorPivot.position.set(-0.34, 0.17, 0.15);
  const doorMesh = new THREE.Mesh(getBoxGeo(0.46, 0.06, 0.42), wood);
  doorMesh.position.set(0, 0.02, 0.21);
  trapdoorPivot.add(doorMesh);
  const latch = new THREE.Mesh(getBoxGeo(0.12, 0.07, 0.09), brass);
  latch.position.set(0, 0.05, 0.34);
  trapdoorPivot.add(latch);
  g.add(trapdoorPivot);

  const reloadProp = createDrinkPropMesh('koktel');
  reloadProp.position.set(-0.34, 0.02, 0.36);
  reloadProp.scale.setScalar(0.8);
  reloadProp.visible = false;
  g.add(reloadProp);

  // Forgó felső egység (célpont felé fordul lövéskor!)
  const head = new THREE.Group();
  head.position.set(0, 0.15, 0);
  g.add(head);

  // Segédfüggvény: csuklós réz robotkar (Citrom-adagoló vagy Esernyő-behelyező animált könyökkel!)
  const buildRobotArm = (rx, rz, rotY, propType = 'lemon', scale = 1) => {
    const ag = new THREE.Group();
    ag.position.set(rx, 0, rz);
    ag.rotation.y = rotY;
    ag.scale.setScalar(scale);

    const ped = new THREE.Mesh(getCylGeo(0.11, 0.15, 0.18, 8), brass);
    ped.position.y = 0.09;
    ag.add(ped);

    const lower = new THREE.Mesh(getBoxGeo(0.09, 0.46, 0.09), brass);
    lower.position.set(0, 0.36, -0.06);
    lower.rotation.x = -0.35;
    ag.add(lower);

    const elbow = new THREE.Mesh(getCylGeo(0.09, 0.09, 0.12, 8), copper);
    elbow.rotation.z = Math.PI / 2;
    elbow.position.set(0, 0.56, -0.14);
    ag.add(elbow);

    const upperPivot = new THREE.Group();
    upperPivot.position.set(0, 0.56, -0.14);
    ag.add(upperPivot);

    const upper = new THREE.Mesh(getBoxGeo(0.08, 0.4, 0.08), brass);
    upper.position.set(0, 0.06, 0.18);
    upper.rotation.x = 1.05;
    upperPivot.add(upper);

    if (propType === 'lemon') {
      const lemon = new THREE.Mesh(getCylGeo(0.11, 0.11, 0.04, 8), lemonMat);
      lemon.rotation.z = Math.PI / 2;
      lemon.position.set(0, -0.04, 0.38);
      upperPivot.add(lemon);
    } else if (propType === 'umbrella') {
      const stick = new THREE.Mesh(getCylGeo(0.018, 0.018, 0.26, 5), lowMat(0xf4e4c1));
      stick.position.set(0, -0.08, 0.36);
      stick.rotation.x = 0.25;
      upperPivot.add(stick);
      const canopy = new THREE.Mesh(getConeGeo(0.18, 0.11, 7), redUmbMat);
      canopy.position.set(0, 0.02, 0.39);
      canopy.rotation.x = 0.25;
      upperPivot.add(canopy);
    }
    return { group: ag, upperPivot };
  };

  // Segédfüggvény: világító szivárványos keverő tartály + rézcső + nyomásmérő
  const buildMixingTank = (tx, tz, scale = 1) => {
    const tg = new THREE.Group();
    tg.position.set(tx, 0, tz);
    tg.scale.setScalar(scale);

    const foot = new THREE.Mesh(getCylGeo(0.24, 0.28, 0.16, 8), brass);
    foot.position.y = 0.08;
    tg.add(foot);

    const liquid = new THREE.Mesh(getCylGeo(0.2, 0.2, 0.52, 8), liquidMat);
    liquid.position.y = 0.44;
    tg.add(liquid);

    const shell = new THREE.Mesh(getCylGeo(0.24, 0.24, 0.72, 6), glassTint);
    shell.position.y = 0.52;
    tg.add(shell);

    const cap = new THREE.Mesh(getCylGeo(0.22, 0.26, 0.14, 6), brass);
    cap.position.y = 0.92;
    tg.add(cap);

    // Oldalsó réz nyomáscső + kis fehér nyomásmérő
    const pipe = new THREE.Mesh(getCylGeo(0.032, 0.032, 0.68, 6), copper);
    pipe.position.set(0.28, 0.64, 0);
    tg.add(pipe);
    const topPipe = new THREE.Mesh(getCylGeo(0.032, 0.032, 0.3, 6), copper);
    topPipe.rotation.z = Math.PI / 2;
    topPipe.position.set(0.14, 0.98, 0);
    tg.add(topPipe);
    const dial = new THREE.Mesh(getCylGeo(0.09, 0.09, 0.05, 8), lowMat(0xf7f1df));
    dial.rotation.x = Math.PI / 2;
    dial.position.set(0.28, 0.62, 0.05);
    tg.add(dial);

    return tg;
  };

  // Rugós katapult-kanál (arm: tüzeléskor előrecsap!)
  const buildCatapultSpoon = (cx, cz, isSteel = false) => {
    const cg = new THREE.Group();
    cg.position.set(cx, 0, cz);

    const plate = new THREE.Mesh(getBoxGeo(0.42, 0.08, 0.56), isSteel ? iron : woodDark);
    plate.position.y = 0.04;
    cg.add(plate);

    for (const sx of [-0.14, 0.14]) {
      const cheek = new THREE.Mesh(getBoxGeo(0.07, 0.26, 0.28), isSteel ? steelLight : wood);
      cheek.position.set(sx, 0.18, 0.1);
      cg.add(cheek);
    }

    // Látható acél spirálrugó a kanál alatt
    for (let r = 0; r < 4; r++) {
      const coil = new THREE.Mesh(getTorusGeo(0.1, 0.025, 5, 8), isSteel ? brass : iron);
      coil.rotation.x = Math.PI / 2;
      coil.position.set(0, 0.12 + r * 0.075, -0.1);
      cg.add(coil);
    }

    const arm = new THREE.Group();
    arm.position.set(0, 0.22, 0.12);
    const handle = new THREE.Mesh(getBoxGeo(0.1, 0.08, 0.66), isSteel ? steelLight : wood);
    handle.position.set(0, 0.16, -0.22);
    handle.rotation.x = 0.52;
    arm.add(handle);

    const cup = new THREE.Mesh(getCylGeo(0.19, 0.12, 0.14, 7), isSteel ? steelLight : woodDeck);
    cup.position.set(0, 0.36, -0.48);
    cup.rotation.x = 0.45;
    arm.add(cup);

    cg.add(arm);
    return { group: cg, arm };
  };

  let arm = null;
  let lemonArm = null;
  let umbrellaArm = null;

  if (level === 1) {
    // --- 1. SZINT: ALAP KOKTÉLKEVERŐ (kristály keverőtartály + 2 csuklós robotkar: citrom + esernyő + fa rugós kanál!) ---
    const bench = new THREE.Mesh(getBoxGeo(0.68, 0.08, 0.4), woodDeck);
    bench.position.set(-0.22, 0.3, -0.08);
    head.add(bench);
    for (const bx of [-0.48, 0.04]) {
      const leg = new THREE.Mesh(getBoxGeo(0.09, 0.3, 0.34), woodDark);
      leg.position.set(bx, 0.15, -0.08);
      head.add(leg);
    }

    const displayGlass = createDrinkPropMesh('koktel');
    displayGlass.position.set(-0.16, 0.34, -0.08);
    displayGlass.scale.setScalar(0.85);
    head.add(displayGlass);

    // 1. Citrom-adagoló kar + 2. Esernyő-behelyező kar (már 1. szinten mindkét robotkar animál!)
    const lArm = buildRobotArm(-0.52, -0.08, Math.PI / 2, 'lemon', 0.9);
    const uArm = buildRobotArm(-0.18, -0.46, 0, 'umbrella', 0.86);
    head.add(lArm.group, uArm.group);
    lemonArm = lArm.upperPivot;
    umbrellaArm = uArm.upperPivot;

    const miniMixer = buildMixingTank(0.24, -0.42, 0.72);
    const crank = new THREE.Mesh(getBoxGeo(0.18, 0.05, 0.05), brass);
    crank.position.set(0.42, 0.45, -0.42);
    head.add(miniMixer, crank);

    const cat = buildCatapultSpoon(0.42, 0.18, false);
    head.add(cat.group);
    arm = cat.arm;
  } else if (level === 2) {
    // --- 2. SZINT: FEJLESZTETT KOKTÉLÁGYÚ (2 robotkar + nagy szivárvány tartály + csapóajtós pohártár + rugós kanál) ---
    const centerDisk = new THREE.Mesh(getCylGeo(0.28, 0.3, 0.06, 10), brass);
    centerDisk.position.set(0.02, 0.03, 0.05);
    head.add(centerDisk);

    const displayGlass = createDrinkPropMesh('koktel');
    displayGlass.position.set(-0.26, 0.04, -0.1);
    displayGlass.scale.setScalar(0.95);
    head.add(displayGlass);

    const lArm = buildRobotArm(-0.62, -0.08, Math.PI / 2, 'lemon', 1.0);
    const uArm = buildRobotArm(-0.24, -0.52, 0, 'umbrella', 0.92);
    head.add(lArm.group, uArm.group);
    lemonArm = lArm.upperPivot;
    umbrellaArm = uArm.upperPivot;

    head.add(buildMixingTank(0.26, -0.44, 1.0));

    const cat = buildCatapultSpoon(0.44, 0.24, false);
    head.add(cat.group);
    arm = cat.arm;
  } else {
    // --- 3. SZINT: MESTER KOKTÉLGYÁR (MAX) — DUPLA szivárvány tartály, rézcsőhálózat, magas robotkarok és acél katapult! ---
    const centerDisk = new THREE.Mesh(getCylGeo(0.36, 0.38, 0.07, 12), brass);
    centerDisk.position.set(0, 0.035, 0.06);
    head.add(centerDisk);

    const displayGlass = createDrinkPropMesh('koktel');
    displayGlass.position.set(-0.28, 0.04, -0.04);
    displayGlass.scale.setScalar(1.0);
    head.add(displayGlass);

    const lArm = buildRobotArm(-0.64, -0.02, Math.PI / 2, 'lemon', 1.12);
    const uArm = buildRobotArm(-0.26, -0.46, 0, 'umbrella', 0.98);
    head.add(lArm.group, uArm.group);
    lemonArm = lArm.upperPivot;
    umbrellaArm = uArm.upperPivot;

    head.add(buildMixingTank(0.06, -0.48, 0.96));
    head.add(buildMixingTank(0.5, -0.34, 0.96));
    const bridgePipe = new THREE.Mesh(getCylGeo(0.035, 0.035, 0.52, 6), copper);
    bridgePipe.rotation.z = Math.PI / 2;
    bridgePipe.rotation.y = -0.32;
    bridgePipe.position.set(0.28, 1.04, -0.41);
    head.add(bridgePipe);

    const cat = buildCatapultSpoon(0.44, 0.28, true);
    head.add(cat.group);
    arm = cat.arm;
  }

  g.userData = {
    typeId: 'koktel',
    level,
    head,
    arm,
    lemonArm,
    umbrellaArm,
    trapdoorPivot,
    reloadProp,
    trimRing,
  };
  return g;
}

// 4 Italtorony (mechanikus csapóajtóval) és 3 Támogató Állomás
export function createTowerMesh(typeId, level = 1) {
  if (typeId === 'sorcsap') {
    return createBeerCannonMesh(level);
  }
  if (typeId === 'koktel') {
    return createCocktailCannonMesh(level);
  }

  const g = new THREE.Group();
  const wood = lowMat(0x754726, { tex: 'wood' });
  const barrelWood = lowMat(0x804e28, { tex: 'barrel' });
  const woodLight = lowMat(0x996438, { tex: 'wood' });
  const iron = lowMat(0x40444e, { tex: 'metal' });
  const brass = lowMat(0xe4b03f, { tex: 'brass' });

  // Saját anyag a fejlesztéskor aranyosodó gyűrűhöz
  const trimRing = new THREE.Mesh(
    getCylGeo(0.84, 0.88, 0.12, 9),
    new THREE.MeshLambertMaterial({ color: 0x424650, map: getSurfaceTexture('metal'), flatShading: true })
  );
  trimRing.position.y = 0.12;
  g.add(trimRing);

  const isTurret = ['palinka', 'rum'].includes(typeId);

  if (isTurret) {
    const base = new THREE.Mesh(getCylGeo(0.76, 0.82, 0.62, 10), barrelWood);
    base.position.y = 0.44;
    base.castShadow = true;
    g.add(base);
    // Vasalt abroncs a hordótalpon
    const baseHoop = new THREE.Mesh(getCylGeo(0.805, 0.82, 0.08, 10), iron);
    baseHoop.position.y = 0.44;
    g.add(baseHoop);

    const hole = new THREE.Mesh(getBoxGeo(0.46, 0.08, 0.42), lowMat(0x1b120b));
    hole.position.set(0.32, 0.74, 0.24);
    g.add(hole);

    const trapdoorPivot = new THREE.Group();
    trapdoorPivot.position.set(0.32, 0.76, 0.03);
    const doorMesh = new THREE.Mesh(getBoxGeo(0.48, 0.07, 0.44), woodLight);
    doorMesh.position.set(0, 0.02, 0.21);
    trapdoorPivot.add(doorMesh);
    const latch = new THREE.Mesh(getBoxGeo(0.14, 0.08, 0.1), brass);
    latch.position.set(0, 0.05, 0.36);
    trapdoorPivot.add(latch);
    g.add(trapdoorPivot);

    const drinkKey = typeId === 'palinka' ? 'palinka' : 'rum';
    const reloadProp = createDrinkPropMesh(drinkKey);
    reloadProp.position.set(0.32, 0.45, 0.24);
    reloadProp.scale.setScalar(0.82);
    reloadProp.visible = false;
    g.add(reloadProp);

    const head = new THREE.Group();
    head.position.set(-0.08, 0.85, -0.05);
    g.add(head);

    let arm = null;

    if (typeId === 'palinka') {
      const copper = lowMat(0xd46d2c, { tex: 'brass' });
      const still = new THREE.Mesh(getCylGeo(0.28, 0.42, 0.62, 10), copper);
      still.position.set(-0.22, 0.32, -0.18);
      still.castShadow = true;
      head.add(still);
      // Réz lepárló kupola + spirálcső
      const dome = new THREE.Mesh(getSphereGeo(0.28, 8, 6), copper);
      dome.position.set(-0.22, 0.62, -0.18);
      head.add(dome);
      const coil = new THREE.Mesh(getTorusGeo(0.14, 0.032, 6, 10), brass);
      coil.position.set(-0.22, 0.82, -0.02);
      coil.rotation.x = 0.45;
      head.add(coil);

      const frameGeo = getBoxGeo(0.1, 0.68, 0.14);
      const frameL = new THREE.Mesh(frameGeo, wood);
      frameL.position.set(-0.24, 0.35, 0.18);
      head.add(frameL);
      const frameR = new THREE.Mesh(frameGeo, wood);
      frameR.position.set(0.24, 0.35, 0.18);
      head.add(frameR);

      arm = new THREE.Group();
      arm.position.set(0, 0.45, 0.18);
      const beam = new THREE.Mesh(getBoxGeo(0.12, 0.1, 0.92), woodLight);
      beam.position.set(0, 0.05, -0.35);
      arm.add(beam);
      const cup = new THREE.Mesh(getCylGeo(0.2, 0.14, 0.2, 7), brass);
      cup.position.set(0, 0.16, -0.74);
      arm.add(cup);
      head.add(arm);
    } else if (typeId === 'koktel') {
      const chrome = lowMat(0xcfe4ec);
      const shaker = new THREE.Mesh(getCylGeo(0.24, 0.18, 0.72, 8), chrome);
      shaker.rotation.x = Math.PI / 3;
      shaker.position.set(0, 0.45, 0.15);
      shaker.castShadow = true;
      head.add(shaker);

      const neonRing = new THREE.Mesh(
        getTorusGeo(0.26, 0.05, 5, 9),
        lowMat(0xff4f9a, { emissive: 0xd92574, emissiveIntensity: 0.5 })
      );
      neonRing.position.set(0, 0.5, 0.24);
      head.add(neonRing);

      const garnish = new THREE.Mesh(getConeGeo(0.22, 0.14, 6), lowMat(0x4be3e8));
      garnish.position.set(0.22, 0.82, -0.05);
      garnish.rotation.z = -0.4;
      head.add(garnish);
    } else if (typeId === 'rum') {
      const cannon = new THREE.Mesh(getCylGeo(0.18, 0.3, 1.15, 10), iron);
      cannon.rotation.x = Math.PI / 2 - 0.12;
      cannon.position.set(0, 0.42, 0.18);
      cannon.castShadow = true;
      head.add(cannon);

      // Réz megerősítő abroncsok a rumos ágyúcsövön
      for (const [cz, cr] of [[-0.08, 0.27], [0.35, 0.22]]) {
        const band = new THREE.Mesh(getTorusGeo(cr, 0.032, 5, 10), brass);
        band.position.set(0, 0.42 + cz * 0.12, 0.18 + cz);
        head.add(band);
      }

      const muzzle = new THREE.Mesh(getTorusGeo(0.19, 0.05, 5, 10), brass);
      muzzle.position.set(0, 0.49, 0.74);
      head.add(muzzle);

      const wheelGeo = getCylGeo(0.26, 0.26, 0.1, 10);
      for (const sx of [-0.36, 0.36]) {
        const wheel = new THREE.Mesh(wheelGeo, woodLight);
        wheel.rotation.z = Math.PI / 2;
        wheel.position.set(sx, 0.22, 0.05);
        head.add(wheel);
        const hub = new THREE.Mesh(getCylGeo(0.08, 0.08, 0.13, 6), brass);
        hub.rotation.z = Math.PI / 2;
        hub.position.set(sx, 0.22, 0.05);
        head.add(hub);
      }
    }

    g.userData = { typeId, head, arm, trapdoorPivot, reloadProp, trimRing };
    return g;
  }

  if (typeId === 'rendeles') {
    const desk = new THREE.Mesh(getBoxGeo(0.95, 1.05, 0.72), wood);
    desk.position.y = 0.62;
    desk.castShadow = true;
    g.add(desk);

    const deskTop = new THREE.Mesh(getBoxGeo(1.06, 0.09, 0.82), woodLight);
    deskTop.position.y = 1.16;
    g.add(deskTop);

    // Kézírásos nyitott vendégkönyv + réz pultcsengő
    const book = new THREE.Mesh(getBoxGeo(0.58, 0.09, 0.44), specialMat('ledgerBook'));
    book.position.set(-0.08, 1.24, 0.02);
    book.rotation.x = 0.22;
    g.add(book);

    const deskBell = new THREE.Mesh(getSphereGeo(0.09, 8, 6), brass);
    deskBell.scale.set(1, 0.65, 1);
    deskBell.position.set(0.32, 1.24, 0.18);
    g.add(deskBell);

    const pole = new THREE.Mesh(getCylGeo(0.05, 0.06, 0.85, 6), brass);
    pole.position.set(0.32, 1.48, -0.2);
    g.add(pole);

    const orb = new THREE.Mesh(
      getDodecaGeo(0.22),
      lowMat(0x52c8ff, { emissive: 0x2596e8, emissiveIntensity: 0.75, tex: 'none' })
    );
    orb.position.set(0.32, 1.98, -0.2);
    g.add(orb);

    g.userData = { typeId, orb, trimRing };
    return g;
  }

  if (typeId === 'darts') {
    const post = new THREE.Mesh(getBoxGeo(0.22, 1.55, 0.22), wood);
    post.position.set(0, 0.88, -0.18);
    post.castShadow = true;
    g.add(post);

    const boardGroup = new THREE.Group();
    boardGroup.position.set(0, 1.45, 0.0);

    // Festett 20 szektoros darts tábla + fa keret!
    const backing = new THREE.Mesh(getCylGeo(0.68, 0.68, 0.12, 16), woodLight);
    backing.rotation.x = Math.PI / 2;
    boardGroup.add(backing);

    const face = new THREE.Mesh(
      new THREE.CircleGeometry(0.61, 24),
      specialMat('dartboard', { flat: false })
    );
    face.position.z = 0.07;
    boardGroup.add(face);

    const rim = new THREE.Mesh(getTorusGeo(0.62, 0.04, 6, 18), iron);
    rim.position.z = 0.06;
    boardGroup.add(rim);

    const dartGeo = getConeGeo(0.045, 0.3, 5);
    const dartCols = [0xffd046, 0xe84848];
    [
      [0.14, 0.1],
      [-0.18, -0.06],
    ].forEach(([dx, dy], idx) => {
      const dart = new THREE.Mesh(dartGeo, lowMat(dartCols[idx], { tex: 'brass' }));
      dart.rotation.x = -Math.PI / 2;
      dart.position.set(dx, dy, 0.19);
      boardGroup.add(dart);
    });

    g.add(boardGroup);
    g.userData = { typeId, boardGroup, trimRing };
    return g;
  }

  // Biliárdasztal (tölgy keret, posztó textúra, 6 golyózseb, számozott golyók!)
  const tableFrame = new THREE.Mesh(getBoxGeo(1.55, 0.28, 1.05), wood);
  tableFrame.position.y = 0.82;
  tableFrame.castShadow = true;
  g.add(tableFrame);

  const felt = new THREE.Mesh(getBoxGeo(1.36, 0.08, 0.86), lowMat(0x219452, { tex: 'felt' }));
  felt.position.y = 0.96;
  g.add(felt);

  // 6 sötét biliárd-zseb a sarkokon és az oldalak közepén
  const pocketMat = lowMat(0x161414, { tex: 'none' });
  const pocketGeo = getCylGeo(0.075, 0.075, 0.095, 8);
  for (const px of [-0.66, 0, 0.66]) {
    for (const pz of [-0.41, 0.41]) {
      const pocket = new THREE.Mesh(pocketGeo, pocketMat);
      pocket.position.set(px, 0.965, pz);
      g.add(pocket);
    }
  }

  const legGeo = getBoxGeo(0.14, 0.72, 0.14);
  for (const lx of [-0.62, 0.62]) {
    for (const lz of [-0.38, 0.38]) {
      const leg = new THREE.Mesh(legGeo, wood);
      leg.position.set(lx, 0.36, lz);
      g.add(leg);
    }
  }

  const ballGeo = getSphereGeo(0.075, 5, 4);
  const ballColors = [0xffffff, 0xffcc29, 0xd63636, 0x2a6fdb, 0x1a1a1d];
  ballColors.forEach((col, i) => {
    const b = new THREE.Mesh(ballGeo, lowMat(col));
    b.position.set(-0.35 + i * 0.18, 1.05, i % 2 === 0 ? 0.12 : -0.14);
    g.add(b);
  });

  const cue = new THREE.Mesh(getCylGeo(0.02, 0.035, 1.5, 5), lowMat(0xdcb47e));
  cue.rotation.z = Math.PI / 2;
  cue.rotation.y = 0.32;
  cue.position.set(0.1, 1.08, 0.42);
  g.add(cue);

  g.userData = { typeId, trimRing };
  return g;
}

// 10 Különböző, kézzel festett textúrájú vendég archetípus (egyedi ruhák, arcvonások, csizmák és kellékek!)
export function createGuestMesh(guestType) {
  const root = new THREE.Group();
  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  const skin = lowMat(0xf0c29c, { tex: 'skin' });
  const cheekMat = lowMat(0xe8907e, { tex: 'skin' });
  const bootMat = lowMat(0x422614, { tex: 'leather' });
  let torsoColor = 0x5c4738;
  let pantsColor = 0x3b3530;
  let hatMesh = null;

  if (guestType === 'melos') {
    torsoColor = 0x8d5b34;
    pantsColor = 0x3e4852;
  } else if (guestType === 'holgy') {
    torsoColor = 0x9b2c7a;
    pantsColor = 0x7a1f5e;
  } else if (guestType === 'uriember') {
    torsoColor = 0x264b6e;
    pantsColor = 0x202733;
  } else if (guestType === 'adobehajto') {
    torsoColor = 0x2c2930;
    pantsColor = 0x1c1a20;
  } else if (guestType === 'agressziv') {
    torsoColor = 0x9e2121;
    pantsColor = 0x2e231c;
  } else if (guestType === 'budos') {
    torsoColor = 0x586346;
    pantsColor = 0x3b3d2f;
  } else if (guestType === 'dandy') {
    torsoColor = 0x7c2ea8;
    pantsColor = 0xebe0cc;
  } else if (guestType === 'baro') {
    torsoColor = 0x6e1424;
    pantsColor = 0x241d29;
  } else if (guestType === 'boss') {
    torsoColor = 0x7c2020;
    pantsColor = 0x38281c;
  } else if (guestType === 'szurkolo') {
    torsoColor = 0x1b66c9;
    pantsColor = 0x222a38;
  }

  // Lábak szőtt szövet textúrával + varrott bőrcsizmák!
  const legGeo = getBoxGeo(0.22, 0.56, 0.24);
  const bootGeo = getBoxGeo(0.24, 0.18, 0.29);
  const pantsMat = lowMat(pantsColor, { tex: 'fabric' });
  const leftLeg = new THREE.Mesh(legGeo, pantsMat);
  leftLeg.position.set(-0.15, 0.28, 0);
  const lBoot = new THREE.Mesh(bootGeo, bootMat);
  lBoot.position.set(0, -0.2, 0.025);
  leftLeg.add(lBoot);
  bodyPivot.add(leftLeg);

  const rightLeg = new THREE.Mesh(legGeo, pantsMat);
  rightLeg.position.set(0.15, 0.28, 0);
  const rBoot = new THREE.Mesh(bootGeo, bootMat);
  rBoot.position.set(0, -0.2, 0.025);
  rightLeg.add(rBoot);
  bodyPivot.add(rightLeg);

  // Egyedi festett ruhatextúra a felsőtestre, szövet/bársony az ujjakra!
  const outfitMap = {
    melos: 'outfit_melos',
    holgy: 'outfit_holgy',
    uriember: 'outfit_uriember',
    adobehajto: 'outfit_adobehajto',
    agressziv: 'outfit_agressziv',
    budos: 'outfit_budos',
    dandy: 'outfit_dandy',
    baro: 'outfit_baro',
    boss: 'outfit_boss',
    szurkolo: 'outfit_szurkolo',
  };
  const torsoMat = outfitMap[guestType]
    ? specialMat(outfitMap[guestType])
    : lowMat(torsoColor, { tex: 'fabric' });
  const sleeveMat = lowMat(torsoColor, {
    tex: guestType === 'holgy' || guestType === 'dandy' || guestType === 'baro' ? 'velvet' : 'fabric',
  });
  let torso;
  if (guestType === 'holgy') {
    torso = new THREE.Mesh(getConeGeo(0.46, 1.02, 8), torsoMat);
    torso.position.y = 0.78;
    // Fehér gyöngysor + csipkegallér
    const collar = new THREE.Mesh(getTorusGeo(0.22, 0.045, 5, 10), lowMat(0xfff5e4, { tex: 'fabric' }));
    collar.rotation.x = Math.PI / 2;
    collar.position.set(0, 1.24, 0.02);
    bodyPivot.add(collar);
  } else if (guestType === 'melos') {
    torso = new THREE.Mesh(getBoxGeo(0.68, 0.74, 0.44), torsoMat);
    torso.position.y = 0.9;
    const apron = new THREE.Mesh(getBoxGeo(0.56, 0.76, 0.08), lowMat(0x5c371d, { tex: 'leather' }));
    apron.position.set(0, 0.78, 0.23);
    bodyPivot.add(apron);
  } else if (guestType === 'agressziv') {
    torso = new THREE.Mesh(getBoxGeo(0.76, 0.82, 0.5), torsoMat);
    torso.position.y = 0.94;
    const strap = new THREE.Mesh(getBoxGeo(0.8, 0.14, 0.54), lowMat(0x2f1b0f, { tex: 'leather' }));
    strap.position.y = 0.72;
    bodyPivot.add(strap);
    const tauntRing = new THREE.Mesh(
      new THREE.RingGeometry(0.62, 0.84, 18),
      new THREE.MeshBasicMaterial({
        color: 0xff3b3b,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
      })
    );
    tauntRing.rotation.x = -Math.PI / 2;
    tauntRing.position.y = 0.08;
    root.add(tauntRing);
    root.userData.tauntRing = tauntRing;
  } else if (guestType === 'budos') {
    torso = new THREE.Mesh(getBoxGeo(0.58, 0.78, 0.4), torsoMat);
    torso.position.y = 0.86;
    const patch = new THREE.Mesh(getBoxGeo(0.24, 0.22, 0.42), lowMat(0x7c6a48, { tex: 'fabric' }));
    patch.position.set(0.14, 0.78, 0.01);
    bodyPivot.add(patch);
    const stinkRing = new THREE.Mesh(
      new THREE.RingGeometry(0.55, 0.82, 16),
      new THREE.MeshBasicMaterial({
        color: 0x8be040,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.52,
        depthWrite: false,
      })
    );
    stinkRing.rotation.x = -Math.PI / 2;
    stinkRing.position.y = 0.07;
    root.add(stinkRing);

    // 5 lebegő zöld bűzfelhő-pamacs körülötte
    const stinkClouds = [];
    const stinkMat = lowMat(0x7ac73c, { emissive: 0x3b6e12, emissiveIntensity: 0.45, tex: 'foam' });
    for (let s = 0; s < 5; s++) {
      const puff = new THREE.Mesh(getDodecaGeo(0.14 + (s % 2) * 0.04), stinkMat);
      const ang = (s / 5) * Math.PI * 2;
      puff.position.set(Math.cos(ang) * 0.62, 0.9 + (s % 3) * 0.32, Math.sin(ang) * 0.62);
      root.add(puff);
      stinkClouds.push({ mesh: puff, phase: ang, baseY: 0.85 + (s % 3) * 0.34, radius: 0.56 + (s % 2) * 0.16 });
    }
    root.userData.stinkClouds = stinkClouds;
    root.userData.stinkRing = stinkRing;
  } else if (guestType === 'boss') {
    torso = new THREE.Mesh(getCylGeo(0.48, 0.56, 0.92, 10), torsoMat);
    torso.position.y = 0.96;
    // Hermelin prém vállvédő a Bajnokon!
    const shoulder = new THREE.Mesh(getBoxGeo(1.16, 0.25, 0.54), specialMat('ermineFur'));
    shoulder.position.y = 1.32;
    bodyPivot.add(shoulder);
    const aura = new THREE.Mesh(
      new THREE.RingGeometry(0.65, 0.85, 16),
      new THREE.MeshBasicMaterial({ color: 0xffa726, side: THREE.DoubleSide, transparent: true, opacity: 0.7, depthWrite: false })
    );
    aura.rotation.x = -Math.PI / 2;
    aura.position.y = 0.07;
    root.add(aura);
  } else {
    torso = new THREE.Mesh(getBoxGeo(0.56, 0.76, 0.36), torsoMat);
    torso.position.y = 0.9;
  }
  torso.castShadow = true;
  bodyPivot.add(torso);

  // Karok + kézfejek (bőrszínű kezek!)
  const armGeo = getBoxGeo(0.18, 0.44, 0.18);
  const handGeo = getBoxGeo(0.15, 0.15, 0.15);
  const leftArm = new THREE.Mesh(armGeo, sleeveMat);
  leftArm.position.set(-0.42, 1.0, 0);
  const lHand = new THREE.Mesh(handGeo, skin);
  lHand.position.set(0, -0.27, 0);
  leftArm.add(lHand);
  bodyPivot.add(leftArm);

  const rightArm = new THREE.Mesh(armGeo, sleeveMat);
  rightArm.position.set(0.42, 1.0, 0);
  const rHand = new THREE.Mesh(handGeo, skin);
  rHand.position.set(0, -0.27, 0);
  rightArm.add(rHand);
  bodyPivot.add(rightArm);

  // Részletesebb fej: fülek, orr, kipirult orcák, fehér szemgolyó + pupilla!
  const head = new THREE.Group();
  head.position.set(0, 1.5, 0);
  const skull = new THREE.Mesh(getDodecaGeo(0.27), skin);
  head.add(skull);

  const nose = new THREE.Mesh(getSphereGeo(0.052, 6, 5), guestType === 'budos' || guestType === 'boss' ? cheekMat : skin);
  nose.position.set(0, 0.0, 0.26);
  head.add(nose);

  const earGeo = getSphereGeo(0.065, 5, 4);
  for (const ex of [-0.26, 0.26]) {
    const ear = new THREE.Mesh(earGeo, skin);
    ear.position.set(ex, 0.01, 0);
    head.add(ear);
  }

  const scleraMat = lowMat(0xfdfbf5, { tex: 'none' });
  const eyeMat = lowMat(0x1b1a1e, { tex: 'none' });
  for (const ex of [-0.095, 0.095]) {
    const sclera = new THREE.Mesh(getBoxGeo(0.075, 0.065, 0.04), scleraMat);
    sclera.position.set(ex, 0.045, 0.235);
    head.add(sclera);
    const eye = new THREE.Mesh(getBoxGeo(0.042, 0.045, 0.05), eyeMat);
    eye.position.set(ex, 0.045, 0.248);
    head.add(eye);
    const cheek = new THREE.Mesh(getBoxGeo(0.065, 0.036, 0.03), cheekMat);
    cheek.position.set(ex * 1.45, -0.025, 0.23);
    head.add(cheek);
  }

  if (guestType === 'melos') {
    hatMesh = new THREE.Mesh(getCylGeo(0.28, 0.3, 0.14, 8), lowMat(0x4a3b2c, { tex: 'fabric' }));
    hatMesh.position.y = 0.22;
    const stache = new THREE.Mesh(getBoxGeo(0.28, 0.08, 0.09), lowMat(0x4a2c17, { tex: 'fur' }));
    stache.position.set(0, -0.06, 0.26);
    head.add(stache);
    for (const bx of [-0.095, 0.095]) {
      const brow = new THREE.Mesh(getBoxGeo(0.095, 0.035, 0.05), lowMat(0x4a2c17, { tex: 'fur' }));
      brow.position.set(bx, 0.1, 0.245);
      head.add(brow);
    }
  } else if (guestType === 'holgy') {
    const brim = new THREE.Mesh(getCylGeo(0.45, 0.45, 0.06, 10), lowMat(0xd9387a, { tex: 'velvet' }));
    brim.position.y = 0.22;
    const hatCrown = new THREE.Mesh(getCylGeo(0.22, 0.26, 0.14, 8), lowMat(0xb82462, { tex: 'velvet' }));
    hatCrown.position.y = 0.1;
    brim.add(hatCrown);
    const feather = new THREE.Mesh(getConeGeo(0.07, 0.36, 5), lowMat(0xffe066, { tex: 'fur' }));
    feather.position.set(0.22, 0.28, -0.05);
    feather.rotation.z = -0.45;
    brim.add(feather);
    hatMesh = brim;
  } else if (guestType === 'uriember') {
    const topHat = new THREE.Group();
    const brim = new THREE.Mesh(getCylGeo(0.36, 0.36, 0.05, 10), lowMat(0x1f222a, { tex: 'velvet' }));
    brim.position.y = 0.22;
    const cyl = new THREE.Mesh(getCylGeo(0.23, 0.25, 0.44, 10), lowMat(0x1f222a, { tex: 'velvet' }));
    cyl.position.y = 0.45;
    const ribbon = new THREE.Mesh(getCylGeo(0.255, 0.255, 0.08, 10), lowMat(0xc93838, { tex: 'fabric' }));
    ribbon.position.y = 0.29;
    topHat.add(brim, cyl, ribbon);
    hatMesh = topHat;

    // Pödört bajusz + arany monokli
    const uStache = new THREE.Mesh(getBoxGeo(0.24, 0.055, 0.07), lowMat(0x3a2818, { tex: 'fur' }));
    uStache.position.set(0, -0.06, 0.26);
    const uMonocle = new THREE.Mesh(getTorusGeo(0.065, 0.014, 5, 10), lowMat(0xf0c240, { tex: 'brass' }));
    uMonocle.position.set(0.095, 0.045, 0.255);
    head.add(uStache, uMonocle);

    const cane = new THREE.Mesh(getCylGeo(0.03, 0.03, 0.92, 6), lowMat(0x523118, { tex: 'wood' }));
    cane.position.set(0, -0.35, 0.22);
    const caneKnob = new THREE.Mesh(getSphereGeo(0.055, 6, 5), lowMat(0xf0c240, { tex: 'brass' }));
    caneKnob.position.set(0, 0.12, 0.22);
    rightArm.add(cane, caneKnob);
  } else if (guestType === 'adobehajto') {
    const hat = new THREE.Mesh(getBoxGeo(0.68, 0.18, 0.36), lowMat(0x1f1c28, { tex: 'velvet' }));
    hat.position.y = 0.26;
    const band = new THREE.Mesh(getBoxGeo(0.7, 0.06, 0.38), lowMat(0xe5b242, { tex: 'brass' }));
    band.position.y = 0.2;
    hat.add(band);
    hatMesh = hat;

    // Szigorú szemüveg
    for (const gx of [-0.095, 0.095]) {
      const rim = new THREE.Mesh(getTorusGeo(0.058, 0.012, 5, 10), lowMat(0xe5b242, { tex: 'brass' }));
      rim.position.set(gx, 0.045, 0.258);
      head.add(rim);
    }

    const ledger = new THREE.Mesh(getBoxGeo(0.36, 0.42, 0.1), lowMat(0x9e1b24, { tex: 'leather' }));
    ledger.position.set(0, -0.1, 0.24);
    const goldSeal = new THREE.Mesh(getBoxGeo(0.14, 0.14, 0.12), lowMat(0xffd046, { tex: 'brass' }));
    ledger.add(goldSeal);
    rightArm.add(ledger);
  } else if (guestType === 'agressziv') {
    const headband = new THREE.Mesh(getCylGeo(0.295, 0.295, 0.1, 10), lowMat(0xe02828, { tex: 'fabric' }));
    headband.position.y = 0.12;
    hatMesh = headband;
    const browL = new THREE.Mesh(getBoxGeo(0.13, 0.045, 0.06), lowMat(0x3a1c0e, { tex: 'fur' }));
    browL.position.set(-0.09, 0.105, 0.255);
    browL.rotation.z = -0.35;
    const browR = new THREE.Mesh(getBoxGeo(0.13, 0.045, 0.06), lowMat(0x3a1c0e, { tex: 'fur' }));
    browR.position.set(0.09, 0.105, 0.255);
    browR.rotation.z = 0.35;
    head.add(browL, browR);
    const goatee = new THREE.Mesh(getBoxGeo(0.22, 0.16, 0.12), lowMat(0x3d2214, { tex: 'fur' }));
    goatee.position.set(0, -0.15, 0.22);
    head.add(goatee);
  } else if (guestType === 'budos') {
    const beanie = new THREE.Mesh(getConeGeo(0.29, 0.32, 7), lowMat(0x4a4f38, { tex: 'fabric' }));
    beanie.position.set(0, 0.28, -0.04);
    beanie.rotation.x = -0.25;
    hatMesh = beanie;
    const beard = new THREE.Mesh(getBoxGeo(0.32, 0.24, 0.18), lowMat(0x635b49, { tex: 'fur' }));
    beard.position.set(0, -0.15, 0.18);
    head.add(beard);
    const bottle = new THREE.Mesh(
      getCylGeo(0.06, 0.09, 0.36, 7),
      lowMat(0x4c8a36, { emissive: 0x1c3d10, emissiveIntensity: 0.35, tex: 'painterly' })
    );
    bottle.position.set(0, -0.26, 0.18);
    bottle.rotation.x = 0.45;
    rightArm.add(bottle);
  } else if (guestType === 'dandy') {
    const wig = new THREE.Mesh(getBoxGeo(0.56, 0.28, 0.48), lowMat(0xf5f0e4, { tex: 'fur' }));
    wig.position.set(0, 0.06, -0.06);
    head.add(wig);
    const hatGroup = new THREE.Group();
    const brim = new THREE.Mesh(getCylGeo(0.46, 0.46, 0.06, 10), lowMat(0x4e1b70, { tex: 'velvet' }));
    brim.position.y = 0.24;
    const crown = new THREE.Mesh(getCylGeo(0.24, 0.28, 0.24, 10), lowMat(0x6a2496, { tex: 'velvet' }));
    crown.position.y = 0.36;
    const plume = new THREE.Mesh(getConeGeo(0.11, 0.56, 6), lowMat(0x52e3e8, { emissive: 0x145e66, emissiveIntensity: 0.3, tex: 'fur' }));
    plume.position.set(0.24, 0.48, -0.06);
    plume.rotation.z = -0.62;
    hatGroup.add(brim, crown, plume);
    hatMesh = hatGroup;
    const cravat = new THREE.Mesh(getBoxGeo(0.24, 0.34, 0.12), lowMat(0xfff7eb, { tex: 'fabric' }));
    cravat.position.set(0, 1.02, 0.22);
    bodyPivot.add(cravat);
    const handMirror = new THREE.Group();
    const hmFrame = new THREE.Mesh(getCylGeo(0.14, 0.14, 0.04, 8), lowMat(0xf0c240, { tex: 'brass' }));
    hmFrame.rotation.x = Math.PI / 2;
    const hmGlass = new THREE.Mesh(getCylGeo(0.1, 0.1, 0.05, 8), lowMat(0xd6f4ff, { emissive: 0x3b7899, emissiveIntensity: 0.4, tex: 'none' }));
    hmGlass.rotation.x = Math.PI / 2;
    const hmHandle = new THREE.Mesh(getCylGeo(0.028, 0.028, 0.18, 6), lowMat(0xf0c240, { tex: 'brass' }));
    hmHandle.position.y = -0.18;
    handMirror.add(hmFrame, hmGlass, hmHandle);
    handMirror.position.set(0, -0.22, 0.22);
    rightArm.add(handMirror);
  } else if (guestType === 'baro') {
    // Főúri Báró: valódi hermelin prém gallér + nemesi aranylánc + bársony süveg + ősz bajusz + monokli!
    const furCollar = new THREE.Mesh(getBoxGeo(0.78, 0.23, 0.56), specialMat('ermineFur'));
    furCollar.position.set(0, 1.2, 0);
    bodyPivot.add(furCollar);
    const goldChain = new THREE.Mesh(getTorusGeo(0.22, 0.04, 6, 12), lowMat(0xffcf3d, { emissive: 0x6b4504, emissiveIntensity: 0.3, tex: 'brass' }));
    goldChain.position.set(0, 1.05, 0.22);
    bodyPivot.add(goldChain);
    const hatGroup = new THREE.Group();
    const hatBase = new THREE.Mesh(getCylGeo(0.32, 0.34, 0.32, 10), lowMat(0x5c111e, { tex: 'velvet' }));
    hatBase.position.y = 0.32;
    const hatTrim = new THREE.Mesh(getCylGeo(0.355, 0.355, 0.1, 10), specialMat('ermineFur'));
    hatTrim.position.y = 0.2;
    const hatGem = new THREE.Mesh(getSphereGeo(0.09, 6, 4), lowMat(0xffd24c, { emissive: 0x8f5b08, emissiveIntensity: 0.4, tex: 'brass' }));
    hatGem.position.set(0, 0.32, 0.32);
    hatGroup.add(hatBase, hatTrim, hatGem);
    hatMesh = hatGroup;
    const bStache = new THREE.Mesh(getBoxGeo(0.3, 0.075, 0.08), lowMat(0xd8d2c6, { tex: 'fur' }));
    bStache.position.set(0, -0.06, 0.26);
    head.add(bStache);
    const monocle = new THREE.Mesh(getTorusGeo(0.08, 0.018, 5, 10), lowMat(0xffd24c, { tex: 'brass' }));
    monocle.position.set(0.11, 0.04, 0.258);
    head.add(monocle);
    const cane = new THREE.Mesh(getCylGeo(0.032, 0.025, 1.05, 6), lowMat(0x2e1a10, { tex: 'wood' }));
    cane.position.set(0, -0.45, 0.16);
    const caneHead = new THREE.Mesh(getSphereGeo(0.08, 7, 6), lowMat(0xffcf3d, { tex: 'brass' }));
    caneHead.position.set(0, 0.08, 0.16);
    rightArm.add(cane, caneHead);
  } else if (guestType === 'boss') {
    const crown = new THREE.Mesh(getCylGeo(0.3, 0.24, 0.26, 8), lowMat(0xffc933, { tex: 'brass' }));
    crown.position.y = 0.28;
    hatMesh = crown;
    // Bajnok dús szakálla és zord szemöldöke!
    const bossBeard = new THREE.Mesh(getBoxGeo(0.4, 0.26, 0.22), lowMat(0x4a2410, { tex: 'fur' }));
    bossBeard.position.set(0, -0.15, 0.18);
    head.add(bossBeard);
    for (const [bx, rz] of [[-0.095, -0.25], [0.095, 0.25]]) {
      const brow = new THREE.Mesh(getBoxGeo(0.13, 0.05, 0.06), lowMat(0x4a2410, { tex: 'fur' }));
      brow.position.set(bx, 0.11, 0.255);
      brow.rotation.z = rz;
      head.add(brow);
    }

    const tankard = createDrinkPropMesh('sor');
    tankard.scale.setScalar(1.3);
    tankard.position.set(0, -0.25, 0.25);
    rightArm.add(tankard);
  } else if (guestType === 'szurkolo') {
    const beanie = new THREE.Group();
    const bCap = new THREE.Mesh(getCylGeo(0.24, 0.3, 0.22, 10), lowMat(0xd62828, { tex: 'fabric' }));
    bCap.position.y = 0.24;
    const bBand = new THREE.Mesh(getCylGeo(0.305, 0.305, 0.08, 10), lowMat(0xf5f5f5, { tex: 'fabric' }));
    bBand.position.y = 0.16;
    const bPom = new THREE.Mesh(getSphereGeo(0.09, 6, 5), lowMat(0x2ea043, { tex: 'fur' }));
    bPom.position.y = 0.38;
    beanie.add(bCap, bBand, bPom);
    hatMesh = beanie;

    const scarf = new THREE.Mesh(getTorusGeo(0.28, 0.07, 5, 10), lowMat(0xd62828, { tex: 'fabric' }));
    scarf.rotation.x = Math.PI / 2;
    scarf.position.set(0, 1.24, 0.02);
    bodyPivot.add(scarf);
    const scarfTail = new THREE.Mesh(getBoxGeo(0.14, 0.42, 0.06), lowMat(0xf5f5f5, { tex: 'fabric' }));
    scarfTail.position.set(-0.22, 1.0, 0.22);
    scarfTail.rotation.z = 0.18;
    bodyPivot.add(scarfTail);

    // Kötélzettel festett 3D szurkolói dob + dobverők!
    const drumGroup = new THREE.Group();
    drumGroup.position.set(0, 0.84, 0.42);
    const drumBody = new THREE.Mesh(getCylGeo(0.26, 0.26, 0.34, 12), specialMat('drumBody'));
    const drumTop = new THREE.Mesh(getCylGeo(0.24, 0.24, 0.04, 12), lowMat(0xf4e8c8, { tex: 'leather' }));
    drumTop.position.y = 0.18;
    const drumRim = new THREE.Mesh(getTorusGeo(0.265, 0.03, 5, 12), lowMat(0xd4a438, { tex: 'brass' }));
    drumRim.rotation.x = Math.PI / 2;
    drumRim.position.y = 0.16;
    drumGroup.add(drumBody, drumTop, drumRim);
    bodyPivot.add(drumGroup);
    root.userData.drumMesh = drumGroup;

    for (const arm of [leftArm, rightArm]) {
      const stick = new THREE.Mesh(getCylGeo(0.02, 0.022, 0.42, 5), lowMat(0xe5c488, { tex: 'wood' }));
      stick.position.set(0, -0.22, 0.24);
      stick.rotation.x = Math.PI / 2 - 0.25;
      const tip = new THREE.Mesh(getSphereGeo(0.045, 5, 4), lowMat(0xfff5dc, { tex: 'foam' }));
      tip.position.set(0, -0.22, 0.45);
      arm.add(stick, tip);
    }

    const drumRing = new THREE.Mesh(
      new THREE.RingGeometry(0.68, 0.92, 20),
      new THREE.MeshBasicMaterial({
        color: 0xffb732,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.78,
        depthWrite: false,
      })
    );
    drumRing.rotation.x = -Math.PI / 2;
    drumRing.position.y = 0.08;
    root.add(drumRing);
    root.userData.drumRing = drumRing;
  }

  if (hatMesh) head.add(hatMesh);
  bodyPivot.add(head);

  root.userData = { ...root.userData, bodyPivot, leftLeg, rightLeg, leftArm, rightArm, head };
  return root;
}

// Időjárás 3D részecskerendszer (1 db Points draw call: Eső / Hóvihar / Sivatagi Homokvihar!)
export function createWeatherSystem(scene) {
  const count = 240;
  const positions = new Float32Array(count * 3);
  const seeds = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 52;
    positions[i * 3 + 1] = Math.random() * 18;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 44;
    seeds[i] = Math.random() * Math.PI * 2;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const mat = new THREE.PointsMaterial({
    color: 0xa8d8ff,
    size: 0.34,
    transparent: true,
    opacity: 0.78,
    depthWrite: false,
  });
  const points = new THREE.Points(geo, mat);
  points.visible = false;
  scene.add(points);
  return { points, geo, mat, positions, seeds, count, kind: null };
}

// Szabotált / tönkretett torony 3D figyelmeztető gyűrű & piros villogó jelző
export function createSabotageWarningMesh() {
  const g = new THREE.Group();
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.95, 1.24, 22),
    new THREE.MeshBasicMaterial({
      color: 0xff3b3b,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.88,
      depthWrite: false,
    })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.14;
  g.add(ring);

  // Keresztbe tett vörös figyelmeztető X a torony fölött
  const barMat = lowMat(0xff4242, { emissive: 0xb81414, emissiveIntensity: 0.85 });
  const b1 = new THREE.Mesh(getBoxGeo(0.76, 0.14, 0.14), barMat);
  b1.rotation.z = Math.PI / 4;
  const b2 = new THREE.Mesh(getBoxGeo(0.76, 0.14, 0.14), barMat);
  b2.rotation.z = -Math.PI / 4;
  const xGroup = new THREE.Group();
  xGroup.position.y = 2.05;
  xGroup.add(b1, b2);
  g.add(xGroup);

  g.userData = { ring, xGroup };
  return g;
}

// Barátságos 3D Törzsvendég (hímzett kocsmai mellény, vászon ing, varrott csizma, részletes arc!)
export function createRegularPatronMesh() {
  const root = new THREE.Group();
  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  const skin = lowMat(0xf0be95, { tex: 'skin' });
  const noseRed = lowMat(0xd96b5c, { tex: 'skin' });
  const vestMat = specialMat('outfit_regular');
  const shirtMat = lowMat(0xf2e4c4, { tex: 'fabric' });
  const pantsMat = lowMat(0x4a3b2c, { tex: 'fabric' });
  const bootMat = lowMat(0x3d2210, { tex: 'leather' });
  const hatMat = lowMat(0x5c3c1e, { tex: 'felt' });

  const legGeo = getBoxGeo(0.22, 0.5, 0.24);
  const bootGeo = getBoxGeo(0.24, 0.16, 0.28);
  const leftLeg = new THREE.Mesh(legGeo, pantsMat);
  leftLeg.position.set(-0.15, 0.25, 0);
  const lB = new THREE.Mesh(bootGeo, bootMat);
  lB.position.set(0, -0.18, 0.025);
  leftLeg.add(lB);
  bodyPivot.add(leftLeg);
  const rightLeg = new THREE.Mesh(legGeo, pantsMat);
  rightLeg.position.set(0.15, 0.25, 0);
  const rB = new THREE.Mesh(bootGeo, bootMat);
  rB.position.set(0, -0.18, 0.025);
  rightLeg.add(rB);
  bodyPivot.add(rightLeg);

  // Kerek kis sörhas + hímzett zöld mellény
  const torso = new THREE.Mesh(getCylGeo(0.36, 0.42, 0.78, 10), vestMat);
  torso.position.y = 0.88;
  torso.castShadow = true;
  bodyPivot.add(torso);

  const shirtFront = new THREE.Mesh(getBoxGeo(0.28, 0.65, 0.12), shirtMat);
  shirtFront.position.set(0, 0.9, 0.35);
  bodyPivot.add(shirtFront);

  const armGeo = getBoxGeo(0.18, 0.42, 0.18);
  const handGeo = getBoxGeo(0.15, 0.14, 0.15);
  const leftArm = new THREE.Mesh(armGeo, shirtMat);
  leftArm.position.set(-0.44, 1.0, 0);
  const lh = new THREE.Mesh(handGeo, skin);
  lh.position.set(0, -0.25, 0);
  leftArm.add(lh);
  bodyPivot.add(leftArm);

  const rightArm = new THREE.Mesh(armGeo, shirtMat);
  rightArm.position.set(0.44, 1.0, 0);
  const rh = new THREE.Mesh(handGeo, skin);
  rh.position.set(0, -0.25, 0);
  rightArm.add(rh);
  bodyPivot.add(rightArm);

  const mug = createDrinkPropMesh('sor');
  mug.position.set(0, -0.26, 0.24);
  rightArm.add(mug);

  // Fej (pirosas orr, bozontos ősz bajusz, fülek, kifejező szemek, tollas kalap)
  const head = new THREE.Group();
  head.position.set(0, 1.48, 0);
  const skull = new THREE.Mesh(getDodecaGeo(0.27), skin);
  skull.castShadow = true;
  head.add(skull);

  const nose = new THREE.Mesh(getSphereGeo(0.068, 6, 5), noseRed);
  nose.position.set(0, 0.0, 0.27);
  head.add(nose);

  const stache = new THREE.Mesh(getBoxGeo(0.34, 0.09, 0.1), lowMat(0xd6cfc2, { tex: 'fur' }));
  stache.position.set(0, -0.07, 0.25);
  head.add(stache);

  const scleraMat = lowMat(0xfdfbf5, { tex: 'none' });
  const eyeMat = lowMat(0x1f1914, { tex: 'none' });
  for (const ex of [-0.095, 0.095]) {
    const sc = new THREE.Mesh(getBoxGeo(0.072, 0.062, 0.04), scleraMat);
    sc.position.set(ex, 0.06, 0.235);
    head.add(sc);
    const eye = new THREE.Mesh(getBoxGeo(0.042, 0.044, 0.05), eyeMat);
    eye.position.set(ex, 0.06, 0.248);
    head.add(eye);
  }

  const brim = new THREE.Mesh(getCylGeo(0.38, 0.4, 0.06, 10), hatMat);
  brim.position.y = 0.21;
  head.add(brim);
  const crown = new THREE.Mesh(getCylGeo(0.22, 0.27, 0.22, 8), hatMat);
  crown.position.y = 0.34;
  head.add(crown);
  const feather = new THREE.Mesh(getConeGeo(0.055, 0.3, 5), lowMat(0xf5c842, { tex: 'fur' }));
  feather.position.set(0.22, 0.42, 0);
  feather.rotation.z = -0.5;
  head.add(feather);
  bodyPivot.add(head);

  // Barátságos zöld-arany dumáló aura-gyűrű a lába körül
  const chatterRing = new THREE.Mesh(
    new THREE.RingGeometry(0.92, 1.0, 32),
    new THREE.MeshBasicMaterial({
      color: 0x5be382,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.48,
      depthWrite: false,
    })
  );
  chatterRing.rotation.x = -Math.PI / 2;
  chatterRing.position.y = 0.08;
  root.add(chatterRing);

  const chatterFill = new THREE.Mesh(
    new THREE.CircleGeometry(0.94, 32),
    new THREE.MeshBasicMaterial({
      color: 0x5be382,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.09,
      depthWrite: false,
    })
  );
  chatterFill.rotation.x = -Math.PI / 2;
  chatterFill.position.y = 0.075;
  root.add(chatterFill);

  root.userData = { bodyPivot, leftLeg, rightLeg, leftArm, rightArm, head, chatterRing, chatterFill };
  return root;
}

// Óriáshordó (dongázott tölgy + kalapált vas abroncsok!)
export function createGiantBarrelMesh() {
  const g = new THREE.Group();
  const roller = new THREE.Group();
  roller.position.y = 0.92;
  g.add(roller);

  const wood = lowMat(0x885024, { tex: 'barrel' });
  const iron = lowMat(0x3a3e47, { tex: 'metal' });

  const body = new THREE.Mesh(getCylGeo(0.86, 0.86, 1.55, 10), wood);
  body.rotation.z = Math.PI / 2;
  body.castShadow = true;
  roller.add(body);

  const hoopGeo = getCylGeo(0.91, 0.91, 0.12, 10);
  for (const dx of [-0.52, 0, 0.52]) {
    const hoop = new THREE.Mesh(hoopGeo, iron);
    hoop.rotation.z = Math.PI / 2;
    hoop.position.x = dx;
    roller.add(hoop);
  }

  g.userData = { roller };
  return g;
}

// Játszható 3D Kocsmáros karakter (varrott bőrkötény törlőruhával, vászon ing, részletes arc és fa söröstálca!)
export function createInnkeeperMesh() {
  const root = new THREE.Group();
  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  const skin = lowMat(0xebb588, { tex: 'skin' });
  const rosyMat = lowMat(0xe08972, { tex: 'skin' });
  const shirt = lowMat(0xf0e4cc, { tex: 'fabric' });
  const apronMat = specialMat('innkeeperApron');
  const apronStrapMat = lowMat(0x522e16, { tex: 'leather' });
  const apronDark = lowMat(0x472611, { tex: 'leather' });
  const pantsMat = lowMat(0x364457, { tex: 'fabric' });
  const bootMat = lowMat(0x4a2a14, { tex: 'leather' });
  const beardMat = lowMat(0x5b4638, { tex: 'fur' });
  const trayWood = lowMat(0x7c4a24, { tex: 'wood' });
  const brass = lowMat(0xe5b242, { tex: 'brass' });

  // Lábak + varrott bőrcsizmák
  const legGeo = getBoxGeo(0.24, 0.52, 0.26);
  const leftLeg = new THREE.Mesh(legGeo, pantsMat);
  leftLeg.position.set(-0.17, 0.3, 0);
  bodyPivot.add(leftLeg);
  const leftBoot = new THREE.Mesh(getBoxGeo(0.26, 0.22, 0.32), bootMat);
  leftBoot.position.set(0, -0.18, 0.03);
  leftLeg.add(leftBoot);

  const rightLeg = new THREE.Mesh(legGeo, pantsMat);
  rightLeg.position.set(0.17, 0.3, 0);
  bodyPivot.add(rightLeg);
  const rightBoot = new THREE.Mesh(getBoxGeo(0.26, 0.22, 0.32), bootMat);
  rightBoot.position.set(0, -0.18, 0.03);
  rightLeg.add(rightBoot);

  // Zömök felsőtest (szőtt vászon ing + varrott bőr kocsmároskötény vállpánttal + kalapált réz övcsat)
  const torso = new THREE.Mesh(getBoxGeo(0.76, 0.78, 0.48), shirt);
  torso.position.y = 0.94;
  torso.castShadow = true;
  bodyPivot.add(torso);

  const apronFront = new THREE.Mesh(getBoxGeo(0.62, 0.84, 0.1), apronMat);
  apronFront.position.set(0, 0.84, 0.24);
  bodyPivot.add(apronFront);

  // Bőr köténypántok a vállakon + réz csatok
  for (const sx of [-0.21, 0.21]) {
    const strap = new THREE.Mesh(getBoxGeo(0.11, 0.32, 0.52), apronStrapMat);
    strap.position.set(sx, 1.24, 0.02);
    bodyPivot.add(strap);
    const rivet = new THREE.Mesh(getBoxGeo(0.09, 0.09, 0.06), brass);
    rivet.position.set(sx, 1.18, 0.28);
    bodyPivot.add(rivet);
  }

  const belt = new THREE.Mesh(getBoxGeo(0.8, 0.12, 0.54), apronDark);
  belt.position.set(0, 0.68, 0);
  bodyPivot.add(belt);

  const buckle = new THREE.Mesh(getBoxGeo(0.16, 0.15, 0.08), brass);
  buckle.position.set(0, 0.68, 0.28);
  bodyPivot.add(buckle);

  // Bal kar (felgyűrt ujjú izmos alkar + bőr csuklópánt)
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.48, 1.2, 0);
  const lSleeve = new THREE.Mesh(getBoxGeo(0.22, 0.28, 0.24), shirt);
  lSleeve.position.y = -0.1;
  leftArm.add(lSleeve);
  const lFore = new THREE.Mesh(getBoxGeo(0.19, 0.36, 0.2), skin);
  lFore.position.y = -0.36;
  leftArm.add(lFore);
  const lCuff = new THREE.Mesh(getBoxGeo(0.21, 0.08, 0.22), apronDark);
  lCuff.position.y = -0.44;
  leftArm.add(lCuff);
  bodyPivot.add(leftArm);

  // Jobb kar + tölgyfa tálca dongázott habzó söröskorsóval!
  const rightArm = new THREE.Group();
  rightArm.position.set(0.48, 1.2, 0);
  const rSleeve = new THREE.Mesh(getBoxGeo(0.22, 0.28, 0.24), shirt);
  rSleeve.position.y = -0.1;
  rightArm.add(rSleeve);
  const rFore = new THREE.Mesh(getBoxGeo(0.19, 0.34, 0.2), skin);
  rFore.position.set(0, -0.32, 0.12);
  rFore.rotation.x = -0.6;
  rightArm.add(rFore);

  const tray = new THREE.Mesh(getCylGeo(0.32, 0.28, 0.05, 12), trayWood);
  tray.position.set(0.05, -0.38, 0.36);
  rightArm.add(tray);

  const mug = createBeerMugMesh(0.82);
  mug.position.set(0.05, -0.35, 0.36);
  rightArm.add(mug);
  bodyPivot.add(rightArm);

  // Részletes Kocsmáros fej (fülek, pirosas orr, dús szőrmés barna-ősz szakáll, kifejező szemek, szemöldök!)
  const head = new THREE.Group();
  head.position.set(0, 1.56, 0);
  const skull = new THREE.Mesh(getDodecaGeo(0.3), skin);
  skull.castShadow = true;
  head.add(skull);

  const nose = new THREE.Mesh(getSphereGeo(0.064, 6, 5), rosyMat);
  nose.position.set(0, 0.01, 0.29);
  head.add(nose);

  for (const ex of [-0.29, 0.29]) {
    const ear = new THREE.Mesh(getSphereGeo(0.072, 5, 4), skin);
    ear.position.set(ex, 0.02, 0);
    head.add(ear);
  }

  const beard = new THREE.Mesh(getBoxGeo(0.44, 0.3, 0.28), beardMat);
  beard.position.set(0, -0.15, 0.14);
  head.add(beard);
  const stache = new THREE.Mesh(getBoxGeo(0.34, 0.09, 0.11), beardMat);
  stache.position.set(0, -0.04, 0.285);
  head.add(stache);

  const scleraMat = lowMat(0xfdfbf5, { tex: 'none' });
  const eyeMat = lowMat(0x1e1612, { tex: 'none' });
  for (const ex of [-0.105, 0.105]) {
    const sc = new THREE.Mesh(getBoxGeo(0.08, 0.07, 0.04), scleraMat);
    sc.position.set(ex, 0.055, 0.262);
    head.add(sc);
    const eye = new THREE.Mesh(getBoxGeo(0.048, 0.05, 0.055), eyeMat);
    eye.position.set(ex, 0.055, 0.275);
    head.add(eye);
    const brow = new THREE.Mesh(getBoxGeo(0.12, 0.045, 0.065), beardMat);
    brow.position.set(ex, 0.12, 0.272);
    head.add(brow);
  }
  bodyPivot.add(head);

  // Láb alatti ragyogó arany WASD iránytű-gyűrű (pont mint az illusztráción!)
  const compassRing = new THREE.Group();
  compassRing.position.y = 0.08;
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0xffe066,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
  });
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.68, 0.82, 24), ringMat);
  ring.rotation.x = -Math.PI / 2;
  compassRing.add(ring);

  const glowDisc = new THREE.Mesh(
    new THREE.CircleGeometry(0.68, 20),
    new THREE.MeshBasicMaterial({
      color: 0xffd24c,
      transparent: true,
      opacity: 0.18,
      depthWrite: false,
    })
  );
  glowDisc.rotation.x = -Math.PI / 2;
  compassRing.add(glowDisc);

  const arrowGeo = getConeGeo(0.14, 0.26, 3);
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    const arrow = new THREE.Mesh(arrowGeo, ringMat);
    arrow.rotation.x = Math.PI / 2;
    arrow.rotation.z = -a;
    arrow.position.set(Math.sin(a) * 0.96, 0.01, Math.cos(a) * 0.96);
    compassRing.add(arrow);
  }
  root.add(compassRing);

  // Házigazda Aura: lágy arany hatókör-gyűrű a Kocsmáros körül (gyorsítja a közeli tornyokat!)
  const auraGroup = new THREE.Group();
  auraGroup.position.y = 0.09;
  const auraRing = new THREE.Mesh(
    new THREE.RingGeometry(0.96, 1.0, 42),
    new THREE.MeshBasicMaterial({
      color: 0xffd75e,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    })
  );
  auraRing.rotation.x = -Math.PI / 2;
  auraGroup.add(auraRing);

  const auraFill = new THREE.Mesh(
    new THREE.CircleGeometry(0.96, 42),
    new THREE.MeshBasicMaterial({
      color: 0xffc940,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.07,
      depthWrite: false,
    })
  );
  auraFill.rotation.x = -Math.PI / 2;
  auraGroup.add(auraFill);
  auraGroup.scale.setScalar(4.2);
  root.add(auraGroup);

  root.userData = { bodyPivot, leftLeg, rightLeg, leftArm, rightArm, head, compassRing, auraGroup };
  return root;
}

// Kiszolgált vendégek által elhagyott, felszedhető 3D aranyérme
export function createGoldCoinDropMesh() {
  const g = new THREE.Group();

  const coin = new THREE.Mesh(
    getCylGeo(0.24, 0.24, 0.08, 12),
    lowMat(0xffcf33, { emissive: 0xb87408, emissiveIntensity: 0.45 })
  );
  coin.rotation.x = Math.PI / 2;
  coin.position.y = 0.34;
  coin.castShadow = true;
  g.add(coin);

  const inner = new THREE.Mesh(
    getCylGeo(0.16, 0.16, 0.095, 8),
    lowMat(0xffe985, { emissive: 0xd99616, emissiveIntensity: 0.4 })
  );
  inner.rotation.x = Math.PI / 2;
  inner.position.y = 0.34;
  g.add(inner);

  const halo = new THREE.Mesh(
    new THREE.RingGeometry(0.24, 0.38, 14),
    new THREE.MeshBasicMaterial({
      color: 0xffdf6b,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
    })
  );
  halo.rotation.x = -Math.PI / 2;
  halo.position.y = 0.07;
  g.add(halo);

  g.userData = { coin, inner, halo };
  return g;
}

// Ragyogó arany jelzőoszlop a kijelölt tutorial építési helyhez
export function createPadBeaconMesh() {
  const g = new THREE.Group();
  const beam = new THREE.Mesh(
    getCylGeo(0.75, 0.95, 2.6, 16),
    new THREE.MeshBasicMaterial({
      color: 0xffe075,
      transparent: true,
      opacity: 0.22,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  beam.position.y = 1.3;
  g.add(beam);

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.88, 1.08, 24),
    new THREE.MeshBasicMaterial({
      color: 0xfff099,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
    })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.11;
  g.add(ring);

  g.visible = false;
  g.userData = { beam, ring };
  return g;
}

// =====================================================================
// EMELETI FOGADÓS SZOBA (A kocsma fölötti hálószoba — napok közötti hub!)
// Tartalmazza: ágy, éjjeliszekrény gyertyával, FALITÁBLA (Képességfa), lépcső le a kocsmába
// =====================================================================
export function buildUpstairsBedroom(scene) {
  scene.background = new THREE.Color(0x141928);
  scene.fog = new THREE.Fog(0x141928, 22, 54);

  // Lágy esti holdfény + meleg szobavilágítás
  const hemi = new THREE.HemisphereLight(0x88a4d8, 0x3b2718, 0.72);
  scene.add(hemi);

  const moonDir = new THREE.DirectionalLight(0xbfd4ff, 0.52);
  moonDir.position.set(-10, 14, 8);
  moonDir.castShadow = true;
  moonDir.shadow.mapSize.width = 512;
  moonDir.shadow.mapSize.height = 512;
  moonDir.shadow.camera.near = 4;
  moonDir.shadow.camera.far = 36;
  moonDir.shadow.camera.left = -9;
  moonDir.shadow.camera.right = 9;
  moonDir.shadow.camera.top = 9;
  moonDir.shadow.camera.bottom = -9;
  moonDir.shadow.bias = -0.001;
  scene.add(moonDir);

  const root = new THREE.Group();
  scene.add(root);

  const woodFloorTex = createWoodFloorTexture('#8d5529', '#45240e');
  woodFloorTex.repeat.set(4, 3);
  const wallTex = createTavernWallTexture('#643519', '#e0c79c', '#361d0e');
  wallTex.repeat.set(3, 1);
  const plinthTex = createStoneTexture('#5d564f', '#36312c');
  plinthTex.repeat.set(4, 1);

  const floorMat = new THREE.MeshLambertMaterial({ map: woodFloorTex });
  const wallMat = new THREE.MeshLambertMaterial({ map: wallTex });
  const plinthMat = new THREE.MeshLambertMaterial({ map: plinthTex });
  const timberDark = lowMat(0x3b200f);
  const woodMid = lowMat(0x6e4120);
  const woodWarm = lowMat(0x8b562b);
  const ironMat = lowMat(0x373a42);
  const brassMat = lowMat(0xe2b144);
  const creamMat = lowMat(0xf4ead2);
  const blanketMat = lowMat(0x96272e);
  const blanketTrim = lowMat(0xdca944);

  // 1. Kő- és fagerenda alapzat + meleg fapadló (10.4 × 8.4)
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.8, 9.4), plinthMat);
  plinth.position.set(0, -0.62, 0);
  root.add(plinth);

  const floor = new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.36, 8.6), floorMat);
  floor.position.set(0, -0.18, 0);
  floor.receiveShadow = true;
  root.add(floor);

  // Szőtt középkori szőnyeg középen
  const rugBorder = new THREE.Mesh(getBoxGeo(4.7, 0.03, 3.5), blanketTrim);
  rugBorder.position.set(-0.2, 0.015, 0.35);
  rugBorder.receiveShadow = true;
  root.add(rugBorder);
  const rugInner = new THREE.Mesh(getBoxGeo(4.3, 0.036, 3.1), blanketMat);
  rugInner.position.set(-0.2, 0.02, 0.35);
  rugInner.receiveShadow = true;
  root.add(rugInner);
  const rugPattern = new THREE.Mesh(getBoxGeo(2.4, 0.04, 1.5), lowMat(0xb63a35));
  rugPattern.position.set(-0.2, 0.022, 0.35);
  root.add(rugPattern);

  // 2. Két hátsó félfás fal (Észak z = -4.3, Nyugat x = -5.3) + koszorúgerendák + alacsony perem
  const northWall = new THREE.Mesh(getBoxGeo(11.0, 3.6, 0.44), wallMat);
  northWall.position.set(0, 1.8, -4.3);
  northWall.receiveShadow = true;
  root.add(northWall);

  const westWall = new THREE.Mesh(getBoxGeo(0.44, 3.6, 8.8), wallMat);
  westWall.position.set(-5.3, 1.8, 0);
  westWall.receiveShadow = true;
  root.add(westWall);

  // Felső tölgy koszorúgerendák + sarokoszlopok + ferde tetőgerendák (padlástéri szarufák!)
  const topBeamN = new THREE.Mesh(getBoxGeo(11.3, 0.32, 0.64), timberDark);
  topBeamN.position.set(0, 3.68, -4.3);
  root.add(topBeamN);
  const topBeamW = new THREE.Mesh(getBoxGeo(0.64, 0.32, 9.1), timberDark);
  topBeamW.position.set(-5.3, 3.68, 0);
  root.add(topBeamW);

  // Ferde tetőgerendák (sloped timber rafters) az északi és nyugati fal fölött
  for (const rx of [-4.2, -1.9, 0.4, 2.7, 4.7]) {
    const rafter = new THREE.Mesh(getBoxGeo(0.24, 0.28, 2.35), timberDark);
    rafter.position.set(rx, 4.18, -3.55);
    rafter.rotation.x = 0.44;
    root.add(rafter);
  }
  const ridgeBeam = new THREE.Mesh(getBoxGeo(11.2, 0.3, 0.3), timberDark);
  ridgeBeam.position.set(0, 4.68, -2.55);
  root.add(ridgeBeam);

  // Ferde fa támaszgerendák (kneebraces) a nyugati fal mentén
  for (const rz of [-2.8, 0.0, 2.8]) {
    const brace = new THREE.Mesh(getBoxGeo(1.15, 0.22, 0.22), timberDark);
    brace.position.set(-4.72, 3.92, rz);
    brace.rotation.z = 0.48;
    root.add(brace);
  }

  for (const [px, pz] of [
    [-5.3, -4.3],
    [-2.1, -4.3],
    [2.3, -4.3],
    [5.3, -4.3],
    [-5.3, -0.3],
    [-5.3, 4.3],
  ]) {
    const post = new THREE.Mesh(getBoxGeo(0.36, 3.7, 0.36), timberDark);
    post.position.set(px, 1.85, pz);
    root.add(post);
  }

  // Alacsony elülső / jobb oldali fa küszöbperem
  const southTrim = new THREE.Mesh(getBoxGeo(11.0, 0.34, 0.32), timberDark);
  southTrim.position.set(0, 0.14, 4.3);
  root.add(southTrim);
  const eastTrim = new THREE.Mesh(getBoxGeo(0.32, 0.34, 8.8), timberDark);
  eastTrim.position.set(5.3, 0.14, 0);
  root.add(eastTrim);

  // 3. ABLAK KILÁTÁSSAL A RÚT/MEZŐRE (nyugati fal: x = -5.04, z = 1.35)
  const winGroup = new THREE.Group();
  winGroup.position.set(-5.04, 2.05, 1.35);

  // Külső mező-kilátás keretben (égbolt + zöld dombok + apró fenyők + kerítés)
  const winSky = new THREE.Mesh(
    getBoxGeo(0.05, 1.4, 1.85),
    lowMat(0x5b7db8, { emissive: 0x3b5891, emissiveIntensity: 0.72 })
  );
  winSky.position.x = -0.02;
  winGroup.add(winSky);

  const winHorizon = new THREE.Mesh(
    getBoxGeo(0.06, 0.42, 1.82),
    lowMat(0xe8a86b, { emissive: 0xc27a44, emissiveIntensity: 0.55 })
  );
  winHorizon.position.set(-0.01, -0.1, 0);
  winGroup.add(winHorizon);

  const winMeadowBack = new THREE.Mesh(
    getBoxGeo(0.07, 0.52, 1.82),
    lowMat(0x5a9145, { emissive: 0x2a4f1f, emissiveIntensity: 0.45 })
  );
  winMeadowBack.position.set(0.0, -0.44, 0);
  winGroup.add(winMeadowBack);

  const winMeadowFront = new THREE.Mesh(
    getBoxGeo(0.08, 0.28, 1.82),
    lowMat(0x6fa84f, { emissive: 0x355e22, emissiveIntensity: 0.4 })
  );
  winMeadowFront.position.set(0.01, -0.56, 0);
  winGroup.add(winMeadowFront);

  // Apró sziluett fenyők a mezőn az ablakban
  const winTreeMat = lowMat(0x2d5932, { emissive: 0x16331b, emissiveIntensity: 0.35 });
  for (const [tz, ts] of [
    [-0.58, 0.26],
    [-0.22, 0.32],
    [0.42, 0.28],
    [0.68, 0.22],
  ]) {
    const tree = new THREE.Mesh(getConeGeo(ts * 0.65, ts * 1.65, 5), winTreeMat);
    tree.position.set(0.02, -0.22 + ts * 0.35, tz);
    winGroup.add(tree);
  }

  // Ablakkeret + osztólécek + ablakpárkány
  const winTop = new THREE.Mesh(getBoxGeo(0.2, 0.15, 2.08), timberDark);
  winTop.position.y = 0.74;
  winGroup.add(winTop);
  const winBot = new THREE.Mesh(getBoxGeo(0.28, 0.15, 2.16), timberDark);
  winBot.position.set(0.04, -0.74, 0);
  winGroup.add(winBot);
  for (const wz of [-0.94, 0, 0.94]) {
    const bar = new THREE.Mesh(getBoxGeo(0.16, 1.5, 0.1), timberDark);
    bar.position.set(0.04, 0, wz);
    winGroup.add(bar);
  }
  const midBar = new THREE.Mesh(getBoxGeo(0.15, 0.08, 1.88), timberDark);
  midBar.position.set(0.04, 0.05, 0);
  winGroup.add(midBar);
  root.add(winGroup);

  // Lágy esti/hajnali fény-folt a padlón az ablak előtt
  const moonPatch = new THREE.Mesh(
    new THREE.PlaneGeometry(2.2, 1.85),
    new THREE.MeshBasicMaterial({
      color: 0xa6c4ff,
      transparent: true,
      opacity: 0.12,
      depthWrite: false,
    })
  );
  moonPatch.rotation.x = -Math.PI / 2;
  moonPatch.position.set(-3.65, 0.03, 1.35);
  root.add(moonPatch);

  // 4. KÉNYELMES FA ÁGY a bal hátsó sarokban (x = -3.4, z = -2.25) — [E] Alvás / Következő nap
  const bedGroup = new THREE.Group();
  bedGroup.position.set(-3.4, 0, -2.25);
  const bedFrame = new THREE.Mesh(getBoxGeo(2.25, 0.42, 2.8), woodMid);
  bedFrame.position.y = 0.32;
  bedFrame.castShadow = true;
  bedGroup.add(bedFrame);

  // Ágylábak + faragott fejvég + lábvég
  for (const [lx, lz] of [
    [-1.04, -1.32],
    [1.04, -1.32],
    [-1.04, 1.32],
    [1.04, 1.32],
  ]) {
    const isHead = lz < 0;
    const post = new THREE.Mesh(getBoxGeo(0.18, isHead ? 1.5 : 0.85, 0.18), timberDark);
    post.position.set(lx, isHead ? 0.75 : 0.42, lz);
    post.castShadow = true;
    bedGroup.add(post);
  }
  const headboard = new THREE.Mesh(getBoxGeo(2.12, 1.0, 0.14), woodWarm);
  headboard.position.set(0, 0.92, -1.32);
  bedGroup.add(headboard);
  const footboard = new THREE.Mesh(getBoxGeo(2.12, 0.5, 0.14), woodWarm);
  footboard.position.set(0, 0.56, 1.32);
  bedGroup.add(footboard);

  // Matrac, pihe párna és vörös takaró
  const mattress = new THREE.Mesh(getBoxGeo(2.04, 0.28, 2.54), creamMat);
  mattress.position.set(0, 0.62, 0);
  bedGroup.add(mattress);

  const pillow = new THREE.Mesh(getBoxGeo(1.48, 0.22, 0.62), lowMat(0xffffff));
  pillow.position.set(0, 0.84, -0.82);
  pillow.rotation.x = 0.14;
  bedGroup.add(pillow);

  const blanket = new THREE.Mesh(getBoxGeo(2.12, 0.22, 1.7), blanketMat);
  blanket.position.set(0, 0.73, 0.4);
  blanket.castShadow = true;
  bedGroup.add(blanket);

  const blanketFold = new THREE.Mesh(getBoxGeo(2.14, 0.14, 0.26), blanketTrim);
  blanketFold.position.set(0, 0.79, -0.44);
  bedGroup.add(blanketFold);
  root.add(bedGroup);

  // Interakciós padlókör az Ágy mellett
  const bedRing = new THREE.Mesh(
    new THREE.RingGeometry(0.68, 0.86, 26),
    new THREE.MeshBasicMaterial({
      color: 0x8cb8ff,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
    })
  );
  bedRing.rotation.x = -Math.PI / 2;
  bedRing.position.set(-1.65, 0.04, -1.35);
  root.add(bedRing);

  // Kis éjjeliszekrény + pislákoló gyertya az ágy mellett
  const nightStand = new THREE.Mesh(getBoxGeo(0.72, 0.72, 0.72), woodMid);
  nightStand.position.set(-1.85, 0.36, -3.55);
  nightStand.castShadow = true;
  root.add(nightStand);
  const nsTop = new THREE.Mesh(getBoxGeo(0.8, 0.08, 0.78), timberDark);
  nsTop.position.set(-1.85, 0.74, -3.55);
  root.add(nsTop);

  const candleBody = new THREE.Mesh(getCylGeo(0.06, 0.07, 0.26, 8), creamMat);
  candleBody.position.set(-1.85, 0.91, -3.55);
  root.add(candleBody);
  const candleFlame = new THREE.Mesh(
    getSphereGeo(0.075, 6, 5),
    lowMat(0xffdd66, { emissive: 0xff9a1f, emissiveIntensity: 1.4 })
  );
  candleFlame.scale.set(0.75, 1.4, 0.75);
  candleFlame.position.set(-1.85, 1.11, -3.55);
  root.add(candleFlame);

  const candleLight = new THREE.PointLight(0xffad42, 4.4, 9.5, 1.6);
  candleLight.position.set(-1.85, 1.45, -3.35);
  root.add(candleLight);

  // 5. PARAFATABLA (Corkboard az északi fal közepén: x = 0.25, z = -3.96) — [E] Tervek & Arzenál!
  const boardGroup = new THREE.Group();
  boardGroup.position.set(0.25, 0, -3.96);

  const boardOuter = new THREE.Mesh(getBoxGeo(3.05, 1.85, 0.14), timberDark);
  boardOuter.position.set(0, 2.02, 0);
  boardOuter.castShadow = true;
  boardGroup.add(boardOuter);

  const boardCork = new THREE.Mesh(getBoxGeo(2.78, 1.58, 0.16), lowMat(0xad7c45));
  boardCork.position.set(0, 2.02, 0.02);
  boardGroup.add(boardCork);

  // Kitűzött kék tervrajzok (Kocsma felújítása) + pergamen szinergia-cetlik piros/arany gombostűkkel
  const notes = [
    [-0.96, 2.38, 0.5, 0.52, 0.05, 0xd93829, 0xd7e7f7],  // Kék tervrajz
    [-0.22, 2.42, 0.52, 0.46, -0.04, 0xffd24a, 0xf7e8c4], // Pergamen jegyzet
    [0.54, 2.36, 0.5, 0.52, 0.04, 0xd93829, 0xd7e7f7],   // Kék tervrajz
    [-0.74, 1.72, 0.52, 0.46, -0.06, 0xffd24a, 0xf7e8c4],
    [0.06, 1.76, 0.52, 0.48, 0.05, 0xd93829, 0xf7e8c4],
    [0.88, 1.74, 0.5, 0.46, -0.04, 0xffd24a, 0xd7e7f7],
  ];
  for (const [nx, ny, nw, nh, rot, pinCol, paperCol] of notes) {
    const paper = new THREE.Mesh(
      getBoxGeo(nw, nh, 0.03),
      lowMat(paperCol, { emissive: 0x3b2c12, emissiveIntensity: 0.2 })
    );
    paper.position.set(nx, ny, 0.12);
    paper.rotation.z = rot;
    boardGroup.add(paper);

    const pin = new THREE.Mesh(
      getSphereGeo(0.05, 6, 5),
      lowMat(pinCol, { emissive: pinCol, emissiveIntensity: 0.4 })
    );
    pin.position.set(nx, ny + nh * 0.36, 0.155);
    boardGroup.add(pin);
  }

  // Összekötő PIROS ÉS ARANY fonalak a cetlik között
  const redStringMat = lowMat(0xd93829, { emissive: 0x991f14, emissiveIntensity: 0.55 });
  const goldStringMat = lowMat(0xffd760, { emissive: 0xd99b1e, emissiveIntensity: 0.6 });
  const strings = [
    [-0.58, 2.4, 0.72, 0.05, redStringMat],
    [0.16, 2.39, 0.74, -0.08, goldStringMat],
    [-0.34, 1.74, 0.78, 0.06, goldStringMat],
    [0.47, 1.75, 0.8, -0.05, redStringMat],
    [-0.84, 2.06, 0.64, 1.32, redStringMat],
    [-0.08, 2.08, 0.62, 1.75, goldStringMat],
    [0.72, 2.05, 0.64, 1.25, redStringMat],
  ];
  for (const [sx, sy, slen, srot, mat] of strings) {
    const str = new THREE.Mesh(getBoxGeo(slen, 0.028, 0.022), mat);
    str.position.set(sx, sy, 0.145);
    str.rotation.z = srot;
    boardGroup.add(str);
  }

  // Fali réz lámpás a Parafatabla fölött
  const lampArm = new THREE.Mesh(getBoxGeo(0.12, 0.12, 0.42), ironMat);
  lampArm.position.set(0, 3.12, 0.2);
  boardGroup.add(lampArm);
  const lampCap = new THREE.Mesh(getCylGeo(0.14, 0.28, 0.16, 8), brassMat);
  lampCap.position.set(0, 3.04, 0.38);
  boardGroup.add(lampCap);
  const lampBulb = new THREE.Mesh(
    getSphereGeo(0.12, 8, 6),
    lowMat(0xfff0aa, { emissive: 0xffc842, emissiveIntensity: 1.5 })
  );
  lampBulb.position.set(0, 2.92, 0.38);
  boardGroup.add(lampBulb);

  const boardLight = new THREE.PointLight(0xffcb62, 6.0, 11.0, 1.45);
  boardLight.position.set(0, 2.75, 0.78);
  boardGroup.add(boardLight);
  root.add(boardGroup);

  // Pulzáló arany interakciós padlókör a Parafatabla előtt
  const boardRing = new THREE.Mesh(
    new THREE.RingGeometry(0.74, 0.94, 28),
    new THREE.MeshBasicMaterial({
      color: 0xffdc64,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
    })
  );
  boardRing.rotation.x = -Math.PI / 2;
  boardRing.position.set(0.25, 0.04, -2.55);
  root.add(boardRing);

  const boardFill = new THREE.Mesh(
    new THREE.CircleGeometry(0.76, 28),
    new THREE.MeshBasicMaterial({
      color: 0xffd24a,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.12,
      depthWrite: false,
    })
  );
  boardFill.rotation.x = -Math.PI / 2;
  boardFill.position.set(0.25, 0.035, -2.55);
  root.add(boardFill);

  // 6. FA ÍRÓASZTAL A "HOGYAN VEZESSÜNK JÓ KOCSMÁT?" KÉZIKÖNYVVEL (x = 3.75, z = -1.65) — [E]!
  const deskGroup = new THREE.Group();
  deskGroup.position.set(3.75, 0, -1.65);

  const deskTop = new THREE.Mesh(getBoxGeo(1.38, 0.12, 2.45), woodWarm);
  deskTop.position.set(0, 0.92, 0);
  deskTop.castShadow = true;
  deskGroup.add(deskTop);

  for (const [dx, dz] of [
    [-0.56, -1.06],
    [0.56, -1.06],
    [-0.56, 1.06],
    [0.56, 1.06],
  ]) {
    const leg = new THREE.Mesh(getBoxGeo(0.14, 0.92, 0.14), timberDark);
    leg.position.set(dx, 0.46, dz);
    leg.castShadow = true;
    deskGroup.add(leg);
  }
  // Fiók-test az asztal alatt
  const drawer = new THREE.Mesh(getBoxGeo(1.16, 0.34, 2.1), woodMid);
  drawer.position.set(0, 0.7, 0);
  deskGroup.add(drawer);

  // Kinyitott, illusztrált bőrkötésű KÉZIKÖNYV az asztalon!
  const bookGroup = new THREE.Group();
  bookGroup.position.set(-0.08, 1.02, 0.05);
  bookGroup.rotation.y = -0.35;

  const bookCover = new THREE.Mesh(getBoxGeo(0.76, 0.05, 0.98), lowMat(0x7a1c22));
  bookGroup.add(bookCover);
  const pageLeft = new THREE.Mesh(
    getBoxGeo(0.34, 0.06, 0.88),
    lowMat(0xfbf0d4, { emissive: 0x453517, emissiveIntensity: 0.25 })
  );
  pageLeft.position.set(-0.18, 0.04, 0);
  pageLeft.rotation.z = 0.07;
  bookGroup.add(pageLeft);
  const pageRight = new THREE.Mesh(
    getBoxGeo(0.34, 0.06, 0.88),
    lowMat(0xfbf0d4, { emissive: 0x453517, emissiveIntensity: 0.25 })
  );
  pageRight.position.set(0.18, 0.04, 0);
  pageRight.rotation.z = -0.07;
  bookGroup.add(pageRight);
  const bookmark = new THREE.Mesh(getBoxGeo(0.05, 0.02, 0.42), brassMat);
  bookmark.position.set(0.02, 0.08, 0.34);
  bookGroup.add(bookmark);
  deskGroup.add(bookGroup);

  // Asztali gyertya + tintatartó + lúdtoll a kézikönyv mellett
  const deskCandle = new THREE.Mesh(getCylGeo(0.055, 0.065, 0.24, 8), creamMat);
  deskCandle.position.set(0.28, 1.1, -0.78);
  deskGroup.add(deskCandle);
  const deskFlame = new THREE.Mesh(
    getSphereGeo(0.07, 6, 5),
    lowMat(0xffe075, { emissive: 0xffa020, emissiveIntensity: 1.4 })
  );
  deskFlame.scale.set(0.75, 1.35, 0.75);
  deskFlame.position.set(0.28, 1.28, -0.78);
  deskGroup.add(deskFlame);

  const deskLight = new THREE.PointLight(0xffbe55, 4.6, 8.5, 1.55);
  deskLight.position.set(0.1, 1.65, -0.45);
  deskGroup.add(deskLight);

  const inkPot = new THREE.Mesh(getCylGeo(0.06, 0.075, 0.14, 8), lowMat(0x21293a));
  inkPot.position.set(-0.22, 1.05, -0.72);
  deskGroup.add(inkPot);
  const quill = new THREE.Mesh(getBoxGeo(0.04, 0.42, 0.08), lowMat(0xf5efe0));
  quill.position.set(-0.14, 1.24, -0.72);
  quill.rotation.z = -0.45;
  deskGroup.add(quill);

  // Fa szék az íróasztal előtt kissé félretolva
  const chairSeat = new THREE.Mesh(getBoxGeo(0.68, 0.08, 0.68), woodMid);
  chairSeat.position.set(-0.95, 0.52, 0.92);
  chairSeat.rotation.y = 0.55;
  deskGroup.add(chairSeat);
  for (const [cx, cz] of [
    [-0.25, -0.25],
    [0.25, -0.25],
    [-0.25, 0.25],
    [0.25, 0.25],
  ]) {
    const cl = new THREE.Mesh(getBoxGeo(0.08, 0.52, 0.08), timberDark);
    cl.position.set(-0.95 + cx * 0.85, 0.26, 0.92 + cz * 0.85);
    deskGroup.add(cl);
  }
  root.add(deskGroup);

  // Interakciós padlókör az Íróasztal / Kézikönyv előtt
  const handbookRing = new THREE.Mesh(
    new THREE.RingGeometry(0.7, 0.88, 28),
    new THREE.MeshBasicMaterial({
      color: 0xffb36b,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    })
  );
  handbookRing.rotation.x = -Math.PI / 2;
  handbookRing.position.set(2.25, 0.04, -1.65);
  root.add(handbookRing);

  const handbookFill = new THREE.Mesh(
    new THREE.CircleGeometry(0.72, 28),
    new THREE.MeshBasicMaterial({
      color: 0xffa652,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.11,
      depthWrite: false,
    })
  );
  handbookFill.rotation.x = -Math.PI / 2;
  handbookFill.position.set(2.25, 0.035, -1.65);
  root.add(handbookFill);

  // 7. Dekoratív fa lépcsőlejárat a kocsma felé (jobb elöl — hangulati elem, nem interaktív)
  const stairsGroup = new THREE.Group();
  stairsGroup.position.set(4.15, 0, 2.55);
  const stairPit = new THREE.Mesh(getBoxGeo(1.65, 0.06, 1.9), lowMat(0x16110e));
  stairPit.position.set(0, 0.015, 0);
  stairsGroup.add(stairPit);
  for (let s = 0; s < 3; s++) {
    const step = new THREE.Mesh(getBoxGeo(1.42, 0.14, 0.42), s % 2 === 0 ? woodWarm : woodMid);
    step.position.set(0, -0.04 - s * 0.16, -0.58 + s * 0.46);
    stairsGroup.add(step);
  }
  for (const rz of [-0.98, 0.98]) {
    const rPost = new THREE.Mesh(getBoxGeo(0.13, 0.88, 0.13), timberDark);
    rPost.position.set(-0.82, 0.44, rz);
    stairsGroup.add(rPost);
  }
  const railNorth = new THREE.Mesh(getBoxGeo(1.72, 0.1, 0.1), woodWarm);
  railNorth.position.set(0, 0.82, -0.98);
  stairsGroup.add(railNorth);
  root.add(stairsGroup);

  // 8. INTERAKTÍV PÉNZES LÁDIKÓ / SZÉF (bal elöl: x = -3.55, z = 2.35 — [E] Kamat-Széf!)
  const chestGroup = new THREE.Group();
  chestGroup.position.set(-3.55, 0, 2.35);
  chestGroup.rotation.y = 0.52;

  const chestBase = new THREE.Mesh(getBoxGeo(1.26, 0.56, 0.76), woodMid);
  chestBase.position.set(0, 0.28, 0);
  chestBase.castShadow = true;
  chestBase.receiveShadow = true;
  chestGroup.add(chestBase);

  // Domború vasalt fedél
  const chestLid = new THREE.Mesh(getCylGeo(0.38, 0.38, 1.26, 8), woodWarm);
  chestLid.rotation.z = Math.PI / 2;
  chestLid.scale.set(0.65, 1, 1);
  chestLid.position.set(0, 0.56, 0);
  chestLid.castShadow = true;
  chestGroup.add(chestLid);

  // Vasabroncsok és réz szegélyek
  for (const bx of [-0.46, 0, 0.46]) {
    const strap = new THREE.Mesh(getBoxGeo(0.09, 0.6, 0.8), ironMat);
    strap.position.set(bx, 0.3, 0);
    chestGroup.add(strap);
    const lidStrap = new THREE.Mesh(getCylGeo(0.395, 0.395, 0.09, 8), ironMat);
    lidStrap.rotation.z = Math.PI / 2;
    lidStrap.scale.set(0.66, 1, 1);
    lidStrap.position.set(bx, 0.56, 0);
    chestGroup.add(lidStrap);
  }
  const chestRim = new THREE.Mesh(getBoxGeo(1.3, 0.08, 0.8), brassMat);
  chestRim.position.set(0, 0.55, 0);
  chestGroup.add(chestRim);

  // Réz lakatpánt + fénylő arany lakat az elülső oldalon
  const lockPlate = new THREE.Mesh(getBoxGeo(0.24, 0.24, 0.08), brassMat);
  lockPlate.position.set(0, 0.47, 0.4);
  chestGroup.add(lockPlate);
  const goldGlowMat = new THREE.MeshStandardMaterial({
    color: 0xffd54f,
    emissive: 0x8a5a08,
    emissiveIntensity: 0.45,
    roughness: 0.32,
    metalness: 0.65,
    flatShading: true,
  });
  const coinStack1 = new THREE.Mesh(getCylGeo(0.11, 0.11, 0.14, 7), goldGlowMat);
  coinStack1.position.set(0.76, 0.07, 0.14);
  chestGroup.add(coinStack1);
  const coinStack2 = new THREE.Mesh(getCylGeo(0.1, 0.1, 0.09, 7), goldGlowMat);
  coinStack2.position.set(0.92, 0.045, -0.05);
  chestGroup.add(coinStack2);

  root.add(chestGroup);

  // Interakciós arany padlókör a Pénzes Ládikó előtt
  const chestRing = new THREE.Mesh(
    new THREE.RingGeometry(0.68, 0.86, 28),
    new THREE.MeshBasicMaterial({
      color: 0xffd857,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    })
  );
  chestRing.rotation.x = -Math.PI / 2;
  chestRing.position.set(-2.35, 0.04, 1.85);
  root.add(chestRing);

  const chestFill = new THREE.Mesh(
    new THREE.CircleGeometry(0.7, 28),
    new THREE.MeshBasicMaterial({
      color: 0xffc83b,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.12,
      depthWrite: false,
    })
  );
  chestFill.rotation.x = -Math.PI / 2;
  chestFill.position.set(-2.35, 0.035, 1.85);
  root.add(chestFill);

  const barrel = createBarrelProp(4.35, -3.45, 0.88);
  root.add(barrel);

  const shield = new THREE.Mesh(getCylGeo(0.42, 0.36, 0.08, 6), blanketMat);
  shield.rotation.x = Math.PI / 2;
  shield.position.set(-3.4, 2.38, -4.02);
  root.add(shield);
  const shieldBoss = new THREE.Mesh(getSphereGeo(0.12, 6, 5), brassMat);
  shieldBoss.position.set(-3.4, 2.38, -3.96);
  root.add(shieldBoss);

  return {
    root,
    candleFlame,
    candleLight,
    deskFlame,
    deskLight,
    boardLight,
    boardRing,
    handbookRing,
    bedRing,
    chestRing,
    interactPoints: {
      board: { x: 0.25, z: -2.55, labelPos: { x: 0.25, y: 3.18, z: -3.75 }, radius: 1.95 },
      handbook: { x: 2.25, z: -1.65, labelPos: { x: 3.65, y: 1.85, z: -1.65 }, radius: 1.95 },
      bed: { x: -1.65, z: -1.35, labelPos: { x: -3.4, y: 1.85, z: -2.25 }, radius: 2.0 },
      chest: { x: -2.35, z: 1.85, labelPos: { x: -3.55, y: 1.55, z: 2.35 }, radius: 2.1 },
    },
  };
}

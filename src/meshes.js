// Optimalizált procedurális 3D kocsma, szobák, csapóajtós tornyok, állomások és vendégek
// Közös geometria- és anyag-gyorsítótárral + minimális draw call-lal a folyamatos 60+ FPS-ért
import * as THREE from 'three';

const materialCache = new Map();
const geometryCache = new Map();

// Gyors, megosztott Lambert anyag (flatShading-gel alacsony poligonszámú stílus, 3-5x gyorsabb a PBR-nél)
function lowMat(color, opts = {}) {
  const key = `${color}_${opts.emissive || 0}_${opts.emissiveIntensity || 0}_${opts.opacity ?? 1}_${opts.flat === false ? 0 : 1}`;
  if (materialCache.has(key)) return materialCache.get(key);
  const mat = new THREE.MeshLambertMaterial({
    color,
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

  const woodDark = lowMat(isVip ? 0x4d1d22 : 0x4c2b14);
  const woodTop = lowMat(isVip ? 0x7b2d34 : 0x7f4c26);
  const iron = lowMat(0x2f2f35);

  // Kerek fa asztallap
  const top = new THREE.Mesh(getCylGeo(0.95, 0.95, 0.13, 10), woodTop);
  top.position.y = 0.86;
  top.castShadow = true;
  top.receiveShadow = true;
  g.add(top);

  if (isVip) {
    const cloth = new THREE.Mesh(getCylGeo(0.84, 0.88, 0.04, 10), lowMat(0x9e1b30));
    cloth.position.y = 0.94;
    g.add(cloth);
    const leg = new THREE.Mesh(getCylGeo(0.22, 0.36, 0.82, 8), woodDark);
    leg.position.y = 0.41;
    g.add(leg);
  } else {
    // Vaspántos hordó talpazat (pont mint a referencia képen!)
    const barrelLeg = new THREE.Mesh(getCylGeo(0.46, 0.42, 0.8, 9), lowMat(0x633a1d));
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

// Hordó díszlet
function createBarrelProp(x, z, scale = 1, lying = false) {
  const g = new THREE.Group();
  g.position.set(x, lying ? 0.52 * scale : 0, z);

  const wood = lowMat(0x734625);
  const iron = lowMat(0x3a3a40);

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

// Söntéspult: 5 óriás hordóból álló piramis, 3 réz sörcsap tálcán, korsószekrény és bárszékek (2. referencia kép!)
function createBarCounter(x, z) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);

  const oak = lowMat(0x633b1d);
  const darkOak = lowMat(0x3f2311);
  const counterTop = lowMat(0x9a6234);
  const brass = lowMat(0xe5b242);
  const silver = lowMat(0xaeb3bc);
  const iron = lowMat(0x33353b);
  const caskWood = lowMat(0x7c4a24);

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

  // 5 ÓRIÁS SÖRÖSHORDÓ PIRAMIS (3 alul + 2 felül) a bal/közép részen!
  const caskGeo = getCylGeo(0.46, 0.46, 0.92, 10);
  const hoopGeo = getCylGeo(0.49, 0.49, 0.08, 10);
  const caskRack = new THREE.Mesh(getBoxGeo(3.4, 0.22, 0.8), darkOak);
  caskRack.position.set(-0.85, 0.85, 0.72);
  g.add(caskRack);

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
    g.add(c);
    const h = new THREE.Mesh(hoopGeo, iron);
    h.rotation.x = Math.PI / 2;
    h.position.set(cx, cy, 0.44);
    g.add(h);
    const sp = new THREE.Mesh(getCylGeo(0.04, 0.04, 0.2, 6), brass);
    sp.rotation.x = Math.PI / 2;
    sp.position.set(cx, cy - 0.16, 0.24);
    g.add(sp);
  }

  // Jobb oldali magas fa korsószekrény ónkorsókkal (pont mint a 2. referencia képen!)
  const cabinet = new THREE.Mesh(getBoxGeo(1.55, 2.4, 0.56), oak);
  cabinet.position.set(1.85, 1.2, 0.76);
  g.add(cabinet);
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
  g.add(mugInst);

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

  return { group: g, bellPivot };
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

  // Láncok + nagy fém lakat a lezárt rácson (feloldáskor eltűnik!)
  const ropeGroup = new THREE.Group();
  const faceX = isVip ? -0.22 : 0.22;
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
  const buildRoadRibbon = (extraWidth, yOffset, colorHex) => {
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
    const m = new THREE.Mesh(geo, lowMat(colorHex));
    return m;
  };
  g.add(buildRoadRibbon(0.32, 0.045, 0x9b7c52));
  g.add(buildRoadRibbon(0.0, 0.07, 0xcab082));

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
  const pineTrunk = new THREE.InstancedMesh(getCylGeo(0.24, 0.36, 1.8, 6), woodDark, pineCoords.length);
  const pineC1 = new THREE.InstancedMesh(getConeGeo(1.6, 2.5, 7), lowMat(0x346630), pineCoords.length);
  const pineC2 = new THREE.InstancedMesh(getConeGeo(1.25, 2.3, 7), lowMat(0x437a39), pineCoords.length);
  const pineC3 = new THREE.InstancedMesh(getConeGeo(0.85, 2.0, 7), lowMat(0x559144), pineCoords.length);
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
  const oakTrunk = new THREE.InstancedMesh(getCylGeo(0.24, 0.38, 2.25, 6), lowMat(0x694222), oakCoords.length);
  const oakCrown1 = new THREE.InstancedMesh(getDodecaGeo(1.48), lowMat(0x6ea33d), oakCoords.length);
  const oakCrown2 = new THREE.InstancedMesh(getDodecaGeo(1.08), lowMat(0x84b848), oakCoords.length);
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
  const bushInst = new THREE.InstancedMesh(getDodecaGeo(0.75), lowMat(0x4b8736), bushCoords.length);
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
  const rockInst = new THREE.InstancedMesh(getDodecaGeo(0.75), lowMat(0x888b90), rockCoords.length);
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

  scene.add(g);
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

  return g;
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
export function buildTavernEnvironment(scene) {
  buildOutdoorSurroundings(scene);
  const env = {
    torches: [],
    fireplace: null,
    bar: null,
    cellarDoors: [],
    vipDoors: [],
    cellarVeil: null,
    vipVeil: null,
    cellarBorder: null,
    vipBorder: null,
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

  // --- 1. FŐTEREM (meleg méz-tölgy padló + vastag kő dióráma-alapzat + fa peremkeret) ---
  const plinthTex = createStoneTexture('#7a746c', '#4a453f');
  plinthTex.repeat.set(6, 1);
  const plinthMat = new THREE.MeshLambertMaterial({ map: plinthTex });

  const mainPlinth = new THREE.Mesh(new THREE.BoxGeometry(22.8, 0.9, 18.8), plinthMat);
  mainPlinth.position.set(0, -0.67, 0);
  scene.add(mainPlinth);

  const mainFloor = new THREE.Mesh(
    new THREE.BoxGeometry(22, 0.44, 18),
    new THREE.MeshLambertMaterial({ map: woodMainTex })
  );
  mainFloor.position.set(0, -0.22, 0);
  mainFloor.receiveShadow = true;
  scene.add(mainFloor);

  // Kőboltíves BEJÁRAT + "BEJÁRAT" tábla
  scene.add(createEntranceArchway(-8.0, -9.1));

  // Felső fagerendák és 2 kovácsoltvas gyertyás csillár (a hátsó sávban, hogy ne takarják a padokat!)
  const rafter1 = new THREE.Mesh(getBoxGeo(0.28, 0.28, 7.6), timberMat);
  rafter1.position.set(-4.6, 3.65, -5.2);
  scene.add(rafter1);
  const rafter2 = new THREE.Mesh(getBoxGeo(0.28, 0.28, 7.6), timberMat);
  rafter2.position.set(4.4, 3.65, -5.2);
  scene.add(rafter2);
  scene.add(createChandelier(-4.6, 2.75, -5.0));
  scene.add(createChandelier(4.4, 2.75, -5.0));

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

  env.fireplace = createFireplace(0, -8.4);
  scene.add(env.fireplace.group);

  env.bar = createBarCounter(2.5, 7.55);
  scene.add(env.bar.group);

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

  scene.add(createTableSet(-9.4, 7.1, false));
  scene.add(createTableSet(9.5, -6.9, false));
  scene.add(createTableSet(2.1, 0.35, false));
  scene.add(createBarrelProp(-10.1, -3.2, 0.95));
  scene.add(createBarrelProp(-10.1, -2.1, 0.85));
  scene.add(createBarrelProp(9.9, 7.2, 1.0));
  scene.add(createBarrelProp(-2.5, 7.8, 0.95));
  scene.add(createBarrelProp(-1.4, 8.0, 0.85));

  const rug = new THREE.Mesh(getBoxGeo(2.8, 0.04, 1.8), lowMat(0x8e2c26));
  rug.position.set(2.1, 0.02, 0.35);
  scene.add(rug);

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
  scene.add(createTableSet(20.4, -6.2, true));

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

// Friss ital-kellék és lövedékek (Sörágyú = Repülő Hordólövedék!)
export function createDrinkPropMesh(drinkType) {
  const g = new THREE.Group();
  if (drinkType === 'sor') {
    // Hordólövedék (Repülő hordó vaspántokkal és habcseppel, a Sörágyú tervrajz alapján!)
    const keg = new THREE.Mesh(getCylGeo(0.18, 0.18, 0.42, 8), lowMat(0x8c5628));
    keg.rotation.x = Math.PI / 2;
    keg.position.y = 0.2;
    g.add(keg);
    const bulge = new THREE.Mesh(getCylGeo(0.215, 0.215, 0.24, 8), lowMat(0x9c6230));
    bulge.rotation.x = Math.PI / 2;
    bulge.position.y = 0.2;
    g.add(bulge);
    const iron = lowMat(0x3a3d45);
    for (const dz of [-0.14, 0.14]) {
      const band = new THREE.Mesh(getCylGeo(0.205, 0.205, 0.045, 8), iron);
      band.rotation.x = Math.PI / 2;
      band.position.set(0, 0.2, dz);
      g.add(band);
    }
    const foam = new THREE.Mesh(getDodecaGeo(0.12), lowMat(0xfff6dc));
    foam.position.set(0, 0.22, -0.24);
    g.add(foam);
  } else if (drinkType === 'palinka') {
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
    const umbrella = new THREE.Mesh(getConeGeo(0.14, 0.1, 6), lowMat(0x4be3e8));
    umbrella.position.set(0.08, 0.48, 0);
    umbrella.rotation.z = -0.35;
    g.add(umbrella);
  } else {
    const body = new THREE.Mesh(getCylGeo(0.14, 0.16, 0.36, 7), lowMat(0x6e2414));
    body.position.y = 0.18;
    g.add(body);
    const neck = new THREE.Mesh(getCylGeo(0.06, 0.08, 0.18, 6), lowMat(0x4f1a0e));
    neck.position.y = 0.43;
    g.add(neck);
    const label = new THREE.Mesh(getBoxGeo(0.2, 0.14, 0.3), lowMat(0xe8d2a2));
    label.position.y = 0.2;
    g.add(label);
  }
  return g;
}

// 3 szintű, részletes low-poly SÖRÁGYÚ (a beküldött Sörágyú toronyterv alapján!)
function createBeerCannonMesh(level = 1) {
  const g = new THREE.Group();
  const wood = lowMat(0x7c4c26);
  const woodDark = lowMat(0x523117);
  const woodDeck = lowMat(0x986435);
  const iron = lowMat(0x3f434c);
  const ironLight = lowMat(0x69707d);
  const brass = lowMat(0xdca83b);
  const copper = lowMat(0xc46b32);
  const foamMat = lowMat(0xfff6dc);

  // Forgatható fa talpazat (minden szinten)
  const deck = new THREE.Mesh(getCylGeo(0.92, 0.96, 0.14, 14), woodDeck);
  deck.position.y = 0.08;
  deck.receiveShadow = true;
  g.add(deck);

  // Talpazat perem + 2-3. szinten kovácsoltvas peremkapcsok (8 db)
  const trimRing = new THREE.Mesh(
    getCylGeo(0.95, 0.98, 0.11, 14),
    new THREE.MeshLambertMaterial({
      color: level === 1 ? 0x5c371c : level === 2 ? 0x4b4e57 : 0x3b3f48,
      flatShading: true,
    })
  );
  trimRing.position.y = 0.05;
  g.add(trimRing);

  if (level >= 2) {
    const clampGeo = getBoxGeo(0.14, 0.16, 0.18);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const clamp = new THREE.Mesh(clampGeo, ironLight);
      clamp.position.set(Math.cos(a) * 0.91, 0.11, Math.sin(a) * 0.91);
      clamp.rotation.y = -a;
      g.add(clamp);
    }
  }

  // Rugós csapóajtó & újratöltő nyílás a talpazat hátsó/bal oldalán
  const hole = new THREE.Mesh(getBoxGeo(0.46, 0.08, 0.44), lowMat(0x18100a));
  hole.position.set(-0.42, 0.14, -0.34);
  g.add(hole);
  const hatchRim = new THREE.Mesh(getBoxGeo(0.54, 0.06, 0.52), iron);
  hatchRim.position.set(-0.42, 0.13, -0.34);
  g.add(hatchRim);

  const trapdoorPivot = new THREE.Group();
  trapdoorPivot.position.set(-0.42, 0.17, -0.56);
  const doorMesh = new THREE.Mesh(getBoxGeo(0.46, 0.06, 0.44), wood);
  doorMesh.position.set(0, 0.02, 0.22);
  trapdoorPivot.add(doorMesh);
  const latch = new THREE.Mesh(getBoxGeo(0.14, 0.07, 0.1), level >= 2 ? brass : ironLight);
  latch.position.set(0, 0.05, 0.36);
  trapdoorPivot.add(latch);
  g.add(trapdoorPivot);

  // Csapóajtó alól felemelkedő friss hordólövedék
  const reloadProp = createDrinkPropMesh('sor');
  reloadProp.position.set(-0.42, -0.05, -0.34);
  reloadProp.scale.setScalar(0.85);
  reloadProp.visible = false;
  g.add(reloadProp);

  // Forgó felső ágyúegység (talpazaton forog a célpont felé!)
  const head = new THREE.Group();
  head.position.set(0, 0.16, 0);
  g.add(head);

  // Segédfüggvény egy hordó-ágyúcső felépítéséhez (Lv1: vaspántos, Lv2/3: sárgaréz abroncsos + réz torkolat)
  const buildBarrelTube = (bx, by, bz, scale = 1, ornate = false) => {
    const bg = new THREE.Group();
    bg.position.set(bx, by, bz);

    const hoopMat = ornate ? brass : iron;
    // Hordó test (enyhén hasas sziluett 3 szegmensből)
    const rear = new THREE.Mesh(getCylGeo(0.32 * scale, 0.25 * scale, 0.34 * scale, 10), wood);
    rear.rotation.x = Math.PI / 2;
    rear.position.z = -0.32 * scale;
    bg.add(rear);

    const mid = new THREE.Mesh(getCylGeo(0.32 * scale, 0.32 * scale, 0.38 * scale, 10), lowMat(0x8c5628));
    mid.rotation.x = Math.PI / 2;
    mid.castShadow = true;
    bg.add(mid);

    const front = new THREE.Mesh(getCylGeo(0.24 * scale, 0.32 * scale, 0.36 * scale, 10), wood);
    front.rotation.x = Math.PI / 2;
    front.position.z = 0.33 * scale;
    bg.add(front);

    // Abroncsok (vas vagy sárgaréz)
    for (const [hz, hr] of [
      [-0.24 * scale, 0.325 * scale],
      [0.08 * scale, 0.335 * scale],
      [0.34 * scale, 0.295 * scale],
    ]) {
      const band = new THREE.Mesh(getCylGeo(hr, hr, 0.065 * scale, 10), hoopMat);
      band.rotation.x = Math.PI / 2;
      band.position.z = hz;
      bg.add(band);
    }

    // Torkolatgyűrű + sötét csőszáj
    const muzzle = new THREE.Mesh(
      getCylGeo(0.26 * scale, 0.24 * scale, 0.14 * scale, 10),
      ornate ? brass : woodDark
    );
    muzzle.rotation.x = Math.PI / 2;
    muzzle.position.z = 0.56 * scale;
    bg.add(muzzle);

    const bore = new THREE.Mesh(getCylGeo(0.16 * scale, 0.16 * scale, 0.06 * scale, 8), lowMat(0x1b120b));
    bore.rotation.x = Math.PI / 2;
    bore.position.z = 0.61 * scale;
    bg.add(bore);

    return bg;
  };

  if (level === 1) {
    // --- 1. SZINT: ALAP SÖRÁGYÚ (rusztikus fa A-keret, hajtókar, vaspántos hordócső) ---
    for (const sx of [-0.34, 0.34]) {
      const skid = new THREE.Mesh(getBoxGeo(0.12, 0.1, 0.88), woodDark);
      skid.position.set(sx, 0.05, 0);
      head.add(skid);
      const strutF = new THREE.Mesh(getBoxGeo(0.1, 0.56, 0.12), wood);
      strutF.position.set(sx, 0.32, 0.16);
      strutF.rotation.x = -0.32;
      head.add(strutF);
      const strutB = new THREE.Mesh(getBoxGeo(0.1, 0.56, 0.12), wood);
      strutB.position.set(sx, 0.32, -0.16);
      strutB.rotation.x = 0.32;
      head.add(strutB);
    }
    // Kis hajtókar oldalra
    const crank = new THREE.Mesh(getBoxGeo(0.18, 0.24, 0.06), ironLight);
    crank.position.set(-0.46, 0.42, 0);
    head.add(crank);

    head.add(buildBarrelTube(0, 0.56, 0.06, 1.0, false));
  } else if (level === 2) {
    // --- 2. SZINT: FEJLESZTETT SÖRÁGYÚ (sárgaréz abroncsok, fogaskerék, nyomásmérő, 2 hordós lőszertár!) ---
    const turnPlate = new THREE.Mesh(getCylGeo(0.55, 0.58, 0.08, 10), iron);
    turnPlate.position.y = 0.04;
    head.add(turnPlate);

    for (const sx of [-0.36, 0.36]) {
      const frame = new THREE.Mesh(getBoxGeo(0.14, 0.62, 0.68), woodDark);
      frame.position.set(sx, 0.36, 0);
      head.add(frame);
      const cap = new THREE.Mesh(getBoxGeo(0.16, 0.12, 0.34), ironLight);
      cap.position.set(sx, 0.64, 0);
      head.add(cap);
    }

    // Bronz/fa fogaskerék a bal oldalon
    const gear = new THREE.Mesh(getCylGeo(0.24, 0.24, 0.08, 10), copper);
    gear.rotation.z = Math.PI / 2;
    gear.position.set(-0.46, 0.34, 0.08);
    head.add(gear);

    const barrel = buildBarrelTube(0, 0.62, 0.08, 1.08, true);
    head.add(barrel);

    // Nyomásmérő óra + réz habszelep az ágyú oldalán
    const gaugeRim = new THREE.Mesh(getCylGeo(0.13, 0.13, 0.06, 8), brass);
    gaugeRim.rotation.z = Math.PI / 2;
    gaugeRim.position.set(-0.36, 0.72, 0.1);
    head.add(gaugeRim);
    const gaugeFace = new THREE.Mesh(getCylGeo(0.1, 0.1, 0.07, 8), lowMat(0xf7f1df));
    gaugeFace.rotation.z = Math.PI / 2;
    gaugeFace.position.set(-0.36, 0.72, 0.1);
    head.add(gaugeFace);
    const valvePipe = new THREE.Mesh(getCylGeo(0.035, 0.035, 0.24, 6), copper);
    valvePipe.position.set(-0.34, 0.56, 0.1);
    head.add(valvePipe);
    const foamTop = new THREE.Mesh(getDodecaGeo(0.11), foamMat);
    foamTop.position.set(-0.18, 0.96, 0.08);
    head.add(foamTop);

    // Lőszertár (Hordó rack 2 kis tartalék hordóval a talpazat jobb oldalán!)
    const rack = new THREE.Mesh(getBoxGeo(0.42, 0.08, 0.56), woodDark);
    rack.position.set(0.56, 0.08, 0.18);
    head.add(rack);
    for (const rz of [0.02, 0.34]) {
      const mini = createDrinkPropMesh('sor');
      mini.position.set(0.56, 0.08, rz);
      mini.rotation.y = Math.PI / 2;
      mini.scale.setScalar(0.88);
      head.add(mini);
    }
  } else {
    // --- 3. SZINT: NEHÉZ SÖRÁGYÚ (MAX) — IKERCSÖVES, páncélozott vaskerettel, réz habcsövekkel és nagy lőszertárral! ---
    const heavyTurn = new THREE.Mesh(getCylGeo(0.68, 0.72, 0.12, 12), iron);
    heavyTurn.position.y = 0.06;
    head.add(heavyTurn);

    // Páncélozott acél ágyútalp
    for (const sx of [-0.52, 0, 0.52]) {
      const plate = new THREE.Mesh(getBoxGeo(0.13, 0.72, 0.76), ironLight);
      plate.position.set(sx, 0.44, 0);
      head.add(plate);
    }
    const crank = new THREE.Mesh(getBoxGeo(0.16, 0.3, 0.07), brass);
    crank.position.set(-0.64, 0.46, 0.06);
    head.add(crank);

    // KÉT PÁRHUZAMOS SÁRGARÉZ ABRONCSOS ÁGYÚCSŐ (IKERÁGYÚ!)
    head.add(buildBarrelTube(-0.27, 0.72, 0.12, 0.92, true));
    head.add(buildBarrelTube(0.27, 0.72, 0.12, 0.92, true));

    // Felső réz nyomáskiegyenlítő habcsövek + habzó gőzszelepek a csövek tetején
    const pipeBar = new THREE.Mesh(getCylGeo(0.04, 0.04, 0.62, 6), copper);
    pipeBar.rotation.z = Math.PI / 2;
    pipeBar.position.set(0, 1.12, -0.1);
    head.add(pipeBar);
    for (const px of [-0.27, 0.27]) {
      const riser = new THREE.Mesh(getCylGeo(0.04, 0.04, 0.26, 6), copper);
      riser.position.set(px, 1.0, -0.1);
      head.add(riser);
      const puff = new THREE.Mesh(getDodecaGeo(0.14), foamMat);
      puff.position.set(px, 1.18, -0.16);
      head.add(puff);
    }

    // Nagy lőszertár (3 álló/pakolt hordó jobbra + 1 balra hátul)
    const rack = new THREE.Mesh(getBoxGeo(0.48, 0.08, 0.72), woodDark);
    rack.position.set(0.64, 0.08, -0.05);
    g.add(rack);
    for (const [rx, ry, rz] of [
      [0.64, 0.26, -0.26],
      [0.64, 0.26, 0.16],
      [0.64, 0.56, -0.05],
      [-0.68, 0.24, 0.28],
    ]) {
      const keg = new THREE.Mesh(getCylGeo(0.14, 0.14, 0.34, 8), wood);
      keg.position.set(rx, ry, rz);
      g.add(keg);
      const hoop = new THREE.Mesh(getCylGeo(0.15, 0.15, 0.05, 8), iron);
      hoop.position.set(rx, ry, rz);
      g.add(hoop);
    }
  }

  g.userData = {
    typeId: 'sorcsap',
    level,
    head,
    arm: null,
    trapdoorPivot,
    reloadProp,
    trimRing,
    isTwinBarrel: level >= 3,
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
  const wood = lowMat(0x7d4e28);
  const woodDark = lowMat(0x523117);
  const woodDeck = lowMat(0x9b6637);
  const brass = lowMat(0xdca83b);
  const copper = lowMat(0xc46b32);
  const iron = lowMat(0x464b54);
  const steelLight = lowMat(0x88919e);
  const glassTint = lowMat(0xd8f3f8, { opacity: 0.45 });
  const lemonMat = lowMat(0xffe042);
  const redUmbMat = lowMat(0xd93636);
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

  // Segédfüggvény: csuklós réz robotkar (Citrom-adagoló vagy Esernyő-behelyező!)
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

    const upper = new THREE.Mesh(getBoxGeo(0.08, 0.4, 0.08), brass);
    upper.position.set(0, 0.62, 0.04);
    upper.rotation.x = 1.05;
    ag.add(upper);

    if (propType === 'lemon') {
      const lemon = new THREE.Mesh(getCylGeo(0.11, 0.11, 0.04, 8), lemonMat);
      lemon.rotation.z = Math.PI / 2;
      lemon.position.set(0, 0.52, 0.24);
      ag.add(lemon);
    } else if (propType === 'umbrella') {
      const stick = new THREE.Mesh(getCylGeo(0.018, 0.018, 0.26, 5), lowMat(0xf4e4c1));
      stick.position.set(0, 0.48, 0.22);
      stick.rotation.x = 0.25;
      ag.add(stick);
      const canopy = new THREE.Mesh(getConeGeo(0.18, 0.11, 7), redUmbMat);
      canopy.position.set(0, 0.58, 0.25);
      canopy.rotation.x = 0.25;
      ag.add(canopy);
    }
    return ag;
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

  if (level === 1) {
    // --- 1. SZINT: ALAP KOKTÉLKEVERŐ (fa asztalka + 1 citrom-kar + kézi rázó + fa rugós kanál) ---
    const bench = new THREE.Mesh(getBoxGeo(0.68, 0.08, 0.4), woodDeck);
    bench.position.set(-0.22, 0.3, -0.08);
    head.add(bench);
    for (const bx of [-0.48, 0.04]) {
      const leg = new THREE.Mesh(getBoxGeo(0.09, 0.3, 0.34), woodDark);
      leg.position.set(bx, 0.15, -0.08);
      head.add(leg);
    }

    // Készülő koktélpohár az asztalon
    const displayGlass = createDrinkPropMesh('koktel');
    displayGlass.position.set(-0.14, 0.34, -0.08);
    displayGlass.scale.setScalar(0.85);
    head.add(displayGlass);

    // Citrom-adagoló robotkar
    head.add(buildRobotArm(-0.48, -0.08, Math.PI / 2, 'lemon', 0.92));

    // Kis kézi tekerős keverő tartály
    const miniMixer = buildMixingTank(0.14, -0.42, 0.62);
    const crank = new THREE.Mesh(getBoxGeo(0.18, 0.05, 0.05), brass);
    crank.position.set(0.32, 0.45, -0.42);
    head.add(miniMixer, crank);

    // Rugós fa katapult-kanál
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

    // 1. Citrom-adagoló kar + 2. Esernyő-behelyező kar
    head.add(buildRobotArm(-0.62, -0.08, Math.PI / 2, 'lemon', 1.0));
    head.add(buildRobotArm(-0.24, -0.52, 0, 'umbrella', 0.92));

    // Nagy világító szivárványos Keverő tartály és rázó
    head.add(buildMixingTank(0.26, -0.44, 1.0));

    // Megerősített rugós fa katapult-kanál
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

    // Nagyobb Citrom-adagoló + Esernyő-behelyező robotkarok
    head.add(buildRobotArm(-0.64, -0.02, Math.PI / 2, 'lemon', 1.12));
    head.add(buildRobotArm(-0.26, -0.46, 0, 'umbrella', 0.98));

    // KÉT ÓRIÁS VILÁGÍTÓ SZIVÁRVÁNYOS TARTÁLY összekötő rézcsővel!
    head.add(buildMixingTank(0.06, -0.48, 0.96));
    head.add(buildMixingTank(0.5, -0.34, 0.96));
    const bridgePipe = new THREE.Mesh(getCylGeo(0.035, 0.035, 0.52, 6), copper);
    bridgePipe.rotation.z = Math.PI / 2;
    bridgePipe.rotation.y = -0.32;
    bridgePipe.position.set(0.28, 1.04, -0.41);
    head.add(bridgePipe);

    // Páncélozott acél katapult-kanál
    const cat = buildCatapultSpoon(0.44, 0.28, true);
    head.add(cat.group);
    arm = cat.arm;
  }

  g.userData = {
    typeId: 'koktel',
    level,
    head,
    arm,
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
  const wood = lowMat(0x6b4123);
  const woodLight = lowMat(0x8e5c34);
  const iron = lowMat(0x3a3d45);
  const brass = lowMat(0xdca83b);

  // Saját anyag a fejlesztéskor aranyosodó gyűrűhöz
  const trimRing = new THREE.Mesh(
    getCylGeo(0.84, 0.88, 0.12, 9),
    new THREE.MeshLambertMaterial({ color: 0x3a3d45, flatShading: true })
  );
  trimRing.position.y = 0.12;
  g.add(trimRing);

  const isTurret = ['palinka', 'rum'].includes(typeId);

  if (isTurret) {
    const base = new THREE.Mesh(getCylGeo(0.76, 0.82, 0.62, 9), wood);
    base.position.y = 0.44;
    base.castShadow = true;
    g.add(base);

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
      const copper = lowMat(0xc96528);
      const still = new THREE.Mesh(getCylGeo(0.28, 0.42, 0.62, 8), copper);
      still.position.set(-0.22, 0.32, -0.18);
      still.castShadow = true;
      head.add(still);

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
      const cannon = new THREE.Mesh(getCylGeo(0.18, 0.3, 1.15, 8), iron);
      cannon.rotation.x = Math.PI / 2 - 0.12;
      cannon.position.set(0, 0.42, 0.18);
      cannon.castShadow = true;
      head.add(cannon);

      const muzzle = new THREE.Mesh(getTorusGeo(0.19, 0.05, 5, 9), brass);
      muzzle.position.set(0, 0.49, 0.74);
      head.add(muzzle);

      const wheelGeo = getCylGeo(0.26, 0.26, 0.1, 8);
      for (const sx of [-0.36, 0.36]) {
        const wheel = new THREE.Mesh(wheelGeo, woodLight);
        wheel.rotation.z = Math.PI / 2;
        wheel.position.set(sx, 0.22, 0.05);
        head.add(wheel);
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

    const book = new THREE.Mesh(getBoxGeo(0.55, 0.09, 0.42), lowMat(0xf4e8cb));
    book.position.set(0, 1.19, 0);
    book.rotation.x = 0.22;
    g.add(book);

    const pole = new THREE.Mesh(getCylGeo(0.05, 0.06, 0.85, 6), brass);
    pole.position.set(0.32, 1.48, -0.2);
    g.add(pole);

    const orb = new THREE.Mesh(
      getDodecaGeo(0.22),
      lowMat(0x52c8ff, { emissive: 0x2596e8, emissiveIntensity: 0.75 })
    );
    orb.position.set(0.32, 1.98, -0.2);
    g.add(orb);

    g.userData = { typeId, orb, trimRing };
    return g;
  }

  if (typeId === 'darts') {
    const post = new THREE.Mesh(getBoxGeo(0.2, 1.55, 0.2), wood);
    post.position.set(0, 0.88, -0.18);
    post.castShadow = true;
    g.add(post);

    const boardGroup = new THREE.Group();
    boardGroup.position.set(0, 1.45, 0.0);

    const outer = new THREE.Mesh(getCylGeo(0.62, 0.62, 0.14, 10), lowMat(0x222226));
    outer.rotation.x = Math.PI / 2;
    boardGroup.add(outer);

    const ring1 = new THREE.Mesh(getCylGeo(0.46, 0.46, 0.155, 10), lowMat(0xf0e4c8));
    ring1.rotation.x = Math.PI / 2;
    boardGroup.add(ring1);

    const ring2 = new THREE.Mesh(getCylGeo(0.28, 0.28, 0.17, 10), lowMat(0x2f8f4e));
    ring2.rotation.x = Math.PI / 2;
    boardGroup.add(ring2);

    const bull = new THREE.Mesh(getCylGeo(0.12, 0.12, 0.185, 8), lowMat(0xd93636));
    bull.rotation.x = Math.PI / 2;
    boardGroup.add(bull);

    const dartGeo = getConeGeo(0.05, 0.32, 5);
    const dartMat = lowMat(0xffd046);
    for (const [dx, dy] of [
      [0.14, 0.1],
      [-0.18, -0.06],
    ]) {
      const dart = new THREE.Mesh(dartGeo, dartMat);
      dart.rotation.x = -Math.PI / 2;
      dart.position.set(dx, dy, 0.22);
      boardGroup.add(dart);
    }

    g.add(boardGroup);
    g.userData = { typeId, boardGroup, trimRing };
    return g;
  }

  // Biliárdasztal
  const tableFrame = new THREE.Mesh(getBoxGeo(1.55, 0.28, 1.05), wood);
  tableFrame.position.y = 0.82;
  tableFrame.castShadow = true;
  g.add(tableFrame);

  const felt = new THREE.Mesh(getBoxGeo(1.36, 0.08, 0.86), lowMat(0x1f8a4c));
  felt.position.y = 0.96;
  g.add(felt);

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

// 5 Különböző vendég archetípus (teljesen megosztott geometriákkal és anyagokkal)
export function createGuestMesh(guestType) {
  const root = new THREE.Group();
  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  const skin = lowMat(0xf0c29c);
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
  } else if (guestType === 'boss') {
    torsoColor = 0x7c2020;
    pantsColor = 0x38281c;
  }

  const legGeo = getBoxGeo(0.22, 0.56, 0.24);
  const pantsMat = lowMat(pantsColor);
  const leftLeg = new THREE.Mesh(legGeo, pantsMat);
  leftLeg.position.set(-0.15, 0.28, 0);
  bodyPivot.add(leftLeg);

  const rightLeg = new THREE.Mesh(legGeo, pantsMat);
  rightLeg.position.set(0.15, 0.28, 0);
  bodyPivot.add(rightLeg);

  const torsoMat = lowMat(torsoColor);
  let torso;
  if (guestType === 'holgy') {
    torso = new THREE.Mesh(getConeGeo(0.46, 1.02, 7), torsoMat);
    torso.position.y = 0.78;
  } else if (guestType === 'melos') {
    torso = new THREE.Mesh(getBoxGeo(0.68, 0.74, 0.44), torsoMat);
    torso.position.y = 0.9;
    const apron = new THREE.Mesh(getBoxGeo(0.56, 0.76, 0.08), lowMat(0x52311b));
    apron.position.set(0, 0.78, 0.23);
    bodyPivot.add(apron);
  } else if (guestType === 'boss') {
    torso = new THREE.Mesh(getCylGeo(0.48, 0.56, 0.92, 8), torsoMat);
    torso.position.y = 0.96;
    const shoulder = new THREE.Mesh(getBoxGeo(1.12, 0.24, 0.52), lowMat(0xdcc7a1));
    shoulder.position.y = 1.32;
    bodyPivot.add(shoulder);
    const aura = new THREE.Mesh(
      new THREE.RingGeometry(0.65, 0.85, 14),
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

  const armGeo = getBoxGeo(0.18, 0.56, 0.18);
  const leftArm = new THREE.Mesh(armGeo, torsoMat);
  leftArm.position.set(-0.42, 0.96, 0);
  bodyPivot.add(leftArm);

  const rightArm = new THREE.Mesh(armGeo, torsoMat);
  rightArm.position.set(0.42, 0.96, 0);
  bodyPivot.add(rightArm);

  const head = new THREE.Group();
  head.position.set(0, 1.5, 0);
  const skull = new THREE.Mesh(getDodecaGeo(0.27), skin);
  head.add(skull);

  const eyeGeo = getBoxGeo(0.05, 0.05, 0.05);
  const eyeMat = lowMat(0x1b1a1e);
  for (const ex of [-0.09, 0.09]) {
    const eye = new THREE.Mesh(eyeGeo, eyeMat);
    eye.position.set(ex, 0.04, 0.24);
    head.add(eye);
  }

  if (guestType === 'melos') {
    hatMesh = new THREE.Mesh(getCylGeo(0.28, 0.3, 0.14, 7), lowMat(0x4a3b2c));
    hatMesh.position.y = 0.22;
    const stache = new THREE.Mesh(getBoxGeo(0.26, 0.07, 0.08), lowMat(0x4a2c17));
    stache.position.set(0, -0.06, 0.26);
    head.add(stache);
  } else if (guestType === 'holgy') {
    const brim = new THREE.Mesh(getCylGeo(0.45, 0.45, 0.06, 8), lowMat(0xd9387a));
    brim.position.y = 0.22;
    const feather = new THREE.Mesh(getConeGeo(0.07, 0.36, 5), lowMat(0xffe066));
    feather.position.set(0.22, 0.38, -0.05);
    feather.rotation.z = -0.45;
    brim.add(feather);
    hatMesh = brim;
  } else if (guestType === 'uriember') {
    const topHat = new THREE.Group();
    const brim = new THREE.Mesh(getCylGeo(0.36, 0.36, 0.05, 8), lowMat(0x1a1c22));
    brim.position.y = 0.22;
    const cyl = new THREE.Mesh(getCylGeo(0.23, 0.25, 0.44, 8), lowMat(0x1a1c22));
    cyl.position.y = 0.45;
    const ribbon = new THREE.Mesh(getCylGeo(0.255, 0.255, 0.08, 8), lowMat(0xc93838));
    ribbon.position.y = 0.29;
    topHat.add(brim, cyl, ribbon);
    hatMesh = topHat;

    const cane = new THREE.Mesh(getCylGeo(0.03, 0.03, 0.92, 5), lowMat(0x523118));
    cane.position.set(0, -0.35, 0.22);
    rightArm.add(cane);
  } else if (guestType === 'adobehajto') {
    const hat = new THREE.Mesh(getBoxGeo(0.68, 0.18, 0.36), lowMat(0x1a1822));
    hat.position.y = 0.26;
    const band = new THREE.Mesh(getBoxGeo(0.7, 0.06, 0.38), lowMat(0xd9a83e));
    band.position.y = 0.2;
    hat.add(band);
    hatMesh = hat;

    const ledger = new THREE.Mesh(getBoxGeo(0.36, 0.42, 0.1), lowMat(0x9e1b24));
    ledger.position.set(0, -0.1, 0.24);
    const goldSeal = new THREE.Mesh(getBoxGeo(0.14, 0.14, 0.12), lowMat(0xffd046));
    ledger.add(goldSeal);
    rightArm.add(ledger);
  } else if (guestType === 'boss') {
    const crown = new THREE.Mesh(getCylGeo(0.3, 0.24, 0.26, 6), lowMat(0xffc933));
    crown.position.y = 0.28;
    hatMesh = crown;

    const tankard = createDrinkPropMesh('sor');
    tankard.scale.setScalar(1.3);
    tankard.position.set(0, -0.25, 0.25);
    rightArm.add(tankard);
  }

  if (hatMesh) head.add(hatMesh);
  bodyPivot.add(head);

  root.userData = { bodyPivot, leftLeg, rightLeg, leftArm, rightArm, head };
  return root;
}

// Óriáshordó
export function createGiantBarrelMesh() {
  const g = new THREE.Group();
  const roller = new THREE.Group();
  roller.position.y = 0.92;
  g.add(roller);

  const wood = lowMat(0x7c4820);
  const iron = lowMat(0x2f3138);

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

// Nulla-allokációs, InstancedMesh alapú részecske- és effekt-rendszer (zéró GC akadás!)
import * as THREE from 'three';

const MAX_PARTICLES = 240;
const MAX_RINGS = 18;

export class ParticleSystem {
  constructor(scene) {
    this.scene = scene;

    // 1 db InstancedMesh az összes részecskéhez = összesen 1 draw call!
    const geo = new THREE.OctahedronGeometry(0.14, 0);
    const mat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    this.instMesh = new THREE.InstancedMesh(geo, mat, MAX_PARTICLES);
    this.instMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.instMesh.frustumCulled = false;
    this.scene.add(this.instMesh);

    this.dummy = new THREE.Object3D();
    this.colorScratch = new THREE.Color();
    this.densityMult = 1.0;

    // Pool tömb
    this.pool = new Array(MAX_PARTICLES);
    this.activeCount = 0;
    for (let i = 0; i < MAX_PARTICLES; i++) {
      this.pool[i] = {
        active: false,
        x: 0,
        y: -100,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        rx: 0,
        ry: 0,
        vrx: 0,
        vry: 0,
        life: 0,
        maxLife: 1,
        gravity: -6.5,
        baseScale: 1,
        colorHex: 0xffffff,
      };
      this.dummy.position.set(0, -100, 0);
      this.dummy.scale.setScalar(0.0001);
      this.dummy.updateMatrix();
      this.instMesh.setMatrixAt(i, this.dummy.matrix);
      this.instMesh.setColorAt(i, this.colorScratch.setHex(0xffffff));
    }
    this.instMesh.instanceMatrix.needsUpdate = true;
    if (this.instMesh.instanceColor) this.instMesh.instanceColor.needsUpdate = true;
    this.nextCursor = 0;

    // Előre létrehozott gyűrű pool (AoE, szkennelés, kolomp)
    const ringGeo = new THREE.RingGeometry(0.45, 0.62, 20);
    ringGeo.rotateX(-Math.PI / 2);
    this.ringPool = [];
    for (let i = 0; i < MAX_RINGS; i++) {
      const rMat = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(ringGeo, rMat);
      mesh.visible = false;
      this.scene.add(mesh);
      this.ringPool.push({
        mesh,
        active: false,
        life: 0,
        maxLife: 0.45,
        maxRadius: 2.5,
      });
    }
    this.nextRingCursor = 0;
  }

  setDensity(mode = 'normal') {
    this.densityMult = mode === 'low' ? 0.35 : mode === 'high' ? 1.45 : 1.0;
  }

  spawnOne(x, y, z, vx, vy, vz, colorHex, scale, life, gravity) {
    if (this.densityMult < 1 && Math.random() > this.densityMult) return;
    const idx = this.nextCursor;
    this.nextCursor = (this.nextCursor + 1) % MAX_PARTICLES;
    const p = this.pool[idx];
    p.active = true;
    p.x = x;
    p.y = y;
    p.z = z;
    p.vx = vx;
    p.vy = vy;
    p.vz = vz;
    p.rx = Math.random() * 6.28;
    p.ry = Math.random() * 6.28;
    p.vrx = (Math.random() - 0.5) * 8;
    p.vry = (Math.random() - 0.5) * 8;
    p.life = life;
    p.maxLife = life;
    p.gravity = gravity;
    p.baseScale = scale;
    p.colorHex = colorHex;
    this.instMesh.setColorAt(idx, this.colorScratch.setHex(colorHex));
    if (this.instMesh.instanceColor) this.instMesh.instanceColor.needsUpdate = true;
  }

  burstCelebration(pos) {
    for (let i = 0; i < 10; i++) {
      const isStar = i % 2 === 0;
      const angle = (i / 10) * Math.PI * 2 + Math.random() * 0.3;
      const speed = 1.6 + Math.random() * 2.0;
      this.spawnOne(
        pos.x,
        pos.y + 1.3,
        pos.z,
        Math.cos(angle) * speed,
        3.2 + Math.random() * 2.2,
        Math.sin(angle) * speed,
        isStar ? 0xffd740 : 0xfff6dc,
        isStar ? 1.15 : 0.95,
        0.8 + Math.random() * 0.3,
        -5.5
      );
    }
  }

  // Látványos pajzstörés-effekt (Tűréshatár lenullázódásakor: jégkék és ezüst szilánkok + lökéshullám)
  burstShieldShatter(pos) {
    this.spawnRing(pos, 0x7dd3fc, 2.35, 0.42);
    const colors = [0x38bdf8, 0x93c5fd, 0xe0f2fe, 0xffffff];
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2 + (Math.random() - 0.5) * 0.35;
      const spd = 2.4 + Math.random() * 2.8;
      this.spawnOne(
        pos.x + Math.cos(a) * 0.25,
        pos.y + 1.15 + (Math.random() - 0.5) * 0.35,
        pos.z + Math.sin(a) * 0.25,
        Math.cos(a) * spd,
        2.6 + Math.random() * 2.4,
        Math.sin(a) * spd,
        colors[i % colors.length],
        1.05 + Math.random() * 0.55,
        0.55 + Math.random() * 0.3,
        -9.5
      );
    }
  }

  // Sörhabos torkolattűz a Sörágyú csövéből (arany sörfröccs + fehér habfelhő; 3. szinten 3 csőből + gőz!)
  burstFoamMuzzle(x, y, z, angleY, levelOrTwin = 1) {
    const level = typeof levelOrTwin === 'boolean' ? (levelOrTwin ? 3 : 1) : levelOrTwin;
    const sinA = Math.sin(angleY);
    const cosA = Math.cos(angleY);
    const muzzles =
      level >= 3
        ? [
            { side: -0.18, dy: 0.11, fwd: 0.72, count: 4 },
            { side: 0.18, dy: 0.11, fwd: 0.72, count: 4 },
            { side: 0, dy: -0.14, fwd: 0.72, count: 4 },
          ]
        : [{ side: 0, dy: 0, fwd: level === 2 ? 0.56 : 0.44, count: level === 2 ? 9 : 6 }];

    for (const m of muzzles) {
      const mx = x + sinA * m.fwd + cosA * m.side;
      const mz = z + cosA * m.fwd - sinA * m.side;
      for (let i = 0; i < m.count; i++) {
        const spread = (Math.random() - 0.5) * 0.65;
        const spd = 2.2 + Math.random() * 2.5;
        const isAmber = i < 2;
        this.spawnOne(
          mx,
          y + m.dy + (Math.random() - 0.5) * 0.1,
          mz,
          Math.sin(angleY + spread) * spd,
          1.05 + Math.random() * 1.15,
          Math.cos(angleY + spread) * spd,
          isAmber ? 0xffcf4d : 0xfff8e6,
          isAmber ? 1.12 : 0.92 + Math.random() * 0.35,
          0.26 + Math.random() * 0.15,
          -2.8
        );
      }
    }

    // 3. szint: apró gőzpamacs a hátsó szelepből lövéskor
    if (level >= 3) {
      const sx = x - sinA * 0.25;
      const sz = z - cosA * 0.25;
      for (let i = 0; i < 2; i++) {
        this.spawnOne(
          sx + (Math.random() - 0.5) * 0.12,
          y + 0.42,
          sz + (Math.random() - 0.5) * 0.12,
          (Math.random() - 0.5) * 0.45,
          1.4 + Math.random() * 0.8,
          (Math.random() - 0.5) * 0.45,
          0xf8fafc,
          0.85 + Math.random() * 0.25,
          0.38 + Math.random() * 0.15,
          0.5
        );
      }
    }
  }

  burstDrinkSplash(pos, colorHex, count = 6) {
    const n = Math.min(count, 8);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = 1.0 + Math.random() * 2.1;
      this.spawnOne(
        pos.x,
        pos.y + 1.0,
        pos.z,
        Math.cos(a) * s,
        1.7 + Math.random() * 1.6,
        Math.sin(a) * s,
        i % 3 === 0 ? 0xfff6e0 : colorHex,
        0.75 + Math.random() * 0.4,
        0.42 + Math.random() * 0.2,
        -8.5
      );
    }
  }

  spawnFireEmber(pos, spread = 0.45, upward = 2.0) {
    const colors = [0xff5722, 0xff9800, 0xffd54f];
    this.spawnOne(
      pos.x + (Math.random() - 0.5) * spread,
      pos.y + Math.random() * 0.25,
      pos.z + (Math.random() - 0.5) * spread,
      (Math.random() - 0.5) * 0.55,
      upward + Math.random() * 1.1,
      (Math.random() - 0.5) * 0.55,
      colors[(Math.random() * 3) | 0],
      0.55 + Math.random() * 0.5,
      0.5 + Math.random() * 0.35,
      0.4
    );
  }

  spawnDust(pos) {
    for (let i = 0; i < 2; i++) {
      this.spawnOne(
        pos.x + (Math.random() - 0.5) * 0.8,
        0.2,
        pos.z + (Math.random() - 0.5) * 0.8,
        (Math.random() - 0.5) * 1.3,
        0.9 + Math.random() * 0.9,
        (Math.random() - 0.5) * 1.3,
        0xc2a47c,
        0.95 + Math.random() * 0.4,
        0.4 + Math.random() * 0.2,
        -1.2
      );
    }
  }

  spawnRing(pos, colorHex, maxRadius = 2.5, life = 0.45) {
    const r = this.ringPool[this.nextRingCursor];
    this.nextRingCursor = (this.nextRingCursor + 1) % MAX_RINGS;
    r.active = true;
    r.life = life;
    r.maxLife = life;
    r.maxRadius = maxRadius;
    r.mesh.position.set(pos.x, 0.14, pos.z);
    r.mesh.scale.setScalar(0.25);
    r.mesh.material.color.setHex(colorHex);
    r.mesh.material.opacity = 0.85;
    r.mesh.visible = true;
  }

  update(dt) {
    let anyDirty = false;
    const dummy = this.dummy;

    for (let i = 0; i < MAX_PARTICLES; i++) {
      const p = this.pool[i];
      if (!p.active) continue;
      anyDirty = true;
      p.life -= dt;
      if (p.life <= 0) {
        p.active = false;
        dummy.position.set(0, -100, 0);
        dummy.scale.setScalar(0.0001);
        dummy.updateMatrix();
        this.instMesh.setMatrixAt(i, dummy.matrix);
        continue;
      }
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      if (p.y < 0.08) {
        p.y = 0.08;
        p.vy *= -0.25;
      }
      p.rx += p.vrx * dt;
      p.ry += p.vry * dt;

      const ratio = p.life / p.maxLife;
      const sc = p.baseScale * (0.25 + 0.75 * ratio);
      dummy.position.set(p.x, p.y, p.z);
      dummy.rotation.set(p.rx, p.ry, 0);
      dummy.scale.setScalar(sc);
      dummy.updateMatrix();
      this.instMesh.setMatrixAt(i, dummy.matrix);
    }

    if (anyDirty) {
      this.instMesh.instanceMatrix.needsUpdate = true;
    }

    for (let i = 0; i < MAX_RINGS; i++) {
      const r = this.ringPool[i];
      if (!r.active) continue;
      r.life -= dt;
      if (r.life <= 0) {
        r.active = false;
        r.mesh.visible = false;
        continue;
      }
      const prog = 1 - r.life / r.maxLife;
      r.mesh.scale.setScalar(0.25 + prog * (r.maxRadius / 0.55));
      r.mesh.material.opacity = (1 - prog) * 0.8;
    }
  }
}

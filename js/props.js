(() => {
  function buildLathe(profile, segs) {
    const pos = [];
    const norm = [];
    const idx = [];
    const rows = profile.length;

    for (let i = 0; i < rows; i++) {
      const [r, z] = profile[i];
      const prev = profile[Math.max(0, i - 1)];
      const next = profile[Math.min(rows - 1, i + 1)];
      const dr = next[0] - prev[0];
      const dz = next[1] - prev[1];
      const len = Math.hypot(dr, dz) || 1;
      const nr = dz / len;
      const nz = -dr / len;

      for (let j = 0; j <= segs; j++) {
        const a = (j / segs) * Math.PI * 2;
        const c = Math.cos(a);
        const s = Math.sin(a);
        pos.push(r * c, r * s, z);
        norm.push(nr * c, nr * s, nz);
      }
    }

    for (let i = 0; i < rows - 1; i++) {
      for (let j = 0; j < segs; j++) {
        const a = i * (segs + 1) + j;
        const b = a + 1;
        const c = a + segs + 1;
        const d = c + 1;
        idx.push(a, c, b, b, c, d);
      }
    }

    return {
      pos: new Float32Array(pos),
      norm: new Float32Array(norm),
      idx: new Uint16Array(idx)
    };
  }

  function buildBox(w, h, d, ox = 0, oy = 0, oz = 0) {
    const hw = w * 0.5, hh = h * 0.5, hd = d * 0.5;
    const faces = [
      { n: [0, 0, 1], v: [[-hw, -hh, hd], [hw, -hh, hd], [hw, hh, hd], [-hw, hh, hd]] },
      { n: [0, 0, -1], v: [[hw, -hh, -hd], [-hw, -hh, -hd], [-hw, hh, -hd], [hw, hh, -hd]] },
      { n: [0, 1, 0], v: [[-hw, hh, hd], [hw, hh, hd], [hw, hh, -hd], [-hw, hh, -hd]] },
      { n: [0, -1, 0], v: [[-hw, -hh, -hd], [hw, -hh, -hd], [hw, -hh, hd], [-hw, -hh, hd]] },
      { n: [1, 0, 0], v: [[hw, -hh, hd], [hw, -hh, -hd], [hw, hh, -hd], [hw, hh, hd]] },
      { n: [-1, 0, 0], v: [[-hw, -hh, -hd], [-hw, -hh, hd], [-hw, hh, hd], [-hw, hh, -hd]] }
    ];
    const pos = [];
    const norm = [];
    const idx = [];
    faces.forEach((f, fi) => {
      f.v.forEach((p) => {
        pos.push(p[0] + ox, p[1] + oy, p[2] + oz);
        norm.push(f.n[0], f.n[1], f.n[2]);
      });
      const o = fi * 4;
      idx.push(o, o + 1, o + 2, o, o + 2, o + 3);
    });
    return {
      pos: new Float32Array(pos),
      norm: new Float32Array(norm),
      idx: new Uint16Array(idx)
    };
  }

  function buildHandle(majorR, tubeR, ox, oz) {
    const pos = [];
    const norm = [];
    const idx = [];
    const uSegs = 14;
    const vSegs = 10;

    for (let i = 0; i <= uSegs; i++) {
      const u = -Math.PI * 0.5 + (i / uSegs) * Math.PI;
      const cu = Math.cos(u);
      const su = Math.sin(u);
      const cx = ox + cu * majorR;
      const cz = oz + su * majorR;

      for (let j = 0; j <= vSegs; j++) {
        const v = (j / vSegs) * Math.PI * 2;
        const cv = Math.cos(v);
        const sv = Math.sin(v);
        const nx = cu * cv;
        const ny = sv;
        const nz = su * cv;
        pos.push(cx + nx * tubeR, ny * tubeR, cz + nz * tubeR);
        norm.push(nx, ny, nz);
      }
    }

    for (let i = 0; i < uSegs; i++) {
      for (let j = 0; j < vSegs; j++) {
        const a = i * (vSegs + 1) + j;
        const b = a + 1;
        const c = a + vSegs + 1;
        const d = c + 1;
        idx.push(a, c, b, b, c, d);
      }
    }
    return { pos: new Float32Array(pos), norm: new Float32Array(norm), idx: new Uint16Array(idx) };
  }

  function buildBrim() {
    const pos = [];
    const norm = [];
    const idx = [];
    const segs = 18;
    const rings = 5;
    for (let r = 0; r <= rings; r++) {
      const t = r / rings;
      const rad = 46 + t * 40;
      const z = 4 - t * t * 6;
      for (let i = 0; i <= segs; i++) {
        const a = -Math.PI * 0.36 + (i / segs) * Math.PI * 0.72;
        const x = Math.sin(a) * rad;
        const y = Math.cos(a) * rad * 1.05;
        pos.push(x, y, z);
        norm.push(Math.sin(a) * 0.12, Math.cos(a) * 0.12, 0.98);
      }
    }
    for (let r = 0; r < rings; r++) {
      for (let i = 0; i < segs; i++) {
        const a = r * (segs + 1) + i;
        const b = a + 1;
        const c = a + segs + 1;
        const d = c + 1;
        idx.push(a, b, c, b, d, c);
      }
    }
    return { pos: new Float32Array(pos), norm: new Float32Array(norm), idx: new Uint16Array(idx) };
  }

  function paintSoftDisc(rgbaCenter, rgbaMid) {
    const c = document.createElement("canvas");
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext("2d");
    const g = ctx.createRadialGradient(64, 64, 6, 64, 64, 60);
    g.addColorStop(0, rgbaCenter);
    g.addColorStop(0.55, rgbaMid);
    g.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    return c;
  }

  function create(scene) {
    const toMesh = (g) => scene.createMesh(g.pos, g.norm, g.idx);

    const meshes = {
      // Coffee cup + saucer + handle + crema
      saucer: toMesh(buildLathe([[0, 0], [42, 0], [64, 6], [66, 9], [42, 4], [0, 4]], 28)),
      cup: toMesh(buildLathe([[0, 6], [30, 6], [38, 38], [41, 66], [37, 68], [33, 14], [0, 14]], 28)),
      handle: toMesh(buildHandle(18, 5, 36, 40)),
      liquid: toMesh(buildLathe([[0, 0], [34, 0], [34, 3], [0, 3]], 24)),
      crema: toMesh(buildLathe([[22, 0], [34, 0], [34, 4], [22, 4]], 24)),

      // Vintage Rangefinder Camera (multi-part)
      camBody: toMesh(buildBox(128, 72, 42, 0, 0, 0)),
      camTopPlate: toMesh(buildBox(126, 70, 12, 0, 0, 26)),
      camBotPlate: toMesh(buildBox(126, 70, 8, 0, 0, -24)),
      camGrip: toMesh(buildBox(24, 68, 44, -50, 4, 0)),
      camShutter: toMesh(buildLathe([[0, 0], [8, 0], [8, 8], [0, 8]], 16)),
      camDial: toMesh(buildLathe([[0, 0], [12, 0], [12, 7], [0, 7]], 18)),
      camFinder: toMesh(buildBox(22, 16, 12, -32, 32, 24)),
      camFlash: toMesh(buildBox(24, 14, 10, 34, 32, 24)),
      lensOuter: toMesh(buildLathe([[0, 0], [28, 0], [28, 12], [25, 14], [25, 28], [21, 30], [0, 30]], 28)),
      lensRing: toMesh(buildLathe([[26, 4], [29, 4], [29, 11], [26, 11]], 28)),
      lensGlass: toMesh(buildLathe([[0, 27], [17, 29], [19, 27], [0, 27]], 24)),

      // Retro Field Radio (multi-part)
      radioBody: toMesh(buildBox(142, 86, 42, 0, 0, 0)),
      radioBezel: toMesh(buildBox(132, 76, 6, 0, 0, 22)),
      radioGrille: toMesh(buildBox(72, 58, 6, -24, 0, 24)),
      radioDialFace: toMesh(buildBox(44, 24, 6, 36, -16, 24)),
      radioKnob: toMesh(buildLathe([[0, 0], [10, 0], [10, 12], [8, 14], [0, 14]], 18)),
      radioAntenna: toMesh(buildLathe([[0, 0], [2.4, 0], [1.6, 92], [3.5, 94], [0, 96]], 12)),

      // Sculpted Baseball Cap + Curved Brim + Top Button
      capCrown: toMesh(buildLathe([[0, 46], [18, 45], [36, 38], [48, 22], [52, 2], [0, 2]], 28)),
      capButton: toMesh(buildLathe([[0, 46], [6, 46], [5, 50], [0, 50]], 14)),
      capBrim: toMesh(buildBrim())
    };

    const steamTex = scene.createTexture(paintSoftDisc("rgba(255, 250, 240, 0.5)", "rgba(255, 250, 240, 0.14)"));
    const shadowTex = scene.createTexture(paintSoftDisc("rgba(35, 6, 10, 0.42)", "rgba(35, 6, 10, 0.16)"));
    const steam = Array.from({ length: 5 }, (_, i) => ({
      t: i / 5,
      ox: (Math.random() - 0.5) * 16
    }));

    const items = [
      { id: "coffee", x: 390, y: -180, z: 6, r: 66, rotZ: 0.35, level: 1, targetLevel: 1 },
      { id: "camera", x: -410, y: 310, z: 24, r: 78, rotZ: -0.24, flash: 0, recoil: 0 },
      { id: "radio", x: 430, y: 920, z: 24, r: 82, rotZ: 0.16, pulse: 0, bobPhase: 0 },
      { id: "cap", x: -390, y: 1520, z: 12, baseZ: 12, r: 72, rotZ: -0.32, flipped: false, rotX: 0, flipT: 1 }
    ];

    function hit(wx, wy) {
      for (const p of items) {
        if (Math.hypot(wx - p.x, wy - p.y) <= p.r) return p;
      }
      return null;
    }

    function click(prop) {
      if (prop.id === "coffee") {
        prop.targetLevel = prop.targetLevel <= 0.2 ? 1 : prop.targetLevel - 0.28;
        if (window.Garden) window.Garden.play("slurp", 0.08);
      } else if (prop.id === "camera") {
        prop.flash = 1;
        prop.recoil = 1;
        if (window.Garden) window.Garden.play("shutter", 0);
      } else if (prop.id === "radio") {
        prop.pulse = 1;
        if (window.Garden) window.Garden.toggle();
      } else if (prop.id === "cap") {
        prop.flipped = !prop.flipped;
        prop.flipT = 0;
      }
    }

    function update(dt, gust = 0) {
      for (const s of steam) {
        s.t = (s.t + dt * 0.34) % 1;
      }
      for (const p of items) {
        if (p.id === "coffee") {
          p.level += (p.targetLevel - p.level) * Math.min(1, dt * 6);
        } else if (p.id === "camera") {
          p.flash = Math.max(0, p.flash - dt * 3.2);
          p.recoil = Math.max(0, p.recoil - dt * 6.5);
        } else if (p.id === "radio") {
          p.pulse = Math.max(0, p.pulse - dt * 3);
          if (window.Garden && window.Garden.isPlaying()) {
            p.bobPhase += dt * 7.5;
          }
        } else if (p.id === "cap") {
          p.flipT = Math.min(1, p.flipT + dt * 2.4);
          const ease = 1 - Math.pow(1 - p.flipT, 3);
          const target = p.flipped ? Math.PI : 0;
          const start = p.flipped ? 0 : Math.PI;
          p.rotX = start + (target - start) * ease;
          p.z = p.baseZ + Math.sin(p.flipT * Math.PI) * 58;
        }
      }
      items._gust = gust;
    }

    function drawContactShadow(x, y, w, h, alpha = 0.85) {
      scene.drawCard({
        tex: shadowTex,
        x: x + 12,
        y: y + 16,
        z: 1,
        w,
        h,
        alpha,
        shadow: false
      });
    }

    function draw() {
      const gust = items._gust || 0;
      for (const p of items) {
        if (p.id === "coffee") {
          drawContactShadow(p.x, p.y, 152, 152, 0.85);
          scene.drawMesh(meshes.saucer, { x: p.x, y: p.y, z: p.z, rotZ: p.rotZ, color: [0.95, 0.93, 0.88], gloss: 0.85 });
          scene.drawMesh(meshes.cup, { x: p.x, y: p.y, z: p.z, rotZ: p.rotZ, color: [0.96, 0.94, 0.89], gloss: 0.82 });
          scene.drawMesh(meshes.handle, { x: p.x, y: p.y, z: p.z, rotZ: p.rotZ, color: [0.95, 0.92, 0.87], gloss: 0.8 });
          scene.drawMesh(meshes.liquid, {
            x: p.x,
            y: p.y,
            z: p.z + 18 + p.level * 44,
            color: [0.22, 0.11, 0.06],
            gloss: 0.92
          });
          scene.drawMesh(meshes.crema, {
            x: p.x,
            y: p.y,
            z: p.z + 18.5 + p.level * 44,
            color: [0.68, 0.48, 0.3],
            gloss: 0.5
          });
          if (p.level > 0.25) {
            for (const s of steam) {
              const fade = Math.sin(s.t * Math.PI) * 0.42 * p.level;
              scene.drawCard({
                tex: steamTex,
                x: p.x + s.ox + Math.sin(s.t * 5 + s.ox) * 10 + gust * 18 * s.t,
                y: p.y - s.t * 36,
                z: p.z + 74 + s.t * 65,
                w: 32 + s.t * 42,
                h: 32 + s.t * 42,
                alpha: fade,
                shadow: false
              });
            }
          }
        } else if (p.id === "camera") {
          drawContactShadow(p.x, p.y, 175, 125, 0.9);
          const rz = p.rotZ;
          const z = p.z - p.recoil * 4;
          // Leatherette body + brushed silver top/bottom plates
          scene.drawMesh(meshes.camBody, { x: p.x, y: p.y, z, rotZ: rz, color: [0.13, 0.13, 0.14], gloss: 0.18 });
          scene.drawMesh(meshes.camGrip, { x: p.x, y: p.y, z, rotZ: rz, color: [0.1, 0.1, 0.11], gloss: 0.15 });
          scene.drawMesh(meshes.camTopPlate, { x: p.x, y: p.y, z, rotZ: rz, color: [0.84, 0.85, 0.87], gloss: 0.92 });
          scene.drawMesh(meshes.camBotPlate, { x: p.x, y: p.y, z, rotZ: rz, color: [0.8, 0.81, 0.83], gloss: 0.88 });
          scene.drawMesh(meshes.camFinder, { x: p.x, y: p.y, z, rotZ: rz, color: [0.08, 0.12, 0.18], gloss: 0.95 });
          scene.drawMesh(meshes.camFlash, {
            x: p.x,
            y: p.y,
            z,
            rotZ: rz,
            color: p.flash > 0.1 ? [1.0, 0.98, 0.88] : [0.92, 0.9, 0.84],
            gloss: 0.9
          });
          // Shutter button & dial
          const c = Math.cos(rz), s = Math.sin(rz);
          scene.drawMesh(meshes.camShutter, {
            x: p.x - 42 * c - 8 * s,
            y: p.y - 42 * s + 8 * c,
            z: z + 31 - p.recoil * 3,
            rotZ: rz,
            color: [0.82, 0.22, 0.22],
            gloss: 0.9
          });
          scene.drawMesh(meshes.camDial, {
            x: p.x + 28 * c + 4 * s,
            y: p.y + 28 * s - 4 * c,
            z: z + 31,
            rotZ: rz,
            color: [0.78, 0.79, 0.81],
            gloss: 0.92
          });
          // Multi-ring lens + coated blue glass
          scene.drawMesh(meshes.lensOuter, { x: p.x, y: p.y, z: z + 20 - p.recoil * 5, rotZ: rz, color: [0.12, 0.12, 0.14], gloss: 0.45 });
          scene.drawMesh(meshes.lensRing, { x: p.x, y: p.y, z: z + 20 - p.recoil * 5, rotZ: rz, color: [0.84, 0.85, 0.87], gloss: 0.94 });
          scene.drawMesh(meshes.lensGlass, { x: p.x, y: p.y, z: z + 22 - p.recoil * 5, rotZ: rz, color: [0.14, 0.24, 0.44], gloss: 0.98 });

          if (p.flash > 0.05) {
            scene.drawCard({
              tex: steamTex,
              x: p.x + 30,
              y: p.y - 12,
              z: z + 56,
              w: 170 * p.flash,
              h: 170 * p.flash,
              alpha: p.flash * 0.9,
              shadow: false
            });
          }
        } else if (p.id === "radio") {
          const playing = window.Garden && window.Garden.isPlaying();
          const bob = playing ? Math.sin(p.bobPhase) * 0.022 : 0;
          const sc = 1 + p.pulse * 0.05 + bob;
          const rz = p.rotZ + (playing ? Math.sin(p.bobPhase * 0.5) * 0.025 : 0);
          const z = p.z + (playing ? Math.abs(Math.sin(p.bobPhase)) * 3 : 0);
          drawContactShadow(p.x, p.y, 185, 130, 0.9);
          scene.drawMesh(meshes.radioBody, { x: p.x, y: p.y, z, scale: sc, rotZ: rz, color: [0.22, 0.34, 0.29], gloss: 0.38 });
          scene.drawMesh(meshes.radioBezel, { x: p.x, y: p.y, z, scale: sc, rotZ: rz, color: [0.85, 0.83, 0.78], gloss: 0.72 });
          scene.drawMesh(meshes.radioGrille, { x: p.x, y: p.y, z, scale: sc, rotZ: rz, color: [0.16, 0.18, 0.17], gloss: 0.22 });
          scene.drawMesh(meshes.radioDialFace, {
            x: p.x,
            y: p.y,
            z,
            scale: sc,
            rotZ: rz,
            color: playing ? [0.96, 0.76, 0.34] : [0.26, 0.25, 0.23],
            gloss: 0.85
          });
          const c = Math.cos(rz), s = Math.sin(rz);
          scene.drawMesh(meshes.radioKnob, {
            x: p.x + 36 * c - 18 * s,
            y: p.y + 36 * s + 18 * c,
            z: z + 22,
            scale: sc,
            rotZ: rz,
            color: [0.78, 0.79, 0.81],
            gloss: 0.92
          });
          scene.drawMesh(meshes.radioAntenna, {
            x: p.x - 56 * c + 34 * s,
            y: p.y - 56 * s - 34 * c,
            z: z + 18,
            rotZ: rz - 0.3,
            rotX: 0.45,
            color: [0.85, 0.86, 0.88],
            gloss: 0.95
          });
        } else if (p.id === "cap") {
          drawContactShadow(p.x, p.y, 155, 165, Math.max(0.25, 0.82 - (p.z - p.baseZ) * 0.008));
          scene.drawMesh(meshes.capCrown, { x: p.x, y: p.y, z: p.z, rotZ: p.rotZ, rotX: p.rotX, color: [0.16, 0.31, 0.52], gloss: 0.2 });
          scene.drawMesh(meshes.capButton, { x: p.x, y: p.y, z: p.z, rotZ: p.rotZ, rotX: p.rotX, color: [0.88, 0.85, 0.78], gloss: 0.35 });
          scene.drawMesh(meshes.capBrim, { x: p.x, y: p.y, z: p.z, rotZ: p.rotZ, rotX: p.rotX, color: [0.13, 0.25, 0.43], gloss: 0.22 });
        }
      }
    }

    return { items, hit, click, update, draw };
  }

  window.Props = { create };
})();

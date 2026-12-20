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

  function buildBox(w, h, d) {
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
        pos.push(p[0], p[1], p[2]);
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

  function create(scene) {
    const cupGeo = buildLathe([[0, 0], [34, 0], [42, 68], [38, 70], [31, 10], [0, 10]], 24);
    const liquidGeo = buildLathe([[0, 0], [35, 0], [35, 3], [0, 3]], 20);
    const camGeo = buildBox(118, 74, 48);
    const lensGeo = buildLathe([[0, 0], [22, 0], [22, 24], [18, 26], [0, 26]], 20);
    const radioGeo = buildBox(136, 86, 44);
    const capGeo = buildLathe([[0, 42], [28, 38], [48, 22], [54, 0], [0, 0]], 22);

    const meshes = {
      cup: scene.createMesh(cupGeo.pos, cupGeo.norm, cupGeo.idx),
      liquid: scene.createMesh(liquidGeo.pos, liquidGeo.norm, liquidGeo.idx),
      cam: scene.createMesh(camGeo.pos, camGeo.norm, camGeo.idx),
      lens: scene.createMesh(lensGeo.pos, lensGeo.norm, lensGeo.idx),
      radio: scene.createMesh(radioGeo.pos, radioGeo.norm, radioGeo.idx),
      cap: scene.createMesh(capGeo.pos, capGeo.norm, capGeo.idx)
    };

    const items = [
      { id: "coffee", x: 390, y: -180, z: 16, r: 58, rotZ: 0.25, level: 1, targetLevel: 1 },
      { id: "camera", x: -410, y: 310, z: 22, r: 72, rotZ: -0.22, flash: 0 },
      { id: "radio", x: 430, y: 920, z: 22, r: 76, rotZ: 0.16, pulse: 0 },
      { id: "cap", x: -390, y: 1520, z: 18, r: 66, rotZ: -0.3, flipped: false, rotX: 0 }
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
        if (window.Garden) window.Garden.play("shutter", 0);
      } else if (prop.id === "radio") {
        prop.pulse = 1;
        if (window.Garden) window.Garden.toggle();
      } else if (prop.id === "cap") {
        prop.flipped = !prop.flipped;
      }
    }

    function update(dt) {
      for (const p of items) {
        if (p.id === "coffee") {
          p.level += (p.targetLevel - p.level) * Math.min(1, dt * 6);
        } else if (p.id === "camera") {
          p.flash = Math.max(0, p.flash - dt * 3.5);
        } else if (p.id === "radio") {
          p.pulse = Math.max(0, p.pulse - dt * 3);
        } else if (p.id === "cap") {
          const target = p.flipped ? Math.PI : 0;
          p.rotX += (target - p.rotX) * Math.min(1, dt * 7);
        }
      }
    }

    function draw() {
      for (const p of items) {
        if (p.id === "coffee") {
          scene.drawMesh(meshes.cup, { x: p.x, y: p.y, z: p.z, rotZ: p.rotZ, color: [0.95, 0.92, 0.86], gloss: 0.75 });
          scene.drawMesh(meshes.liquid, {
            x: p.x,
            y: p.y,
            z: p.z + 18 + p.level * 42,
            scale: 0.92,
            color: [0.24, 0.13, 0.07],
            gloss: 0.9
          });
        } else if (p.id === "camera") {
          const c = p.flash > 0.1 ? [1.0, 0.96, 0.85] : [0.18, 0.18, 0.2];
          scene.drawMesh(meshes.cam, { x: p.x, y: p.y, z: p.z, rotZ: p.rotZ, color: c, gloss: 0.55 });
          scene.drawMesh(meshes.lens, { x: p.x, y: p.y, z: p.z + 24, rotZ: p.rotZ, color: [0.1, 0.12, 0.16], gloss: 0.95 });
        } else if (p.id === "radio") {
          const s = 1 + p.pulse * 0.06;
          scene.drawMesh(meshes.radio, { x: p.x, y: p.y, z: p.z, scale: s, rotZ: p.rotZ, color: [0.21, 0.36, 0.31], gloss: 0.45 });
        } else if (p.id === "cap") {
          scene.drawMesh(meshes.cap, { x: p.x, y: p.y, z: p.z, rotZ: p.rotZ, rotX: p.rotX, color: [0.18, 0.34, 0.56], gloss: 0.25 });
        }
      }
    }

    return { items, hit, click, update, draw };
  }

  window.Props = { create };
})();

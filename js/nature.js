(() => {
  const SPECIES = [
    { name: "fig", fill: "#3c6e47", vein: "#25492d", aspect: 0.72 },
    { name: "mango", fill: "#4e7c3e", vein: "#2d5123", aspect: 0.42 },
    { name: "young", fill: "#7fa64b", vein: "#56752d", aspect: 0.58 },
    { name: "dry", fill: "#b87a3b", vein: "#7d4d1f", aspect: 0.54 }
  ];

  function paintLeaf(spec) {
    const size = 256;
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const ctx = c.getContext("2d");

    ctx.translate(size / 2, size / 2);
    const len = size * 0.42;
    const wid = len * spec.aspect;

    // Leaf silhouette
    ctx.beginPath();
    ctx.moveTo(0, -len);
    ctx.bezierCurveTo(wid * 1.15, -len * 0.45, wid * 1.05, len * 0.45, 0, len);
    ctx.bezierCurveTo(-wid * 1.05, len * 0.45, -wid * 1.15, -len * 0.45, 0, -len);
    ctx.closePath();

    const grad = ctx.createLinearGradient(-wid, -len, wid, len);
    grad.addColorStop(0, spec.fill);
    grad.addColorStop(1, spec.vein);
    ctx.fillStyle = grad;
    ctx.fill();

    // Midrib and lateral veins
    ctx.strokeStyle = "rgba(255, 250, 235, 0.28)";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(0, -len * 0.92);
    ctx.lineTo(0, len * 1.08);
    ctx.stroke();

    ctx.lineWidth = 1.4;
    for (let i = -3; i <= 3; i++) {
      const y = i * (len * 0.22);
      const span = wid * (1 - Math.abs(i) * 0.18) * 0.72;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.quadraticCurveTo(span * 0.5, y - 8, span, y - 16);
      ctx.moveTo(0, y);
      ctx.quadraticCurveTo(-span * 0.5, y - 8, -span, y - 16);
      ctx.stroke();
    }

    return c;
  }

  function create(scene) {
    const textures = SPECIES.map((s) => scene.createTexture(paintLeaf(s)));
    const leaves = [];

    for (let i = 0; i < 18; i++) {
      const tex = textures[i % textures.length];
      leaves.push({
        tex,
        x: (Math.random() - 0.5) * 1800,
        y: (Math.random() - 0.2) * 2600,
        z: 4 + Math.random() * 14,
        w: 54 + Math.random() * 44,
        h: 54 + Math.random() * 44,
        rot: Math.random() * Math.PI * 2,
        vx: 0,
        vy: 0,
        vrot: 0,
        curl: 0.25 + Math.random() * 0.35
      });
    }

    function update(dt, gust, pointer) {
      for (const leaf of leaves) {
        // Gentle wind push
        leaf.vx += gust * (12 + (leaf.w * 0.1)) * dt;
        leaf.vy += gust * 6 * dt;

        // Pointer brush interaction
        if (pointer && pointer.speed > 40) {
          const dx = leaf.x - pointer.wx;
          const dy = leaf.y - pointer.wy;
          const dist = Math.hypot(dx, dy);
          if (dist < 110 && dist > 1) {
            const push = (1 - dist / 110) * 320 * dt;
            leaf.vx += (dx / dist) * push;
            leaf.vy += (dy / dist) * push;
            leaf.vrot += (Math.random() - 0.5) * 3.5 * dt;
          }
        }

        leaf.x += leaf.vx * dt;
        leaf.y += leaf.vy * dt;
        leaf.rot += leaf.vrot * dt;

        leaf.vx *= Math.pow(0.18, dt);
        leaf.vy *= Math.pow(0.18, dt);
        leaf.vrot *= Math.pow(0.14, dt);

        if (leaf.x > 1100) leaf.x = -1100;
        if (leaf.y > 2600) leaf.y = -500;
      }
    }

    function draw() {
      for (const leaf of leaves) {
        scene.drawCard(leaf);
      }
    }

    return { update, draw, leaves };
  }

  window.Nature = { create };
})();

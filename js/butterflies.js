(() => {
  function paintButterfly(primary, accent) {
    const size = 256;
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const ctx = c.getContext("2d");
    ctx.translate(size / 2, size / 2);

    function drawSide(dir) {
      ctx.save();
      ctx.scale(dir, 1);

      // Upper wing
      const grad = ctx.createRadialGradient(34, -26, 8, 52, -28, 76);
      grad.addColorStop(0, accent);
      grad.addColorStop(0.68, primary);
      grad.addColorStop(1, "#1e1612");

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(4, -6);
      ctx.bezierCurveTo(36, -86, 108, -76, 104, -14);
      ctx.bezierCurveTo(100, 14, 48, 22, 4, 8);
      ctx.closePath();
      ctx.fill();

      // Lower wing
      ctx.beginPath();
      ctx.moveTo(4, 6);
      ctx.bezierCurveTo(56, 8, 86, 56, 54, 84);
      ctx.bezierCurveTo(28, 102, 8, 66, 4, 24);
      ctx.closePath();
      ctx.fill();

      // Eye spot
      ctx.fillStyle = "#fff8eb";
      ctx.beginPath();
      ctx.arc(62, -28, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#1a1815";
      ctx.beginPath();
      ctx.arc(63, -28, 5, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    drawSide(1);
    drawSide(-1);

    // Body & antennae
    ctx.fillStyle = "#1c1714";
    ctx.beginPath();
    ctx.ellipse(0, 6, 6, 36, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#1c1714";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-2, -26);
    ctx.quadraticCurveTo(-16, -54, -24, -62);
    ctx.moveTo(2, -26);
    ctx.quadraticCurveTo(16, -54, 24, -62);
    ctx.stroke();

    return c;
  }

  function create(scene) {
    const palettes = [
      ["#e68a2e", "#ffd470"],
      ["#f2e6cf", "#fffdf7"],
      ["#5689b8", "#b5dcff"]
    ];
    const textures = palettes.map(([p, a]) => scene.createTexture(paintButterfly(p, a)));

    const flies = textures.map((tex, i) => ({
      tex,
      x: -260 + i * 280,
      y: 120 + i * 380,
      z: 75 + i * 20,
      vx: (Math.random() - 0.5) * 90,
      vy: (Math.random() - 0.5) * 90,
      rot: 0,
      phase: Math.random() * Math.PI * 2,
      glideTimer: 1.5 + Math.random() * 2.5,
      gliding: false,
      state: "fly",
      timer: 2 + Math.random() * 4,
      target: null
    }));

    function update(dt, time, supports, pointer) {
      for (const b of flies) {
        b.timer -= dt;

        // Startle if pointer gets close
        if (pointer && pointer.speed > 25) {
          const dx = b.x - pointer.wx;
          const dy = b.y - pointer.wy;
          const dist = Math.hypot(dx, dy);
          if (dist < 110 && dist > 1) {
            b.state = "fly";
            b.gliding = false;
            b.target = null;
            b.timer = 2.5 + Math.random() * 2;
            b.vx += (dx / dist) * 520 * dt;
            b.vy += (dy / dist) * 520 * dt;
          }
        }

        if (b.state === "sit") {
          b.phase += dt * 1.9;
          b.z += (18 - b.z) * Math.min(1, dt * 5);
          if (b.timer <= 0) {
            b.state = "fly";
            b.target = null;
            b.timer = 3 + Math.random() * 4;
            b.vx = (Math.random() - 0.5) * 140;
            b.vy = (Math.random() - 0.5) * 140;
          }
          continue;
        }

        // Periodic gliding vs flapping
        b.glideTimer -= dt;
        if (b.glideTimer <= 0) {
          b.gliding = !b.gliding;
          b.glideTimer = b.gliding ? 0.65 + Math.random() * 0.7 : 1.6 + Math.random() * 2.2;
        }

        b.phase += dt * (b.gliding ? 2.2 : 15);
        const wingBob = b.gliding ? -4 : Math.sin(b.phase) * 5.5;
        b.z += (88 + Math.sin(time * 2.2 + b.phase * 0.1) * 20 + wingBob - b.z) * Math.min(1, dt * 4);

        if (!b.target && b.timer <= 0 && supports && supports.length && Math.random() < 0.45) {
          const card = supports[Math.floor(Math.random() * supports.length)];
          b.target = {
            x: card.x + (Math.random() - 0.5) * card.w * 0.5,
            y: card.y + (Math.random() - 0.5) * card.h * 0.5
          };
          b.timer = 4;
        }

        if (b.target) {
          const dx = b.target.x - b.x;
          const dy = b.target.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 18) {
            b.state = "sit";
            b.vx = 0;
            b.vy = 0;
            b.timer = 3 + Math.random() * 4;
          } else {
            b.vx += (dx / dist) * 240 * dt;
            b.vy += (dy / dist) * 240 * dt;
          }
        } else {
          // Sinusoidal wander
          b.vx += Math.cos(time * 0.9 + b.phase * 0.05) * 110 * dt;
          b.vy += Math.sin(time * 0.7 + b.phase * 0.04) * 110 * dt;
        }

        const speed = Math.hypot(b.vx, b.vy);
        if (speed > 170) {
          b.vx = (b.vx / speed) * 170;
          b.vy = (b.vy / speed) * 170;
        }

        b.x += b.vx * dt;
        b.y += b.vy * dt;
        if (speed > 8) {
          b.rot = Math.atan2(b.vy, b.vx) + Math.PI * 0.5;
        }
      }
    }

    function draw() {
      for (const b of flies) {
        const flap = b.state === "sit"
          ? 0.45 + Math.pow(Math.max(0, Math.sin(b.phase)), 3) * 0.55
          : b.gliding
            ? 0.88 + Math.sin(b.phase) * 0.08
            : 0.35 + Math.abs(Math.sin(b.phase)) * 0.65;

        scene.drawCard({
          tex: b.tex,
          x: b.x,
          y: b.y,
          z: b.z,
          w: 66 * flap,
          h: 66,
          rot: b.rot,
          curl: (1 - flap) * 0.4
        });
      }
    }

    return { update, draw, flies };
  }

  window.Butterflies = { create };
})();

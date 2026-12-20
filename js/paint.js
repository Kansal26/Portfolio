(() => {
  function mulberry32(seed) {
    let a = seed >>> 0;
    return () => {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function postmark(ctx, x, y, r, label) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.18);
    ctx.strokeStyle = "rgba(42, 36, 32, 0.42)";
    ctx.fillStyle = "rgba(42, 36, 32, 0.48)";
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2);
    ctx.stroke();

    ctx.font = "600 10px 'Geist Mono', monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label || "AIR MAIL", 0, -5);
    const now = new Date();
    const dateStr = now.toLocaleDateString("en-US", { month: "short", year: "numeric" }).toUpperCase();
    ctx.fillText(dateStr, 0, 8);

    // Wavy cancellation lines
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      for (let t = 0; t <= 48; t += 4) {
        const px = r + 8 + t;
        const py = i * 6 + Math.sin(t * 0.25) * 2.5;
        if (t === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  function landscape(ctx, x, y, w, h, accent, seed) {
    const rand = mulberry32(seed || 42);
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();

    // Sky gradient
    const sky = ctx.createLinearGradient(x, y, x, y + h);
    sky.addColorStop(0, "#f7e3c6");
    sky.addColorStop(0.55, "#f2c6a0");
    sky.addColorStop(1, accent || "#d94f3d");
    ctx.fillStyle = sky;
    ctx.fillRect(x, y, w, h);

    // Sun disc
    ctx.fillStyle = "rgba(255, 250, 232, 0.9)";
    ctx.beginPath();
    ctx.arc(x + w * (0.28 + rand() * 0.44), y + h * 0.32, Math.min(w, h) * 0.16, 0, Math.PI * 2);
    ctx.fill();

    // Layered hills
    const layers = 3;
    for (let i = 0; i < layers; i++) {
      ctx.beginPath();
      const baseY = y + h * (0.56 + i * 0.14);
      ctx.moveTo(x, y + h);
      for (let px = 0; px <= w; px += 12) {
        const n = Math.sin(px * 0.018 + i * 2.1 + seed) * 14 + Math.cos(px * 0.04 + i) * 6;
        ctx.lineTo(x + px, baseY + n);
      }
      ctx.lineTo(x + w, y + h);
      ctx.closePath();
      ctx.fillStyle = i === 0 ? "rgba(45, 72, 62, 0.45)" : i === 1 ? "rgba(32, 54, 46, 0.7)" : "rgba(24, 34, 30, 0.88)";
      ctx.fill();
    }
    ctx.restore();
  }

  window.Paint = { mulberry32, postmark, landscape };
})();

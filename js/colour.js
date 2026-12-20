(() => {
  function drawLineArt(ctx, w, h) {
    ctx.save();

    // Clear, inviting header badge
    ctx.fillStyle = "#c8283a";
    ctx.beginPath();
    ctx.roundRect(36, 22, 232, 34, 17);
    ctx.fill();

    ctx.fillStyle = "#fff9ef";
    ctx.font = "600 13px 'Geist Mono', monospace";
    ctx.fillText("COLOR ME · DRAG TO DRAW", 52, 43);

    ctx.fillStyle = "#5a534a";
    ctx.font = "400 14px 'Geist', sans-serif";
    ctx.textAlign = "right";
    ctx.fillText("Pick a color below & paint inside the lines ↓", w - 38, 44);
    ctx.textAlign = "left";

    // Inner art border with rounded corners
    ctx.strokeStyle = "#1d1916";
    ctx.lineWidth = 3.2;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.roundRect(36, 70, w - 72, h - 104, 14);
    ctx.stroke();

    // 1. Large Botanical Monstera Leaf (left side, organic Bezier curves)
    ctx.save();
    ctx.translate(155, 290);
    ctx.rotate(-0.18);
    ctx.beginPath();
    ctx.moveTo(0, 115);
    ctx.bezierCurveTo(-18, 55, -78, 35, -82, -20);
    ctx.bezierCurveTo(-84, -68, -42, -112, 0, -124);
    ctx.bezierCurveTo(42, -112, 84, -68, 82, -20);
    ctx.bezierCurveTo(78, 35, 18, 55, 0, 115);
    ctx.closePath();
    ctx.stroke();
    // Center midrib & leaf cutouts
    ctx.beginPath();
    ctx.moveTo(0, 138);
    ctx.quadraticCurveTo(4, 20, 0, -116);
    ctx.stroke();
    const veins = [[-52, -46], [52, -46], [-60, -4], [60, -4], [-42, 34], [42, 34]];
    veins.forEach(([vx, vy]) => {
      ctx.beginPath();
      ctx.moveTo(0, vy + 14);
      ctx.quadraticCurveTo(vx * 0.5, vy + 4, vx, vy);
      ctx.stroke();
    });
    ctx.restore();

    // 2. Steaming Ceramic Espresso Cup & Saucer (center)
    ctx.save();
    ctx.translate(365, 348);
    // Saucer
    ctx.beginPath();
    ctx.ellipse(0, 44, 96, 22, 0, 0, Math.PI * 2);
    ctx.stroke();
    // Cup body
    ctx.beginPath();
    ctx.moveTo(-64, -36);
    ctx.bezierCurveTo(-64, 28, -44, 44, 0, 44);
    ctx.bezierCurveTo(44, 44, 64, 28, 64, -36);
    ctx.closePath();
    ctx.stroke();
    // Cup rim ellipse
    ctx.beginPath();
    ctx.ellipse(0, -36, 64, 14, 0, 0, Math.PI * 2);
    ctx.stroke();
    // Curved handle
    ctx.beginPath();
    ctx.moveTo(62, -22);
    ctx.bezierCurveTo(104, -22, 102, 22, 54, 20);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(62, -10);
    ctx.bezierCurveTo(86, -10, 86, 10, 56, 10);
    ctx.stroke();
    // Heart latte art inside rim
    ctx.beginPath();
    ctx.moveTo(0, -30);
    ctx.bezierCurveTo(-14, -44, -24, -32, 0, -24);
    ctx.bezierCurveTo(24, -32, 14, -44, 0, -30);
    ctx.stroke();
    // Wavy steam curls
    [-22, 0, 22].forEach((sx, i) => {
      ctx.beginPath();
      ctx.moveTo(sx, -60);
      ctx.bezierCurveTo(sx - 12, -82, sx + 14, -102, sx - 4, -124 - i * 6);
      ctx.stroke();
    });
    ctx.restore();

    // 3. Flaky Croissant (bottom-right)
    ctx.save();
    ctx.translate(565, 360);
    ctx.rotate(-0.12);
    ctx.beginPath();
    ctx.moveTo(-68, 22);
    ctx.bezierCurveTo(-62, -28, -24, -44, 0, -44);
    ctx.bezierCurveTo(24, -44, 62, -28, 68, 22);
    ctx.bezierCurveTo(46, 36, 22, 16, 0, 16);
    ctx.bezierCurveTo(-22, 16, -46, 36, -68, 22);
    ctx.closePath();
    ctx.stroke();
    // Croissant segment arcs
    [-34, -12, 12, 34].forEach((cx) => {
      ctx.beginPath();
      ctx.moveTo(cx, -38 + Math.abs(cx) * 0.35);
      ctx.quadraticCurveTo(cx * 1.15, -6, cx * 0.9, 18);
      ctx.stroke();
    });
    ctx.restore();

    // 4. Blooming Tulip & Botanical Sprig (top-right)
    ctx.save();
    ctx.translate(565, 195);
    ctx.rotate(0.14);
    // Tulip petals
    ctx.beginPath();
    ctx.moveTo(0, 12);
    ctx.bezierCurveTo(-36, 6, -42, -46, -16, -64);
    ctx.quadraticCurveTo(-4, -36, 0, -28);
    ctx.quadraticCurveTo(4, -36, 16, -64);
    ctx.bezierCurveTo(42, -46, 36, 6, 0, 12);
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-14, -52);
    ctx.quadraticCurveTo(0, -82, 14, -52);
    ctx.stroke();
    // Stem & curved leaf
    ctx.beginPath();
    ctx.moveTo(0, 12);
    ctx.quadraticCurveTo(-6, 52, 4, 90);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, 68);
    ctx.bezierCurveTo(-34, 52, -42, 22, -16, 12);
    ctx.bezierCurveTo(-8, 36, -4, 52, 0, 68);
    ctx.stroke();
    ctx.restore();

    // 5. Sparkle Stars (accent details)
    function drawStar(cx, cy, r) {
      ctx.beginPath();
      ctx.moveTo(cx, cy - r);
      ctx.quadraticCurveTo(cx, cy, cx + r, cy);
      ctx.quadraticCurveTo(cx, cy, cx, cy + r);
      ctx.quadraticCurveTo(cx, cy, cx - r, cy);
      ctx.quadraticCurveTo(cx, cy, cx, cy - r);
      ctx.stroke();
    }
    drawStar(280, 146, 18);
    drawStar(462, 134, 14);
    drawStar(250, 396, 12);

    ctx.restore();
  }

  function drawStarterHint(pCtx) {
    // Soft starter strokes inside the monstera leaf & tulip so visitors immediately see it's drawable
    pCtx.save();
    pCtx.lineCap = "round";
    pCtx.lineJoin = "round";
    pCtx.globalAlpha = 0.65;

    pCtx.strokeStyle = "#2d6a4f";
    pCtx.lineWidth = 24;
    pCtx.beginPath();
    pCtx.moveTo(126, 250);
    pCtx.lineTo(175, 240);
    pCtx.lineTo(138, 286);
    pCtx.stroke();

    pCtx.strokeStyle = "#d94f3d";
    pCtx.lineWidth = 20;
    pCtx.beginPath();
    pCtx.moveTo(558, 165);
    pCtx.lineTo(576, 178);
    pCtx.stroke();
    pCtx.restore();
  }

  function create(scene) {
    const w = 720;
    const h = 520;
    const base = document.createElement("canvas");
    base.width = w;
    base.height = h;
    const bCtx = base.getContext("2d");

    const paintLayer = document.createElement("canvas");
    paintLayer.width = w;
    paintLayer.height = h;
    const pCtx = paintLayer.getContext("2d");

    const out = document.createElement("canvas");
    out.width = w;
    out.height = h;
    const oCtx = out.getContext("2d");

    window.Print.paper(bCtx, w, h, "#f8f4ea", 55);
    drawStarterHint(pCtx);

    let color = "#d94f3d";
    let lastPt = null;

    function compose() {
      oCtx.clearRect(0, 0, w, h);
      oCtx.drawImage(base, 0, 0);
      oCtx.globalCompositeOperation = "multiply";
      oCtx.drawImage(paintLayer, 0, 0);
      oCtx.globalCompositeOperation = "source-over";
      drawLineArt(oCtx, w, h);
    }

    compose();
    const tex = scene.createTexture(out);

    function strokeTo(u, v) {
      const x = u * w;
      const y = v * h;
      pCtx.strokeStyle = color;
      pCtx.lineWidth = 22;
      pCtx.lineCap = "round";
      pCtx.lineJoin = "round";
      pCtx.globalAlpha = 0.82;
      pCtx.beginPath();
      if (lastPt) {
        pCtx.moveTo(lastPt.x, lastPt.y);
      } else {
        pCtx.moveTo(x - 0.1, y - 0.1);
      }
      pCtx.lineTo(x, y);
      pCtx.stroke();
      lastPt = { x, y };
      compose();
      scene.updateTexture(tex, out);
    }

    function endStroke() {
      lastPt = null;
    }

    function clear() {
      pCtx.clearRect(0, 0, w, h);
      compose();
      scene.updateTexture(tex, out);
    }

    function save() {
      const a = document.createElement("a");
      a.download = "picnic-coloring.png";
      a.href = out.toDataURL("image/png");
      a.click();
    }

    function setColor(c) {
      color = c;
    }

    return { tex, strokeTo, endStroke, clear, save, setColor };
  }

  window.Colour = { create };
})();

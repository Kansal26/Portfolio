(() => {
  function drawLineArt(ctx, w, h) {
    ctx.save();

    // Clear, inviting header badge so visitors immediately know it's interactive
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

    // Main coloring book frame
    ctx.strokeStyle = "#1f1b17";
    ctx.lineWidth = 3.5;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeRect(36, 70, w - 72, h - 104);

    // 1. Smiling Sun (top-left)
    const sx = 126, sy = 152;
    ctx.beginPath();
    ctx.arc(sx, sy, 36, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(sx + Math.cos(a) * 46, sy + Math.sin(a) * 46);
      ctx.lineTo(sx + Math.cos(a) * 60, sy + Math.sin(a) * 60);
      ctx.stroke();
    }
    // Tiny smile
    ctx.beginPath();
    ctx.arc(sx - 11, sy - 5, 3, 0, Math.PI * 2);
    ctx.arc(sx + 11, sy - 5, 3, 0, Math.PI * 2);
    ctx.fillStyle = "#1f1b17";
    ctx.fill();
    ctx.beginPath();
    ctx.arc(sx, sy + 2, 12, 0.2, Math.PI - 0.2);
    ctx.stroke();

    // 2. Fluffy Clouds (top-right)
    function drawCloud(cx, cy, sc) {
      ctx.beginPath();
      ctx.moveTo(cx - 42 * sc, cy + 14 * sc);
      ctx.arc(cx - 24 * sc, cy + 4 * sc, 20 * sc, Math.PI * 0.5, Math.PI * 1.45);
      ctx.arc(cx, cy - 8 * sc, 26 * sc, Math.PI * 1.05, Math.PI * 1.95);
      ctx.arc(cx + 28 * sc, cy + 4 * sc, 18 * sc, Math.PI * 1.5, Math.PI * 0.5);
      ctx.closePath();
      ctx.stroke();
    }
    drawCloud(540, 146, 1.05);
    drawCloud(355, 130, 0.72);

    // 3. Rolling Picnic Meadow
    ctx.beginPath();
    ctx.moveTo(36, h - 128);
    ctx.quadraticCurveTo(w * 0.3, h - 190, w * 0.58, h - 135);
    ctx.quadraticCurveTo(w * 0.8, h - 98, w - 36, h - 148);
    ctx.stroke();

    // 4. Cozy Picnic Basket (left-center)
    const bx = 175, by = 320;
    ctx.beginPath();
    ctx.moveTo(bx - 64, by);
    ctx.lineTo(bx + 64, by);
    ctx.lineTo(bx + 52, by + 76);
    ctx.lineTo(bx - 52, by + 76);
    ctx.closePath();
    ctx.stroke();
    // Basket lid & weave lines
    ctx.strokeRect(bx - 70, by - 16, 140, 16);
    for (let x = bx - 36; x <= bx + 36; x += 24) {
      ctx.beginPath();
      ctx.moveTo(x, by);
      ctx.lineTo(x, by + 76);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(bx - 58, by + 38);
    ctx.lineTo(bx + 58, by + 38);
    ctx.stroke();
    // Basket handle arch
    ctx.beginPath();
    ctx.arc(bx, by - 16, 46, Math.PI, 0);
    ctx.stroke();

    // 5. Potted Daisy Plant (center-right)
    const px = 425, py = 340;
    // Terracotta pot
    ctx.beginPath();
    ctx.moveTo(px - 34, py);
    ctx.lineTo(px + 34, py);
    ctx.lineTo(px + 26, py + 58);
    ctx.lineTo(px - 26, py + 58);
    ctx.closePath();
    ctx.stroke();
    ctx.strokeRect(px - 40, py - 12, 80, 12);

    // Stem + leaves
    ctx.beginPath();
    ctx.moveTo(px, py - 12);
    ctx.quadraticCurveTo(px - 8, py - 60, px, py - 102);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(px - 24, py - 44, 20, 10, -0.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(px + 24, py - 56, 20, 10, 0.5, 0, Math.PI * 2);
    ctx.stroke();

    // Big Daisy petals
    const fx = px, fy = py - 126;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(fx + Math.cos(a) * 28, fy + Math.sin(a) * 28, 17, 10, a, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(fx, fy, 15, 0, Math.PI * 2);
    ctx.stroke();

    // 6. Cute Butterfly (right)
    const ux = 585, uy = 250;
    ctx.beginPath();
    ctx.ellipse(ux - 18, uy - 12, 18, 13, -0.4, 0, Math.PI * 2);
    ctx.ellipse(ux + 18, uy - 12, 18, 13, 0.4, 0, Math.PI * 2);
    ctx.ellipse(ux - 14, uy + 10, 13, 10, 0.4, 0, Math.PI * 2);
    ctx.ellipse(ux + 14, uy + 10, 13, 10, -0.4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(ux, uy, 4, 18, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
  }

  function drawStarterHint(pCtx) {
    // A couple of inviting starter crayon strokes in the sun & daisy center so users instantly get it
    pCtx.save();
    pCtx.lineCap = "round";
    pCtx.lineJoin = "round";
    pCtx.globalAlpha = 0.72;

    pCtx.strokeStyle = "#e09f3e";
    pCtx.lineWidth = 22;
    pCtx.beginPath();
    pCtx.moveTo(106, 146);
    pCtx.lineTo(146, 142);
    pCtx.lineTo(114, 164);
    pCtx.stroke();

    pCtx.strokeStyle = "#d94f3d";
    pCtx.lineWidth = 18;
    pCtx.beginPath();
    pCtx.moveTo(416, 214);
    pCtx.lineTo(434, 214);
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

    window.Print.paper(bCtx, w, h, "#f7f2e7", 55);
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

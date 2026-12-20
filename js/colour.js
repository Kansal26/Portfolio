(() => {
  function drawLineArt(ctx, w, h) {
    ctx.save();
    ctx.strokeStyle = "#221e1a";
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    // Title
    ctx.fillStyle = "#5a534a";
    ctx.font = "500 16px 'Geist Mono', monospace";
    ctx.fillText("COLOR ME · DRAG TO DRAW", 40, 48);

    // Botanical picnic illustration (cup, flower, hills, sun)
    ctx.strokeRect(36, 72, w - 72, h - 108);

    // Sun
    ctx.beginPath();
    ctx.arc(140, 160, 42, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(140 + Math.cos(a) * 52, 160 + Math.sin(a) * 52);
      ctx.lineTo(140 + Math.cos(a) * 68, 160 + Math.sin(a) * 68);
      ctx.stroke();
    }

    // Hills
    ctx.beginPath();
    ctx.moveTo(36, h - 140);
    ctx.quadraticCurveTo(w * 0.35, h - 250, w * 0.65, h - 150);
    ctx.quadraticCurveTo(w * 0.85, h - 110, w - 36, h - 170);
    ctx.stroke();

    // Flower in foreground
    const fx = w * 0.68;
    const fy = h - 220;
    ctx.beginPath();
    ctx.moveTo(fx, fy + 24);
    ctx.quadraticCurveTo(fx - 12, fy + 85, fx + 4, h - 36);
    ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(fx + Math.cos(a) * 28, fy + Math.sin(a) * 28, 18, 12, a, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(fx, fy, 14, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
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
      pCtx.lineWidth = 20;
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

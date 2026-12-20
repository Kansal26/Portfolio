(() => {
  function makeCanvas(w, h) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    return c;
  }

  function paper(ctx, w, h, baseColor, seed) {
    const rand = window.Paint.mulberry32(seed || 101);
    ctx.fillStyle = baseColor || "#f3ede0";
    ctx.fillRect(0, 0, w, h);

    // Subtle tactile fiber strokes
    ctx.save();
    for (let i = 0; i < Math.floor((w * h) / 260); i++) {
      const x = rand() * w;
      const y = rand() * h;
      const len = 3 + rand() * 8;
      const ang = rand() * Math.PI * 2;
      ctx.strokeStyle = rand() > 0.5 ? "rgba(120, 102, 82, 0.055)" : "rgba(255, 255, 255, 0.08)";
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
      ctx.stroke();
    }
    ctx.restore();
  }

  function wrapText(ctx, text, x, y, maxW, lineH) {
    const words = text.split(/\s+/);
    let line = "";
    let cy = y;
    for (let i = 0; i < words.length; i++) {
      const test = line ? line + " " + words[i] : words[i];
      if (ctx.measureText(test).width > maxW && line) {
        ctx.fillText(line, x, cy);
        line = words[i];
        cy += lineH;
      } else {
        line = test;
      }
    }
    if (line) ctx.fillText(line, x, cy);
    return cy + lineH;
  }

  function heroCard(data) {
    const w = 960;
    const h = 640;
    const c = makeCanvas(w, h);
    const ctx = c.getContext("2d");

    paper(ctx, w, h, "#f5f1e6", 11);

    // Classic red & green airmail diagonal striped border
    ctx.save();
    const m = 18;
    const bw = 9;
    const drawStripes = (x1, y1, x2, y2) => {
      const len = Math.hypot(x2 - x1, y2 - y1);
      const ang = Math.atan2(y2 - y1, x2 - x1);
      ctx.save();
      ctx.translate(x1, y1);
      ctx.rotate(ang);
      for (let i = 0; i < len; i += 28) {
        ctx.fillStyle = (Math.floor(i / 28) % 2 === 0) ? "#c8283a" : "#24663c";
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i + 15, 0);
        ctx.lineTo(i + 10, bw);
        ctx.lineTo(i - 5, bw);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    };
    drawStripes(m, m, w - m, m);
    drawStripes(w - m, m, w - m, h - m);
    drawStripes(w - m, h - m, m, h - m);
    drawStripes(m, h - m, m, m);
    ctx.restore();

    // Top centered "P O S T   C A R D" header
    ctx.fillStyle = "#1c1916";
    ctx.font = "700 22px 'Geist', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("P  O  S  T     C  A  R  D", w * 0.5, 62);
    ctx.textAlign = "left";

    // Center vertical divider + rotated edition text
    ctx.strokeStyle = "rgba(36, 102, 60, 0.45)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(w * 0.555, 92);
    ctx.lineTo(w * 0.555, h - 46);
    ctx.stroke();

    ctx.save();
    ctx.translate(w * 0.54, h * 0.54);
    ctx.rotate(-Math.PI * 0.5);
    ctx.fillStyle = "rgba(90, 83, 74, 0.55)";
    ctx.font = "500 10px 'Geist Mono', monospace";
    ctx.textAlign = "center";
    ctx.fillText(`${data.name.toUpperCase()} · PORTFOLIO · EDITION OF 2026 · NO. 001`, 0, 0);
    ctx.restore();

    // Left column: Greeting + bio
    const firstName = (data.name || "Aditya").split(" ")[0];
    ctx.fillStyle = "#1c1916";
    ctx.font = "600 22px 'Geist', sans-serif";
    ctx.fillText(`Hey I'm ${firstName}`, 60, 134);

    ctx.fillStyle = "#221e1a";
    ctx.font = "400 19px 'Geist', sans-serif";
    wrapText(ctx, data.bio, 60, 178, w * 0.44, 31);

    // Bottom-left 4 skill badges: RESEARCH, DESIGN, PROTOTYPE, BUILD
    const badges = [
      { label: "RESEARCH", color: "#2d7d46", shape: "scallop", icon: "search" },
      { label: "DESIGN", color: "#d9432b", shape: "arch", icon: "pen" },
      { label: "PROTOTYPE", color: "#2449b8", shape: "round", icon: "plane" },
      { label: "BUILD", color: "#ebb026", shape: "gear", icon: "blocks" }
    ];
    badges.forEach((b, i) => {
      const bx = 94 + i * 106;
      const by = 528;
      ctx.save();
      ctx.translate(bx, by);
      ctx.fillStyle = b.color;
      ctx.strokeStyle = "#1c1916";
      ctx.lineWidth = 2;

      ctx.beginPath();
      if (b.shape === "scallop" || b.shape === "gear") {
        const pts = b.shape === "gear" ? 8 : 10;
        for (let k = 0; k < pts * 2; k++) {
          const a = (k / (pts * 2)) * Math.PI * 2;
          const r = k % 2 === 0 ? 33 : 26;
          if (k === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
          else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        ctx.closePath();
      } else if (b.shape === "arch") {
        ctx.moveTo(-27, 28);
        ctx.lineTo(-27, -4);
        ctx.arc(0, -4, 27, Math.PI, 0);
        ctx.lineTo(27, 28);
        ctx.closePath();
      } else {
        ctx.roundRect(-29, -29, 58, 58, 13);
      }
      ctx.fill();
      ctx.stroke();

      // Simple crisp white icon inside each badge
      ctx.strokeStyle = b.shape === "gear" ? "#1c1916" : "#ffffff";
      ctx.fillStyle = b.shape === "gear" ? "#1c1916" : "#ffffff";
      ctx.lineWidth = 3;
      if (b.icon === "search") {
        ctx.beginPath();
        ctx.arc(-3, -3, 10, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(5, 5);
        ctx.lineTo(13, 13);
        ctx.stroke();
      } else if (b.icon === "pen") {
        ctx.beginPath();
        ctx.moveTo(0, -14);
        ctx.lineTo(10, 4);
        ctx.lineTo(0, 14);
        ctx.lineTo(-10, 4);
        ctx.closePath();
        ctx.fill();
      } else if (b.icon === "plane") {
        ctx.beginPath();
        ctx.moveTo(-14, 2);
        ctx.lineTo(14, -12);
        ctx.lineTo(4, 14);
        ctx.lineTo(-1, 4);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.fillRect(-13, 2, 11, 11);
        ctx.fillRect(2, 2, 11, 11);
        ctx.fillRect(-5.5, -12, 11, 11);
      }

      ctx.fillStyle = "#1c1916";
      ctx.font = "600 10px 'Geist Mono', monospace";
      ctx.textAlign = "center";
      ctx.fillText(b.label, 0, 49);
      ctx.restore();
    });

    // Right column: Blue circular "OPEN TO WORK" stamp + mini project stamp
    ctx.save();
    ctx.translate(658, 174);
    ctx.strokeStyle = "rgba(36, 73, 168, 0.72)";
    ctx.fillStyle = "rgba(36, 73, 168, 0.8)";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, 0, 50, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(0, 0, 32, 0, Math.PI * 2);
    ctx.stroke();
    ctx.font = "700 11px 'Geist Mono', monospace";
    ctx.textAlign = "center";
    ctx.fillText("OPEN TO WORK", 0, -37);
    ctx.fillText("DEC 20", 0, -3);
    ctx.font = "600 10px 'Geist Mono', monospace";
    ctx.fillText("2026", 0, 12);
    ctx.fillText("PORTFOLIO", 0, 43);
    ctx.restore();

    // Mini perforated stamp top-right
    ctx.save();
    ctx.fillStyle = "#f4efe2";
    ctx.fillRect(722, 112, 170, 114);
    ctx.strokeStyle = "#c47d24";
    ctx.lineWidth = 3;
    ctx.strokeRect(728, 118, 158, 102);
    window.Paint.landscape(ctx, 734, 124, 146, 90, "#c47d24", 18);
    ctx.restore();

    // Three clean address lines on the right
    const rx = 574;
    const rw = 326;
    const addr = [
      { text: data.name, font: "700 28px 'Geist', sans-serif", y: 316 },
      { text: data.role, font: "500 22px 'Geist', sans-serif", y: 386 },
      { text: data.experience || "Fresher · Open to Work", font: "400 20px 'Geist', sans-serif", y: 456 }
    ];
    addr.forEach((a) => {
      ctx.fillStyle = "#1c1916";
      ctx.font = a.font;
      ctx.fillText(a.text, rx, a.y);
      ctx.strokeStyle = "rgba(28, 25, 22, 0.25)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(rx, a.y + 16);
      ctx.lineTo(rx + rw, a.y + 16);
      ctx.stroke();
    });

    // Bottom-right edition mark
    ctx.fillStyle = "rgba(90, 83, 74, 0.65)";
    ctx.font = "500 11px 'Geist Mono', monospace";
    ctx.textAlign = "right";
    ctx.fillText("NO. 001 · PRINTED 2026", w - 44, h - 42);
    ctx.textAlign = "left";

    return c;
  }

  function drawHeroReel(ctx, time, data) {
    const x = 960 * 0.6 + 8;
    const y = 62;
    const w = 960 * 0.34 - 16;
    const h = 194;

    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();

    // Animated warm sunset sky + drifting clouds + rolling hills
    const phase = time * 0.6;
    const sky = ctx.createLinearGradient(x, y, x, y + h);
    sky.addColorStop(0, "#1f2a44");
    sky.addColorStop(0.55, "#c84b31");
    sky.addColorStop(1, "#f4b97f");
    ctx.fillStyle = sky;
    ctx.fillRect(x, y, w, h);

    // Orbiting sun
    const sunX = x + w * (0.5 + Math.sin(phase * 0.7) * 0.24);
    const sunY = y + h * (0.42 + Math.cos(phase * 0.7) * 0.08);
    ctx.fillStyle = "rgba(255, 248, 224, 0.92)";
    ctx.beginPath();
    ctx.arc(sunX, sunY, 24, 0, Math.PI * 2);
    ctx.fill();

    // Drifting clouds
    ctx.fillStyle = "rgba(255, 245, 232, 0.32)";
    for (let i = 0; i < 3; i++) {
      const cx = x + ((time * (18 + i * 7) + i * 110) % (w + 90)) - 45;
      const cy = y + 34 + i * 24;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 34, 10, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Parallax hills
    for (let l = 0; l < 3; l++) {
      ctx.beginPath();
      const by = y + h * (0.62 + l * 0.13);
      ctx.moveTo(x, y + h);
      for (let px = 0; px <= w; px += 10) {
        const wave = Math.sin(px * 0.025 + time * (0.4 + l * 0.25) + l * 2) * (10 - l * 2);
        ctx.lineTo(x + px, by + wave);
      }
      ctx.lineTo(x + w, y + h);
      ctx.closePath();
      ctx.fillStyle = l === 0 ? "rgba(42, 62, 58, 0.55)" : l === 1 ? "rgba(28, 44, 40, 0.78)" : "#17211e";
      ctx.fill();
    }

    // Subtle film reel REC / PLAY badge
    ctx.fillStyle = "rgba(20, 18, 16, 0.55)";
    ctx.fillRect(x + 10, y + 10, 74, 22);
    ctx.fillStyle = "#ff5c5c";
    ctx.beginPath();
    ctx.arc(x + 22, y + 21, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#f5efe2";
    ctx.font = "500 10px 'Geist Mono', monospace";
    ctx.fillText("REEL 01", x + 32, y + 24);

    ctx.restore();
  }

  function stamp(project, index, onLoad) {
    const w = 580;
    const h = 420;
    const c = makeCanvas(w, h);
    const ctx = c.getContext("2d");

    const inks = [
      { main: "#c47d24", dark: "#7a4910", paper: "#f8f2e4" },
      { main: "#2c5838", dark: "#173320", paper: "#f2f4ea" },
      { main: "#8b3363", dark: "#4f1837", paper: "#f8eff3" },
      { main: "#2c557a", dark: "#16304a", paper: "#eef3f8" },
      { main: "#a63a2a", dark: "#5e1c12", paper: "#f9f0ec" }
    ];
    const ink = inks[index % inks.length];

    function render(img) {
      ctx.clearRect(0, 0, w, h);

      // Perforated horizontal postage stamp silhouette
      const pad = 14;
      ctx.save();
      paper(ctx, w, h, ink.paper, 40 + index * 19);
      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, w, pad);
      ctx.fillRect(0, h - pad, w, pad);
      ctx.fillRect(0, 0, pad, h);
      ctx.fillRect(w - pad, 0, pad, h);

      const r = 6.5;
      const step = 18;
      for (let x = pad; x <= w - pad; x += step) {
        ctx.beginPath();
        ctx.arc(x, pad, r, 0, Math.PI * 2);
        ctx.arc(x, h - pad, r, 0, Math.PI * 2);
        ctx.fill();
      }
      for (let y = pad; y <= h - pad; y += step) {
        ctx.beginPath();
        ctx.arc(pad, y, r, 0, Math.PI * 2);
        ctx.arc(w - pad, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Ornate double-line engraved border
      ctx.strokeStyle = ink.main;
      ctx.lineWidth = 4;
      ctx.strokeRect(28, 28, w - 56, h - 56);
      ctx.lineWidth = 1.5;
      ctx.strokeRect(36, 36, w - 72, h - 72);

      // Inner artwork: classical mythological painting in vintage engraved duotone ink
      const ix = 52;
      const iy = 74;
      const iw = w - 104;
      const ih = h - 148;
      ctx.save();
      ctx.beginPath();
      ctx.rect(ix, iy, iw, ih);
      ctx.clip();

      if (img) {
        const scale = Math.max(iw / img.width, ih / img.height);
        const dw = img.width * scale;
        const dh = img.height * scale;
        ctx.filter = "grayscale(100%) contrast(1.18) brightness(1.04)";
        ctx.drawImage(img, ix + (iw - dw) / 2, iy + (ih - dh) / 2, dw, dh);
        ctx.filter = "none";

        // Duotone vintage stamp ink wash
        ctx.globalCompositeOperation = "color";
        ctx.fillStyle = ink.main;
        ctx.globalAlpha = 0.72;
        ctx.fillRect(ix, iy, iw, ih);
        ctx.globalCompositeOperation = "source-over";
      } else {
        window.Paint.landscape(ctx, ix, iy, iw, ih, ink.main, 30 + index * 23);
      }

      // Fine engraving line texture
      ctx.globalAlpha = 0.12;
      ctx.strokeStyle = ink.dark;
      ctx.lineWidth = 1;
      for (let y = iy; y < iy + ih; y += 5) {
        ctx.beginPath();
        ctx.moveTo(ix, y);
        ctx.lineTo(ix + iw, y);
        ctx.stroke();
      }
      ctx.restore();

      ctx.strokeStyle = ink.dark;
      ctx.lineWidth = 2;
      ctx.strokeRect(ix, iy, iw, ih);

      // Top title ribbon banner
      ctx.fillStyle = ink.main;
      ctx.beginPath();
      ctx.roundRect(w * 0.5 - 165, 22, 330, 42, 6);
      ctx.fill();
      ctx.strokeStyle = ink.paper;
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = ink.paper;
      ctx.font = "700 24px 'Fraunces', serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(project.title.toUpperCase(), w * 0.5, 44);

      // Top-right circular seal medallion
      ctx.beginPath();
      ctx.arc(w - 64, 62, 26, 0, Math.PI * 2);
      ctx.fillStyle = ink.paper;
      ctx.fill();
      ctx.strokeStyle = ink.main;
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = ink.dark;
      ctx.font = "700 16px 'Geist Mono', monospace";
      ctx.fillText(String(index + 1).padStart(2, "0"), w - 64, 63);

      // Bottom denomination pill badges & tagline
      const drawBadge = (bx, label) => {
        ctx.fillStyle = ink.paper;
        ctx.beginPath();
        ctx.roundRect(bx - 52, h - 68, 104, 34, 17);
        ctx.fill();
        ctx.strokeStyle = ink.main;
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.fillStyle = ink.dark;
        ctx.font = "700 14px 'Geist Mono', monospace";
        ctx.fillText(label, bx, h - 50);
      };
      drawBadge(92, project.year);
      drawBadge(w - 92, `NO. 0${index + 1}`);

      ctx.fillStyle = ink.dark;
      ctx.font = "600 13px 'Geist Mono', monospace";
      ctx.fillText(project.tag.toUpperCase(), w * 0.5, h - 50);
      ctx.textAlign = "left";

      // Subtle blue wavy postmark cancellation on corner
      ctx.save();
      ctx.globalAlpha = 0.52;
      window.Paint.postmark(ctx, 92, h - 108, 28, "POST");
      ctx.restore();
    }

    render(null);

    if (project.art) {
      const img = new Image();
      img.onload = () => {
        render(img);
        if (onLoad) onLoad(c);
      };
      img.src = project.art;
    }

    return c;
  }

  function stripWhiteToSticker(img, maxW, maxH, borderPx = 8) {
    const scale = Math.min(maxW / img.width, maxH / img.height);
    const dw = Math.max(1, Math.round(img.width * scale));
    const dh = Math.max(1, Math.round(img.height * scale));
    const pad = borderPx + 10;
    const cw = dw + pad * 2;
    const ch = dh + pad * 2;

    // 1. Draw logo & border-flood-fill ONLY the outer white background (preserves interior whites!)
    const cut = makeCanvas(dw, dh);
    const cCtx = cut.getContext("2d");
    cCtx.imageSmoothingEnabled = true;
    cCtx.imageSmoothingQuality = "high";
    cCtx.drawImage(img, 0, 0, dw, dh);

    const imgData = cCtx.getImageData(0, 0, dw, dh);
    const d = imgData.data;
    const visited = new Uint8Array(dw * dh);
    const queue = new Int32Array(dw * dh);
    let head = 0, tail = 0;

    function push(idx) {
      if (!visited[idx]) {
        visited[idx] = 1;
        queue[tail++] = idx;
      }
    }

    for (let x = 0; x < dw; x++) {
      push(x);
      push((dh - 1) * dw + x);
    }
    for (let y = 0; y < dh; y++) {
      push(y * dw);
      push(y * dw + (dw - 1));
    }

    while (head < tail) {
      const idx = queue[head++];
      const p = idx * 4;
      const a = d[p + 3];
      const r = d[p], g = d[p + 1], b = d[p + 2];
      if (a < 20 || (r > 236 && g > 236 && b > 236)) {
        d[p + 3] = 0;
        const x = idx % dw;
        const y = (idx - x) / dw;
        if (x > 0) push(idx - 1);
        if (x < dw - 1) push(idx + 1);
        if (y > 0) push(idx - dw);
        if (y < dh - 1) push(idx + dw);
      }
    }
    cCtx.putImageData(imgData, 0, 0);

    // 2. Build solid white vinyl silhouette
    const sil = makeCanvas(dw, dh);
    const sCtx = sil.getContext("2d");
    sCtx.drawImage(cut, 0, 0);
    sCtx.globalCompositeOperation = "source-in";
    sCtx.fillStyle = "#ffffff";
    sCtx.fillRect(0, 0, dw, dh);

    // 3. Smooth continuous die-cut white vinyl backing (multi-ring dilation so gaps fuse cleanly)
    const backing = makeCanvas(cw, ch);
    const bCtx = backing.getContext("2d");
    const rings = [borderPx, borderPx * 0.6, borderPx * 0.3];
    for (const rad of rings) {
      const steps = 28;
      for (let i = 0; i < steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        bCtx.drawImage(sil, pad + Math.cos(a) * rad, pad + Math.sin(a) * rad);
      }
    }
    bCtx.drawImage(sil, pad, pad);

    // 4. Composite vinyl sticker with crisp drop shadow + original logo on top
    const out = makeCanvas(cw, ch);
    const oCtx = out.getContext("2d");
    oCtx.shadowColor = "rgba(0, 0, 0, 0.22)";
    oCtx.shadowBlur = 10;
    oCtx.shadowOffsetY = 4;
    oCtx.drawImage(backing, 0, 0);
    oCtx.shadowColor = "transparent";
    oCtx.drawImage(cut, pad, pad);
    return out;
  }

  function contactCard(data, onLoad) {
    const w = 960;
    const h = 640;
    const c = makeCanvas(w, h);
    const ctx = c.getContext("2d");
    const loadedLogos = { lnmiit: null, cbi: null, wecare: null, debate: null, stmarys: null };

    function render() {
      ctx.clearRect(0, 0, w, h);
      // Warm sunny yellow card base
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(0, 0, w, h, 14);
      ctx.clip();
      ctx.fillStyle = "#f5be18";
      ctx.fillRect(0, 0, w, h);

      // Royal-blue scalloped awning header
      ctx.fillStyle = "#2449a8";
      ctx.fillRect(0, 0, w, 108);
      for (let x = 20; x < w + 20; x += 40) {
        ctx.beginPath();
        ctx.arc(x, 108, 20, 0, Math.PI);
        ctx.fill();
      }

      // Header script title: "✦ Be the next sticker. ✦"
      ctx.fillStyle = "#ffffff";
      ctx.font = "400 54px 'Yellowtail', cursive";
      ctx.textAlign = "center";
      ctx.fillText("✦  Be the next sticker.  ✦", w * 0.5, 76);

      // Vertical dotted divider
      ctx.strokeStyle = "rgba(28, 25, 22, 0.28)";
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 8]);
      ctx.beginPath();
      ctx.moveTo(w * 0.6, 152);
      ctx.lineTo(w * 0.6, h - 42);
      ctx.stroke();
      ctx.setLineDash([]);

      // 1. All 5 real cutout vinyl logo stickers
      const logoSlots = [
        { key: "lnmiit",  x: 205, y: 196, rot: -0.03 },
        { key: "cbi",     x: 455, y: 204, rot: 0.05 },
        { key: "wecare",  x: 145, y: 342, rot: -0.05 },
        { key: "debate",  x: 315, y: 346, rot: 0.03 },
        { key: "stmarys", x: 472, y: 348, rot: -0.04 }
      ];
      logoSlots.forEach((slot) => {
        const logo = loadedLogos[slot.key];
        if (!logo) return;
        ctx.save();
        ctx.translate(slot.x, slot.y);
        ctx.rotate(slot.rot);
        ctx.drawImage(logo, -logo.width / 2, -logo.height / 2);
        ctx.restore();
      });

      // 2. Two organic non-rectangular blank white die-cut placeholder stickers
      // (a) Scalloped starburst seal sticker
      ctx.save();
      ctx.translate(168, 474);
      ctx.rotate(-0.08);
      ctx.shadowColor = "rgba(0, 0, 0, 0.16)";
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 4;
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      const pts = 12;
      for (let i = 0; i < pts * 2; i++) {
        const a = (i / (pts * 2)) * Math.PI * 2;
        const r = i % 2 === 0 ? 46 : 38;
        if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // (b) Playful wavy cloud/organic blob sticker
      ctx.save();
      ctx.translate(425, 474);
      ctx.rotate(0.06);
      ctx.shadowColor = "rgba(0, 0, 0, 0.16)";
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 4;
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(-34, 6, 26, 0, Math.PI * 2);
      ctx.arc(-6, -12, 30, 0, Math.PI * 2);
      ctx.arc(28, -4, 26, 0, Math.PI * 2);
      ctx.arc(38, 16, 20, 0, Math.PI * 2);
      ctx.arc(-8, 16, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Bottom dashed "+ YOUR LOGO HERE" sticker
      ctx.save();
      ctx.translate(290, 558);
      ctx.fillStyle = "#fbf6e8";
      ctx.beginPath();
      ctx.roundRect(-105, -34, 210, 68, 16);
      ctx.fill();
      ctx.strokeStyle = "rgba(28, 25, 22, 0.35)";
      ctx.setLineDash([6, 5]);
      ctx.lineWidth = 2;
      ctx.strokeRect(-97, -26, 194, 52);
      ctx.setLineDash([]);
      ctx.fillStyle = "#3a342e";
      ctx.font = "600 18px 'Geist Mono', monospace";
      ctx.textAlign = "center";
      ctx.fillText("+", 0, -4);
      ctx.font = "600 11px 'Geist Mono', monospace";
      ctx.fillText("YOUR LOGO HERE", 0, 16);
      ctx.restore();

      // Right side: "Say hi to me" + Icon-only die-cut Gmail, LinkedIn, and GitHub stickers
      ctx.fillStyle = "#2449a8";
      ctx.font = "400 42px 'Yellowtail', cursive";
      ctx.textAlign = "center";
      ctx.fillText("Say hi to me", 772, 206);

      // 1. Gmail icon-only die-cut sticker (top)
      ctx.save();
      ctx.translate(772, 304);
      ctx.rotate(-0.03);
      ctx.shadowColor = "rgba(0, 0, 0, 0.2)";
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 4;
      // Tight white vinyl die-cut backing
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.roundRect(-54, -42, 108, 84, 18);
      ctx.fill();
      ctx.shadowColor = "transparent";

      // Official multicolor Gmail 'M' icon
      ctx.lineWidth = 14;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.strokeStyle = "#4285f4";
      ctx.beginPath();
      ctx.moveTo(-32, 22);
      ctx.lineTo(-32, -18);
      ctx.stroke();

      ctx.strokeStyle = "#34a853";
      ctx.beginPath();
      ctx.moveTo(32, 22);
      ctx.lineTo(32, -18);
      ctx.stroke();

      ctx.strokeStyle = "#ea4335";
      ctx.beginPath();
      ctx.moveTo(-32, -18);
      ctx.lineTo(0, 8);
      ctx.stroke();

      ctx.strokeStyle = "#fbbc05";
      ctx.beginPath();
      ctx.moveTo(32, -18);
      ctx.lineTo(0, 8);
      ctx.stroke();
      ctx.restore();

      // 2. LinkedIn icon-only die-cut sticker (bottom-left)
      ctx.save();
      ctx.translate(706, 446);
      ctx.rotate(-0.05);
      ctx.shadowColor = "rgba(0, 0, 0, 0.2)";
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 4;
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.roundRect(-50, -50, 100, 100, 22);
      ctx.fill();
      ctx.shadowColor = "transparent";
      ctx.fillStyle = "#0a66c2";
      ctx.beginPath();
      ctx.roundRect(-43, -43, 86, 86, 16);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.font = "700 50px 'Geist', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("in", 0, 4);
      ctx.restore();

      // 3. GitHub circular Octocat icon-only die-cut sticker (bottom-right)
      ctx.save();
      ctx.translate(838, 446);
      ctx.rotate(0.05);
      ctx.shadowColor = "rgba(0, 0, 0, 0.2)";
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 4;
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(0, 0, 51, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowColor = "transparent";
      ctx.fillStyle = "#181717";
      ctx.beginPath();
      ctx.arc(0, 0, 44, 0, Math.PI * 2);
      ctx.fill();

      // Crisp white Octocat silhouette inside circle
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(0, -4, 21, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-18, -14);
      ctx.lineTo(-20, -28);
      ctx.lineTo(-7, -21);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(18, -14);
      ctx.lineTo(20, -28);
      ctx.lineTo(7, -21);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.roundRect(-13, 12, 26, 28, 7);
      ctx.fill();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 5.5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-11, 26);
      ctx.quadraticCurveTo(-25, 26, -28, 16);
      ctx.stroke();
      ctx.restore();

      ctx.restore();
    }

    render();

    const loadLogo = (key, src, maxW, maxH, borderPx) => {
      const img = new Image();
      img.onload = () => {
        loadedLogos[key] = stripWhiteToSticker(img, maxW, maxH, borderPx);
        render();
        if (onLoad) onLoad(c);
      };
      img.src = src;
    };
    loadLogo("lnmiit", "assets/logos/lnmiit.png", 265, 112, 9);
    loadLogo("cbi", "assets/logos/cbi.jpg", 112, 112, 8);
    loadLogo("wecare", "assets/logos/wecare.jpg", 128, 128, 7);
    loadLogo("debate", "assets/logos/debate.jpg", 136, 136, 7);
    loadLogo("stmarys", "assets/logos/stmarys.jpg", 128, 128, 7);

    return c;
  }

  function polaroid(item, index, onLoad) {
    const w = 420;
    const h = 500;
    const c = makeCanvas(w, h);
    const ctx = c.getContext("2d");

    function render(img) {
      paper(ctx, w, h, "#f8f5ee", 200 + index * 13);

      // Subtle Polaroid edge shadow/border
      ctx.strokeStyle = "rgba(26, 24, 21, 0.1)";
      ctx.lineWidth = 2;
      ctx.strokeRect(1, 1, w - 2, h - 2);

      // Inner photo area
      const px = 28;
      const py = 28;
      const pw = w - 56;
      const ph = 352;

      ctx.save();
      ctx.beginPath();
      ctx.rect(px, py, pw, ph);
      ctx.clip();

      if (img) {
        // Cover-fit real photo
        const scale = Math.max(pw / img.width, ph / img.height);
        const dw = img.width * scale;
        const dh = img.height * scale;
        ctx.drawImage(img, px + (pw - dw) / 2, py + (ph - dh) / 2, dw, dh);
      } else {
        // Warm film-style placeholder until user adds their photo
        window.Paint.landscape(ctx, px, py, pw, ph, item.accent || "#d94f3d", 70 + index * 29);
        ctx.fillStyle = "rgba(26, 24, 21, 0.24)";
        ctx.fillRect(px, py, pw, ph);
        ctx.fillStyle = "rgba(255, 250, 240, 0.85)";
        ctx.font = "500 14px 'Geist Mono', monospace";
        ctx.textAlign = "center";
        ctx.fillText("ADD YOUR PHOTO IN DATA.JS", px + pw / 2, py + ph / 2);
        ctx.textAlign = "left";
      }

      // Film corner date stamp
      ctx.fillStyle = "rgba(255, 198, 112, 0.9)";
      ctx.font = "600 14px 'Geist Mono', monospace";
      ctx.fillText(item.date || `0${index + 1}`, px + 14, py + ph - 16);
      ctx.restore();

      // Handwritten caption & curiosity note on bottom lip
      ctx.fillStyle = "#1a1815";
      ctx.font = "400 30px 'Yellowtail', cursive";
      ctx.fillText(item.caption || "", 32, 434);

      ctx.fillStyle = "#5a534a";
      ctx.font = "400 14px 'Geist', sans-serif";
      ctx.fillText(item.note || "", 32, 468);
    }

    render(null);

    if (item.image) {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        render(img);
        if (onLoad) onLoad(c);
      };
      img.src = item.image;
    }

    return c;
  }

  function heroFront(onLoad) {
    const w = 960;
    const h = 620;
    const c = makeCanvas(w, h);
    const ctx = c.getContext("2d");

    function render(img) {
      paper(ctx, w, h, "#f4efe2", 19);
      const pad = 26;
      const pw = w - pad * 2;
      const ph = h - pad * 2;

      ctx.save();
      ctx.beginPath();
      ctx.rect(pad, pad, pw, ph);
      ctx.clip();

      if (img) {
        const scale = Math.max(pw / img.width, ph / img.height);
        const dw = img.width * scale;
        const dh = img.height * scale;
        ctx.drawImage(img, pad + (pw - dw) / 2, pad + (ph - dh) / 2, dw, dh);
      } else {
        window.Paint.landscape(ctx, pad, pad, pw, ph, "#3c6e47", 14);
      }

      // Subtle warm sunlight overlay
      const sun = ctx.createLinearGradient(pad, pad, pad + pw, pad + ph);
      sun.addColorStop(0, "rgba(255, 245, 210, 0.08)");
      sun.addColorStop(1, "rgba(20, 32, 16, 0.14)");
      ctx.fillStyle = sun;
      ctx.fillRect(pad, pad, pw, ph);

      // Bold retro yellow script & display text: "Psst. CHECK THE BACK"
      ctx.save();
      ctx.translate(w * 0.48, h * 0.52);
      ctx.rotate(-0.07);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.shadowColor = "rgba(18, 28, 12, 0.5)";
      ctx.shadowBlur = 12;
      ctx.shadowOffsetY = 5;
      ctx.fillStyle = "#f2dc24";

      ctx.font = "400 108px 'Yellowtail', cursive";
      ctx.fillText("Psst.", -60, -86);

      ctx.font = "700 84px 'Shrikhand', cursive";
      ctx.fillText("CHECK", 6, 4);
      ctx.fillText("THE BACK", 16, 92);
      ctx.restore();

      ctx.restore();
    }

    render(null);
    const img = new Image();
    img.onload = () => {
      render(img);
      if (onLoad) onLoad(c);
    };
    img.src = "assets/props/park.jpg";

    return c;
  }

  function selectedWorkTitle() {
    const w = 1040;
    const h = 160;
    const c = makeCanvas(w, h);
    const ctx = c.getContext("2d");

    const letters = [
      { ch: "S", bg: "#f4f2ec", fg: "#1d3a8a", font: "700 62px 'Shrikhand', cursive", rot: -0.1, shape: "pill" },
      { ch: "e", bg: "#f5f3ed", fg: "#181818", font: "700 58px 'Fraunces', serif", rot: 0.06, shape: "rect" },
      { ch: "L", bg: "#141414", fg: "#ffffff", font: "700 62px 'Geist', sans-serif", rot: -0.05, shape: "rect" },
      { ch: "e", bg: "#f2c629", fg: "#181818", font: "400 58px 'Cherry Bomb One', cursive", rot: 0.08, shape: "circle" },
      { ch: "c", bg: "#f5f3ed", fg: "#181818", font: "400 56px 'Bungee', sans-serif", rot: -0.07, shape: "circle" },
      { ch: "T", bg: "#d93b2b", fg: "#ffffff", font: "400 58px 'Bungee', sans-serif", rot: 0.04, shape: "rect" },
      { ch: "e", bg: "#f5f3ed", fg: "#181818", font: "400 62px 'Permanent Marker', cursive", rot: -0.06, shape: "rect" },
      { ch: "d", bg: "#f5f3ed", fg: "#181818", font: "700 62px 'Abril Fatface', serif", rot: 0.07, shape: "rect" },
      { ch: " ", bg: null },
      { ch: "W", bg: "#228b3c", fg: "#ffffff", font: "400 54px 'Bungee', sans-serif", rot: -0.05, shape: "rect" },
      { ch: "O", bg: "#f5f3ed", fg: "#181818", font: "700 58px 'Fraunces', serif", rot: 0.08, shape: "circle" },
      { ch: "r", bg: "#d9432b", fg: "#ffffff", font: "700 60px 'Geist', sans-serif", rot: -0.08, shape: "rect" },
      { ch: "k", bg: "#141414", fg: "#ffffff", font: "700 62px 'Abril Fatface', serif", rot: 0.04, shape: "rect" }
    ];

    let x = 76;
    letters.forEach((l) => {
      if (!l.bg) {
        x += 34;
        return;
      }
      ctx.save();
      ctx.translate(x, 82);
      ctx.rotate(l.rot);
      ctx.shadowColor = "rgba(0,0,0,0.28)";
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 5;

      // White die-cut sticker border
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      if (l.shape === "circle") ctx.arc(0, 0, 42, 0, Math.PI * 2);
      else ctx.roundRect(-38, -46, 76, 92, 10);
      ctx.fill();

      ctx.shadowColor = "transparent";
      ctx.fillStyle = l.bg;
      ctx.beginPath();
      if (l.shape === "circle") ctx.arc(0, 0, 36, 0, Math.PI * 2);
      else ctx.roundRect(-32, -40, 64, 80, 6);
      ctx.fill();

      ctx.fillStyle = l.fg;
      ctx.font = l.font;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(l.ch, 0, 3);
      ctx.restore();

      x += 78;
    });

    return c;
  }

  window.Print = { paper, heroCard, heroFront, selectedWorkTitle, drawHeroReel, stamp, contactCard, polaroid };
})();

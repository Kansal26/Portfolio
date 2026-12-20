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
    const h = 620;
    const c = makeCanvas(w, h);
    const ctx = c.getContext("2d");

    paper(ctx, w, h, "#f4eee0", 11);

    // Postcard border & divider
    ctx.strokeStyle = "rgba(26, 24, 21, 0.14)";
    ctx.lineWidth = 2;
    ctx.strokeRect(24, 24, w - 48, h - 48);

    ctx.beginPath();
    ctx.moveTo(w * 0.56, 56);
    ctx.lineTo(w * 0.56, h - 56);
    ctx.stroke();

    // Left side: name, role, bio
    ctx.fillStyle = "#c8283a";
    ctx.font = "500 18px 'Geist Mono', monospace";
    ctx.fillText("POSTCARD · PORTFOLIO", 54, 78);

    ctx.fillStyle = "#1a1815";
    ctx.font = "700 58px 'Fraunces', serif";
    ctx.fillText(data.name, 54, 154);

    ctx.fillStyle = "#5a534a";
    ctx.font = "500 22px 'Geist', sans-serif";
    ctx.fillText(data.role, 54, 198);

    ctx.fillStyle = "#2b2723";
    ctx.font = "400 21px 'Geist', sans-serif";
    wrapText(ctx, data.bio, 54, 260, w * 0.48, 33);

    // Right side: live animated showreel frame + address lines + postmark
    ctx.strokeStyle = "rgba(26, 24, 21, 0.25)";
    ctx.setLineDash([5, 4]);
    ctx.strokeRect(w * 0.6, 54, w * 0.34, 210);
    ctx.setLineDash([]);
    drawHeroReel(ctx, 0, data);

    window.Paint.postmark(ctx, w * 0.6 + 24, 250, 34, (data.location || "INDIA").toUpperCase());

    ctx.fillStyle = "#5a534a";
    ctx.font = "400 16px 'Geist Mono', monospace";
    const lines = [
      "TO: CURIOUS VISITOR",
      "STATUS: OPEN TO WORK",
      "SCROLL TO DEAL PROJECTS ↓"
    ];
    lines.forEach((txt, i) => {
      const ly = 340 + i * 72;
      ctx.fillText(txt, w * 0.6, ly - 10);
      ctx.beginPath();
      ctx.moveTo(w * 0.6, ly);
      ctx.lineTo(w - 54, ly);
      ctx.strokeStyle = "rgba(26, 24, 21, 0.22)";
      ctx.stroke();
    });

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

  function stamp(project, index) {
    const w = 580;
    const h = 420;
    const c = makeCanvas(w, h);
    const ctx = c.getContext("2d");

    const inks = [
      { main: "#c47d24", dark: "#7a4910", paper: "#f8f2e4" },
      { main: "#2c5838", dark: "#173320", paper: "#f2f4ea" },
      { main: "#8b3363", dark: "#4f1837", paper: "#f8eff3" },
      { main: "#2c557a", dark: "#16304a", paper: "#eef3f8" }
    ];
    const ink = inks[index % inks.length];

    // Perforated horizontal postage stamp silhouette
    const pad = 14;
    ctx.save();
    paper(ctx, w, h, ink.paper, 40 + index * 19);
    ctx.globalCompositeOperation = "destination-out";
    ctx.fillStyle = "#000";
    // Trim outer margin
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

    // Inner monochrome engraved-style artwork
    const ix = 52;
    const iy = 74;
    const iw = w - 104;
    const ih = h - 148;
    ctx.save();
    ctx.beginPath();
    ctx.rect(ix, iy, iw, ih);
    ctx.clip();
    window.Paint.landscape(ctx, ix, iy, iw, ih, ink.main, 30 + index * 23);
    // Vintage engraving crosshatch & tint wash
    ctx.fillStyle = ink.paper;
    ctx.globalAlpha = 0.24;
    ctx.fillRect(ix, iy, iw, ih);
    ctx.globalAlpha = 0.14;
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
    ctx.globalAlpha = 0.55;
    window.Paint.postmark(ctx, 92, h - 108, 28, "POST");
    ctx.restore();

    return c;
  }

  function contactCard(data) {
    const w = 780;
    const h = 420;
    const c = makeCanvas(w, h);
    const ctx = c.getContext("2d");

    paper(ctx, w, h, "#f6f0e2", 99);
    ctx.strokeStyle = "#c8283a";
    ctx.lineWidth = 4;
    ctx.strokeRect(20, 20, w - 40, h - 40);

    ctx.fillStyle = "#c8283a";
    ctx.font = "600 18px 'Geist Mono', monospace";
    ctx.fillText("GET IN TOUCH", 54, 78);

    ctx.fillStyle = "#1a1815";
    ctx.font = "700 44px 'Fraunces', serif";
    ctx.fillText("Let's build something", 54, 142);

    ctx.fillStyle = "#0b57d0";
    ctx.font = "500 26px 'Geist Mono', monospace";
    ctx.fillText(data.email, 54, 214);

    ctx.fillStyle = "#5a534a";
    ctx.font = "400 20px 'Geist', sans-serif";
    ctx.fillText("Click this card to send an email, or open the minimal view.", 54, 274);

    window.Paint.postmark(ctx, w - 135, 130, 44, "HELLO");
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

      // Fun hand-scrawled yellow marker text: "Psst. CHECK THE BACK"
      ctx.save();
      ctx.translate(w * 0.49, h * 0.52);
      ctx.rotate(-0.07);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.shadowColor = "rgba(18, 28, 12, 0.5)";
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 4;
      ctx.fillStyle = "#f5df2e";

      ctx.font = "400 84px 'Permanent Marker', cursive";
      ctx.fillText("Psst.", -72, -88);
      ctx.font = "400 78px 'Permanent Marker', cursive";
      ctx.fillText("CHECK", 6, -4);
      ctx.fillText("THE BACK", 16, 82);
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

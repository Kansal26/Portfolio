(() => {
  function makeCanvas(size = 512) {
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    return c;
  }

  function addGrain(ctx, x, y, w, h, alpha = 0.08) {
    ctx.save();
    for (let i = 0; i < 900; i++) {
      const gx = x + Math.random() * w;
      const gy = y + Math.random() * h;
      ctx.fillStyle = Math.random() > 0.5 ? `rgba(255,255,255,${alpha})` : `rgba(0,0,0,${alpha})`;
      ctx.fillRect(gx, gy, 1.6, 1.6);
    }
    ctx.restore();
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
  }

  // Photorealistic top-down Vintage Rangefinder Camera (512x512)
  function paintCamera(flashing = false) {
    const c = makeCanvas(512);
    const ctx = c.getContext("2d");

    // Soft studio cast shadow
    ctx.save();
    ctx.shadowColor = "rgba(28, 6, 10, 0.45)";
    ctx.shadowBlur = 32;
    ctx.shadowOffsetX = 14;
    ctx.shadowOffsetY = 20;
    ctx.fillStyle = "#18181a";
    roundRect(ctx, 56, 134, 400, 232, 26);
    ctx.fill();
    ctx.restore();

    // Main leatherette camera body
    ctx.save();
    roundRect(ctx, 56, 134, 400, 232, 26);
    const bodyGrad = ctx.createLinearGradient(56, 134, 56, 366);
    bodyGrad.addColorStop(0, "#2c2c30");
    bodyGrad.addColorStop(0.5, "#19191c");
    bodyGrad.addColorStop(1, "#0f0f11");
    ctx.fillStyle = bodyGrad;
    ctx.fill();
    ctx.clip();
    addGrain(ctx, 56, 134, 400, 232, 0.09);
    ctx.restore();

    // Brushed silver aluminum top plate
    ctx.save();
    roundRect(ctx, 56, 134, 400, 68, [26, 26, 4, 4]);
    const silverGrad = ctx.createLinearGradient(56, 134, 456, 202);
    silverGrad.addColorStop(0, "#d8dadf");
    silverGrad.addColorStop(0.28, "#f4f5f8");
    silverGrad.addColorStop(0.55, "#b7bbc4");
    silverGrad.addColorStop(0.82, "#e8eaee");
    silverGrad.addColorStop(1, "#9ea3ad");
    ctx.fillStyle = silverGrad;
    ctx.fill();
    // Subtle bevel highlight
    ctx.strokeStyle = "rgba(255,255,255,0.75)";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    // Bottom chrome lip
    ctx.save();
    roundRect(ctx, 56, 344, 400, 22, [0, 0, 24, 24]);
    ctx.fillStyle = silverGrad;
    ctx.fill();
    ctx.restore();

    // Viewfinder glass window (left)
    ctx.save();
    roundRect(ctx, 94, 152, 54, 34, 6);
    ctx.fillStyle = "#10141c";
    ctx.fill();
    const vfGrad = ctx.createLinearGradient(94, 152, 148, 186);
    vfGrad.addColorStop(0, "rgba(120, 180, 255, 0.45)");
    vfGrad.addColorStop(0.5, "rgba(20, 30, 48, 0.85)");
    vfGrad.addColorStop(1, "rgba(190, 140, 255, 0.35)");
    ctx.fillStyle = vfGrad;
    ctx.fill();
    ctx.strokeStyle = "#6c7078";
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.restore();

    // Flash window (right)
    ctx.save();
    roundRect(ctx, 356, 150, 64, 36, 7);
    ctx.fillStyle = flashing ? "#fffdf0" : "#e9e6dc";
    ctx.fill();
    ctx.strokeStyle = "#8a8e96";
    ctx.lineWidth = 2;
    ctx.stroke();
    if (!flashing) {
      ctx.strokeStyle = "rgba(0,0,0,0.12)";
      ctx.lineWidth = 1.5;
      for (let x = 364; x < 416; x += 6) {
        ctx.beginPath();
        ctx.moveTo(x, 152);
        ctx.lineTo(x, 184);
        ctx.stroke();
      }
    }
    ctx.restore();

    // Red shutter release button (top-left)
    ctx.save();
    ctx.beginPath();
    ctx.arc(118, 126, 17, 0, Math.PI * 2);
    ctx.fillStyle = "#c8cbd2";
    ctx.fill();
    ctx.beginPath();
    ctx.arc(118, 126, 11, 0, Math.PI * 2);
    const redGrad = ctx.createRadialGradient(114, 122, 2, 118, 126, 12);
    redGrad.addColorStop(0, "#ff5c5c");
    redGrad.addColorStop(1, "#a61c24");
    ctx.fillStyle = redGrad;
    ctx.fill();
    ctx.restore();

    // Film advance dial (top-right)
    ctx.save();
    ctx.beginPath();
    ctx.arc(388, 128, 22, 0, Math.PI * 2);
    ctx.fillStyle = "#cfd2d9";
    ctx.fill();
    ctx.strokeStyle = "#7a7e86";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    // Multi-ring Optical Lens Barrel (center)
    const lx = 256, ly = 264;
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.65)";
    ctx.shadowBlur = 24;
    ctx.shadowOffsetX = 8;
    ctx.shadowOffsetY = 12;
    ctx.beginPath();
    ctx.arc(lx, ly, 102, 0, Math.PI * 2);
    ctx.fillStyle = "#18181b";
    ctx.fill();
    ctx.restore();

    // Outer chrome ring
    const ringGrad = ctx.createLinearGradient(lx - 100, ly - 100, lx + 100, ly + 100);
    ringGrad.addColorStop(0, "#f5f6f8");
    ringGrad.addColorStop(0.5, "#7d828c");
    ringGrad.addColorStop(1, "#e2e4e8");
    ctx.beginPath();
    ctx.arc(lx, ly, 100, 0, Math.PI * 2);
    ctx.fillStyle = ringGrad;
    ctx.fill();

    // Knurled matte black focus barrel
    ctx.beginPath();
    ctx.arc(lx, ly, 91, 0, Math.PI * 2);
    ctx.fillStyle = "#1c1c20";
    ctx.fill();
    ctx.save();
    ctx.translate(lx, ly);
    ctx.strokeStyle = "rgba(255,255,255,0.12)";
    ctx.lineWidth = 2;
    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 82, Math.sin(a) * 82);
      ctx.lineTo(Math.cos(a) * 90, Math.sin(a) * 90);
      ctx.stroke();
    }
    ctx.restore();

    // Inner metallic step + lens engraving ring
    ctx.beginPath();
    ctx.arc(lx, ly, 76, 0, Math.PI * 2);
    ctx.fillStyle = "#111114";
    ctx.fill();
    ctx.strokeStyle = "rgba(220,224,232,0.55)";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Multi-coated optical glass element
    const glassGrad = ctx.createRadialGradient(lx - 18, ly - 18, 6, lx, ly, 62);
    glassGrad.addColorStop(0, "#243b6b");
    glassGrad.addColorStop(0.45, "#0d1629");
    glassGrad.addColorStop(0.8, "#1b1433");
    glassGrad.addColorStop(1, "#05070c");
    ctx.beginPath();
    ctx.arc(lx, ly, 60, 0, Math.PI * 2);
    ctx.fillStyle = glassGrad;
    ctx.fill();

    // Aperture inner iris
    ctx.beginPath();
    ctx.arc(lx, ly, 24, 0, Math.PI * 2);
    ctx.fillStyle = "#040508";
    ctx.fill();

    // Curved specular glass catchlights
    ctx.fillStyle = "rgba(210, 235, 255, 0.72)";
    ctx.beginPath();
    ctx.ellipse(lx - 22, ly - 24, 15, 8, -0.65, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "rgba(180, 130, 255, 0.35)";
    ctx.beginPath();
    ctx.ellipse(lx + 24, ly + 22, 10, 5, -0.65, 0, Math.PI * 2);
    ctx.fill();

    return c;
  }

  // Photorealistic top-down Ceramic Coffee Cup & Saucer (512x512)
  function paintCoffee(level = 1) {
    const c = makeCanvas(512);
    const ctx = c.getContext("2d");
    const cx = 248, cy = 256;

    // Cast shadow
    ctx.save();
    ctx.shadowColor = "rgba(32, 6, 10, 0.42)";
    ctx.shadowBlur = 30;
    ctx.shadowOffsetX = 14;
    ctx.shadowOffsetY = 18;
    ctx.beginPath();
    ctx.arc(cx, cy, 182, 0, Math.PI * 2);
    ctx.fillStyle = "#ebe5d8";
    ctx.fill();
    ctx.restore();

    // Ceramic saucer
    const saucerGrad = ctx.createRadialGradient(cx - 48, cy - 48, 24, cx, cy, 184);
    saucerGrad.addColorStop(0, "#fdfbf5");
    saucerGrad.addColorStop(0.72, "#e8e0cf");
    saucerGrad.addColorStop(0.95, "#cfc5b2");
    saucerGrad.addColorStop(1, "#f7f3ea");
    ctx.beginPath();
    ctx.arc(cx, cy, 182, 0, Math.PI * 2);
    ctx.fillStyle = saucerGrad;
    ctx.fill();

    // Saucer inner well shadow
    ctx.beginPath();
    ctx.arc(cx, cy, 126, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(90, 76, 60, 0.16)";
    ctx.lineWidth = 5;
    ctx.stroke();

    // Cup handle (right side)
    ctx.save();
    ctx.shadowColor = "rgba(40, 24, 14, 0.3)";
    ctx.shadowBlur = 12;
    ctx.shadowOffsetX = 6;
    ctx.shadowOffsetY = 8;
    roundRect(ctx, cx + 92, cy - 22, 64, 44, 22);
    const handleGrad = ctx.createLinearGradient(cx + 92, cy - 22, cx + 92, cy + 22);
    handleGrad.addColorStop(0, "#fffdf8");
    handleGrad.addColorStop(1, "#d5cbb8");
    ctx.fillStyle = handleGrad;
    ctx.fill();
    ctx.restore();

    // Cup outer rim + shadow
    ctx.save();
    ctx.shadowColor = "rgba(35, 18, 10, 0.35)";
    ctx.shadowBlur = 18;
    ctx.shadowOffsetX = 8;
    ctx.shadowOffsetY = 10;
    ctx.beginPath();
    ctx.arc(cx, cy, 118, 0, Math.PI * 2);
    ctx.fillStyle = "#f9f6ee";
    ctx.fill();
    ctx.restore();

    // Ceramic rim highlight
    const rimGrad = ctx.createLinearGradient(cx - 118, cy - 118, cx + 118, cy + 118);
    rimGrad.addColorStop(0, "#ffffff");
    rimGrad.addColorStop(0.6, "#e8e0d0");
    rimGrad.addColorStop(1, "#cfc4b0");
    ctx.beginPath();
    ctx.arc(cx, cy, 118, 0, Math.PI * 2);
    ctx.fillStyle = rimGrad;
    ctx.fill();

    // Inner ceramic cup wall
    const innerR = 99;
    const wallGrad = ctx.createRadialGradient(cx + 14, cy + 14, 10, cx, cy, innerR);
    wallGrad.addColorStop(0, "#dcd3c2");
    wallGrad.addColorStop(1, "#bfb4a0");
    ctx.beginPath();
    ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
    ctx.fillStyle = wallGrad;
    ctx.fill();

    // Espresso + golden crema ring scaled by remaining level
    const liqR = innerR * (0.55 + level * 0.43);
    const coffeeGrad = ctx.createRadialGradient(cx - 14, cy - 14, 8, cx, cy, liqR);
    coffeeGrad.addColorStop(0, "#4a2713");
    coffeeGrad.addColorStop(0.75, "#261208");
    coffeeGrad.addColorStop(0.92, "#9c6b3e");
    coffeeGrad.addColorStop(1, "#c99863");
    ctx.beginPath();
    ctx.arc(cx, cy, liqR, 0, Math.PI * 2);
    ctx.fillStyle = coffeeGrad;
    ctx.fill();

    // Glossy liquid specular highlight
    ctx.fillStyle = "rgba(255, 248, 232, 0.28)";
    ctx.beginPath();
    ctx.ellipse(cx - liqR * 0.34, cy - liqR * 0.32, liqR * 0.28, liqR * 0.12, -0.7, 0, Math.PI * 2);
    ctx.fill();

    return c;
  }

  // Photorealistic top-down Retro Field Radio (512x512)
  function paintRadio(playing = false) {
    const c = makeCanvas(512);
    const ctx = c.getContext("2d");

    // Telescopic chrome antenna extending top-left
    ctx.save();
    ctx.strokeStyle = "#d8dce3";
    ctx.lineWidth = 6;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(96, 134);
    ctx.lineTo(42, 34);
    ctx.stroke();
    ctx.fillStyle = "#f2f4f8";
    ctx.beginPath();
    ctx.arc(42, 34, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Cast shadow
    ctx.save();
    ctx.shadowColor = "rgba(28, 6, 10, 0.44)";
    ctx.shadowBlur = 30;
    ctx.shadowOffsetX = 14;
    ctx.shadowOffsetY = 18;
    roundRect(ctx, 52, 126, 408, 256, 26);
    ctx.fillStyle = "#263b32";
    ctx.fill();
    ctx.restore();

    // Forest-green painted metal body
    const bodyGrad = ctx.createLinearGradient(52, 126, 460, 382);
    bodyGrad.addColorStop(0, "#3b594c");
    bodyGrad.addColorStop(0.5, "#284036");
    bodyGrad.addColorStop(1, "#1a2b24");
    roundRect(ctx, 52, 126, 408, 256, 26);
    ctx.fillStyle = bodyGrad;
    ctx.fill();

    // Brushed cream/aluminum front faceplate
    roundRect(ctx, 72, 146, 368, 216, 16);
    const faceGrad = ctx.createLinearGradient(72, 146, 440, 362);
    faceGrad.addColorStop(0, "#f2ece0");
    faceGrad.addColorStop(1, "#d6ccb8");
    ctx.fillStyle = faceGrad;
    ctx.fill();

    // Perforated speaker grille (left)
    roundRect(ctx, 94, 170, 194, 168, 12);
    ctx.fillStyle = "#232625";
    ctx.fill();
    ctx.fillStyle = "rgba(255, 250, 240, 0.14)";
    for (let y = 184; y <= 324; y += 12) {
      for (let x = 108; x <= 274; x += 12) {
        ctx.beginPath();
        ctx.arc(x, y, 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Illuminated tuning dial window (top-right)
    roundRect(ctx, 306, 170, 114, 64, 8);
    ctx.fillStyle = playing ? "#f7c868" : "#2f2d2a";
    ctx.fill();
    ctx.strokeStyle = "#8c8578";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Frequency ticks & red needle
    ctx.strokeStyle = playing ? "rgba(40, 24, 10, 0.65)" : "rgba(255, 250, 240, 0.35)";
    ctx.lineWidth = 1.5;
    for (let x = 318; x <= 408; x += 10) {
      ctx.beginPath();
      ctx.moveTo(x, 184);
      ctx.lineTo(x, 200);
      ctx.stroke();
    }
    ctx.strokeStyle = "#d93b3b";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(356, 176);
    ctx.lineTo(356, 228);
    ctx.stroke();

    // Metallic tuning & volume knobs (bottom-right)
    [336, 392].forEach((kx) => {
      ctx.save();
      ctx.shadowColor = "rgba(0,0,0,0.32)";
      ctx.shadowBlur = 10;
      ctx.shadowOffsetX = 4;
      ctx.shadowOffsetY = 6;
      ctx.beginPath();
      ctx.arc(kx, 296, 24, 0, Math.PI * 2);
      const kg = ctx.createRadialGradient(kx - 8, 288, 3, kx, 296, 24);
      kg.addColorStop(0, "#f5f6f8");
      kg.addColorStop(1, "#8d929b");
      ctx.fillStyle = kg;
      ctx.fill();
      ctx.restore();
      ctx.strokeStyle = "#2b2d30";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(kx, 296);
      ctx.lineTo(kx, 276);
      ctx.stroke();
    });

    return c;
  }

  // Photorealistic top-down Cotton Twill Baseball Cap (512x512)
  function paintCap() {
    const c = makeCanvas(512);
    const ctx = c.getContext("2d");
    const cx = 256, cy = 224;

    // Cast shadow
    ctx.save();
    ctx.shadowColor = "rgba(28, 6, 10, 0.42)";
    ctx.shadowBlur = 32;
    ctx.shadowOffsetX = 14;
    ctx.shadowOffsetY = 20;
    ctx.beginPath();
    ctx.ellipse(cx, cy + 128, 128, 92, 0, 0, Math.PI * 2);
    ctx.arc(cx, cy, 146, 0, Math.PI * 2);
    ctx.fillStyle = "#1f3a5f";
    ctx.fill();
    ctx.restore();

    // Curved brim/visor extending down
    ctx.save();
    const brimGrad = ctx.createLinearGradient(cx, cy + 40, cx, cy + 235);
    brimGrad.addColorStop(0, "#193152");
    brimGrad.addColorStop(0.55, "#234470");
    brimGrad.addColorStop(1, "#152945");
    ctx.beginPath();
    ctx.ellipse(cx, cy + 126, 126, 94, 0, 0, Math.PI * 2);
    ctx.fillStyle = brimGrad;
    ctx.fill();
    // Stitched arcs on brim
    ctx.strokeStyle = "rgba(255, 250, 240, 0.22)";
    ctx.setLineDash([5, 4]);
    ctx.lineWidth = 1.6;
    for (let r = 0; r < 3; r++) {
      ctx.beginPath();
      ctx.ellipse(cx, cy + 126, 114 - r * 12, 82 - r * 10, 0, 0.2, Math.PI - 0.2);
      ctx.stroke();
    }
    ctx.restore();

    // 6-panel sculpted crown
    ctx.save();
    const crownGrad = ctx.createRadialGradient(cx - 38, cy - 38, 18, cx, cy, 150);
    crownGrad.addColorStop(0, "#345b8f");
    crownGrad.addColorStop(0.65, "#213f69");
    crownGrad.addColorStop(1, "#132642");
    ctx.beginPath();
    ctx.arc(cx, cy, 146, 0, Math.PI * 2);
    ctx.fillStyle = crownGrad;
    ctx.fill();
    ctx.clip();
    addGrain(ctx, cx - 150, cy - 150, 300, 300, 0.06);

    // Panel seams + eyelets
    ctx.strokeStyle = "rgba(10, 20, 36, 0.45)";
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a) * 150, cy + Math.sin(a) * 150);
      ctx.stroke();
    }
    ctx.restore();

    // Top button
    ctx.beginPath();
    ctx.arc(cx, cy, 14, 0, Math.PI * 2);
    ctx.fillStyle = "#ece5d5";
    ctx.fill();
    ctx.strokeStyle = "rgba(0,0,0,0.25)";
    ctx.lineWidth = 2;
    ctx.stroke();

    return c;
  }

  function paintSteam() {
    const c = makeCanvas(128);
    const ctx = c.getContext("2d");
    const g = ctx.createRadialGradient(64, 64, 6, 64, 64, 58);
    g.addColorStop(0, "rgba(255, 250, 240, 0.5)");
    g.addColorStop(0.55, "rgba(255, 250, 240, 0.14)");
    g.addColorStop(1, "rgba(255, 250, 240, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    return c;
  }

  function create(scene) {
    const steamTex = scene.createTexture(paintSteam());
    const camTex = scene.createTexture(paintCamera(false));
    const camFlashTex = scene.createTexture(paintCamera(true));
    const radioOffTex = scene.createTexture(paintRadio(false));
    const radioOnTex = scene.createTexture(paintRadio(true));
    const capTex = scene.createTexture(paintCap());
    const coffeeCanvas = paintCoffee(1);
    const coffeeTex = scene.createTexture(coffeeCanvas);

    const steam = Array.from({ length: 5 }, (_, i) => ({
      t: i / 5,
      ox: (Math.random() - 0.5) * 16
    }));

    const items = [
      { id: "coffee", x: 390, y: -180, z: 10, w: 176, h: 176, r: 74, rotZ: 0.35, level: 1, targetLevel: 1, lastPainted: 1 },
      { id: "camera", x: -410, y: 310, z: 12, w: 196, h: 196, r: 82, rotZ: -0.24, flash: 0, recoil: 0 },
      { id: "radio", x: 430, y: 920, z: 12, w: 204, h: 204, r: 86, rotZ: 0.16, pulse: 0, bobPhase: 0 },
      { id: "cap", x: -390, y: 1520, z: 12, baseZ: 12, w: 188, h: 188, r: 78, rotZ: -0.32, flipped: false, flipT: 1 }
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
          if (Math.abs(p.level - p.lastPainted) > 0.04) {
            p.lastPainted = p.level;
            scene.updateTexture(coffeeTex, paintCoffee(p.level));
          }
        } else if (p.id === "camera") {
          p.flash = Math.max(0, p.flash - dt * 3.2);
          p.recoil = Math.max(0, p.recoil - dt * 6.5);
        } else if (p.id === "radio") {
          p.pulse = Math.max(0, p.pulse - dt * 3);
          if (window.Garden && window.Garden.isPlaying()) {
            p.bobPhase += dt * 7.5;
          }
        } else if (p.id === "cap") {
          p.flipT = Math.min(1, p.flipT + dt * 2.2);
          p.z = p.baseZ + Math.sin(p.flipT * Math.PI) * 90;
        }
      }
      items._gust = gust;
    }

    function draw() {
      const gust = items._gust || 0;
      for (const p of items) {
        if (p.id === "coffee") {
          scene.drawCard({ tex: coffeeTex, x: p.x, y: p.y, z: p.z, w: p.w, h: p.h, rot: p.rotZ, shadow: false });
          if (p.level > 0.25) {
            for (const s of steam) {
              const fade = Math.sin(s.t * Math.PI) * 0.42 * p.level;
              scene.drawCard({
                tex: steamTex,
                x: p.x + s.ox + Math.sin(s.t * 5 + s.ox) * 10 + gust * 18 * s.t,
                y: p.y - s.t * 36,
                z: p.z + 52 + s.t * 60,
                w: 32 + s.t * 42,
                h: 32 + s.t * 42,
                alpha: fade,
                shadow: false
              });
            }
          }
        } else if (p.id === "camera") {
          const sc = 1 - p.recoil * 0.04;
          scene.drawCard({
            tex: p.flash > 0.12 ? camFlashTex : camTex,
            x: p.x,
            y: p.y,
            z: p.z,
            w: p.w * sc,
            h: p.h * sc,
            rot: p.rotZ,
            shadow: false
          });
          if (p.flash > 0.05) {
            scene.drawCard({
              tex: steamTex,
              x: p.x + 36,
              y: p.y - 26,
              z: p.z + 40,
              w: 190 * p.flash,
              h: 190 * p.flash,
              alpha: p.flash * 0.92,
              shadow: false
            });
          }
        } else if (p.id === "radio") {
          const playing = window.Garden && window.Garden.isPlaying();
          const bob = playing ? Math.sin(p.bobPhase) * 0.02 : 0;
          const sc = 1 + p.pulse * 0.05 + bob;
          scene.drawCard({
            tex: playing ? radioOnTex : radioOffTex,
            x: p.x,
            y: p.y,
            z: p.z + (playing ? Math.abs(Math.sin(p.bobPhase)) * 3 : 0),
            w: p.w * sc,
            h: p.h * sc,
            rot: p.rotZ + (playing ? Math.sin(p.bobPhase * 0.5) * 0.025 : 0),
            shadow: false
          });
        } else if (p.id === "cap") {
          const spin = p.flipped ? Math.PI : 0;
          const ease = 1 - Math.pow(1 - p.flipT, 3);
          const rot = p.rotZ + (p.flipped ? ease * Math.PI : (1 - ease) * Math.PI);
          scene.drawCard({
            tex: capTex,
            x: p.x,
            y: p.y,
            z: p.z,
            w: p.w,
            h: p.h,
            rot,
            curl: Math.sin(p.flipT * Math.PI) * 0.4,
            shadow: false
          });
        }
      }
    }

    return { items, hit, click, update, draw };
  }

  window.Props = { create };
})();

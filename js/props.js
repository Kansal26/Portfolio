(() => {
  function makeCanvas(size = 512) {
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    return c;
  }

  function paintSteam() {
    const c = makeCanvas(128);
    const ctx = c.getContext("2d");
    const g = ctx.createRadialGradient(64, 64, 6, 64, 64, 58);
    g.addColorStop(0, "rgba(255, 250, 240, 0.52)");
    g.addColorStop(0.55, "rgba(255, 250, 240, 0.16)");
    g.addColorStop(1, "rgba(255, 250, 240, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    return c;
  }

  // Sample corner studio background color and flood-fill by color distance (crisp 768px)
  function cutoutPhoto(img) {
    const size = 768;
    const c = makeCanvas(size);
    const ctx = c.getContext("2d");
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    const scale = Math.min((size - 24) / img.width, (size - 24) / img.height);
    const dw = Math.round(img.width * scale);
    const dh = Math.round(img.height * scale);
    const ox = Math.floor((size - dw) / 2);
    const oy = Math.floor((size - dh) / 2);
    ctx.drawImage(img, ox, oy, dw, dh);

    const imgData = ctx.getImageData(0, 0, size, size);
    const d = imgData.data;

    // Sample average background RGB from the 4 corners inside the drawn image
    const samples = [
      (oy + 4) * size + (ox + 4),
      (oy + 4) * size + (ox + dw - 5),
      (oy + dh - 5) * size + (ox + 4),
      (oy + dh - 5) * size + (ox + dw - 5)
    ];
    let bgR = 0, bgG = 0, bgB = 0;
    for (const s of samples) {
      bgR += d[s * 4];
      bgG += d[s * 4 + 1];
      bgB += d[s * 4 + 2];
    }
    bgR /= 4; bgG /= 4; bgB /= 4;

    const visited = new Uint8Array(size * size);
    const queue = new Int32Array(size * size);
    let head = 0;
    let tail = 0;

    function push(idx) {
      if (!visited[idx]) {
        visited[idx] = 1;
        queue[tail++] = idx;
      }
    }

    for (let x = 0; x < size; x++) {
      push(x);
      push((size - 1) * size + x);
    }
    for (let y = 0; y < size; y++) {
      push(y * size);
      push(y * size + (size - 1));
    }

    while (head < tail) {
      const idx = queue[head++];
      const p = idx * 4;
      const a = d[p + 3];
      const dr = d[p] - bgR;
      const dg = d[p + 1] - bgG;
      const db = d[p + 2] - bgB;
      const dist = Math.hypot(dr, dg, db);
      const isPad = a === 0;

      if (isPad || dist < 38) {
        d[p + 3] = 0;
        const x = idx % size;
        const y = (idx - x) / size;
        if (x > 0) push(idx - 1);
        if (x < size - 1) push(idx + 1);
        if (y > 0) push(idx - size);
        if (y < size - 1) push(idx + size);
      } else if (dist < 62) {
        // Tight crisp anti-aliased edge
        const t = (dist - 38) / 24;
        d[p + 3] = Math.round(t * t * 255);
      }
    }

    ctx.putImageData(imgData, 0, 0);
    return c;
  }

  function create(scene) {
    const steamTex = scene.createTexture(paintSteam());
    const blank = makeCanvas(8);

    const textures = {
      coffee: scene.createTexture(blank),
      camera: scene.createTexture(blank),
      radio: scene.createTexture(blank),
      cap: scene.createTexture(blank)
    };

    const sources = {
      coffee: "assets/props/coffee.jpg",
      camera: "assets/props/camera.jpg",
      radio: "assets/props/radio.jpg",
      cap: "assets/props/cap.jpg"
    };

    Object.entries(sources).forEach(([key, url]) => {
      const img = new Image();
      img.onload = () => {
        const cut = cutoutPhoto(img);
        scene.updateTexture(textures[key], cut);
      };
      img.src = url;
    });

    const steam = Array.from({ length: 5 }, (_, i) => ({
      t: i / 5,
      ox: (Math.random() - 0.5) * 16
    }));

    const items = [
      { id: "cap", x: -480, y: -235, z: 16, baseZ: 16, w: 390, h: 390, r: 135, rotZ: -0.14, flipped: false, flipT: 1 },
      { id: "coffee", x: 385, y: -235, z: 14, w: 235, h: 235, r: 92, rotZ: 0.08, level: 1, sipPulse: 0 },
      { id: "radio", x: -345, y: 245, z: 18, w: 255, h: 255, r: 100, rotZ: -0.06, pulse: 0, bobPhase: 0 },
      { id: "camera", x: 355, y: 255, z: 18, w: 250, h: 250, r: 98, rotZ: -0.58, flash: 0, recoil: 0 }
    ];

    function hit(wx, wy) {
      for (const p of items) {
        if (Math.hypot(wx - p.x, wy - p.y) <= p.r) return p;
      }
      return null;
    }

    function click(prop) {
      if (prop.id === "coffee") {
        prop.level = prop.level <= 0.25 ? 1 : prop.level - 0.28;
        prop.sipPulse = 1;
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
          p.sipPulse = Math.max(0, p.sipPulse - dt * 4);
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
          const sc = 1 + p.sipPulse * 0.05;
          scene.drawCard({
            tex: textures.coffee,
            x: p.x,
            y: p.y,
            z: p.z + p.sipPulse * 10,
            w: p.w * sc,
            h: p.h * sc,
            rot: p.rotZ,
            shadow: true
          });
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
            tex: textures.camera,
            x: p.x,
            y: p.y,
            z: p.z,
            w: p.w * sc,
            h: p.h * sc,
            rot: p.rotZ,
            shadow: true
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
            tex: textures.radio,
            x: p.x,
            y: p.y,
            z: p.z + (playing ? Math.abs(Math.sin(p.bobPhase)) * 3 : 0),
            w: p.w * sc,
            h: p.h * sc,
            rot: p.rotZ + (playing ? Math.sin(p.bobPhase * 0.5) * 0.025 : 0),
            shadow: true
          });
        } else if (p.id === "cap") {
          const ease = 1 - Math.pow(1 - p.flipT, 3);
          const rot = p.rotZ + (p.flipped ? ease * Math.PI : (1 - ease) * Math.PI);
          scene.drawCard({
            tex: textures.cap,
            x: p.x,
            y: p.y,
            z: p.z,
            w: p.w,
            h: p.h,
            rot,
            curl: Math.sin(p.flipT * Math.PI) * 0.4,
            shadow: true
          });
        }
      }
    }

    return { items, hit, click, update, draw };
  }

  window.Props = { create };
})();

(() => {
  const canvas = document.getElementById("scene");
  const data = window.PortfolioData;
  const scene = window.Scene.create(canvas);

  if (!scene) {
    document.body.classList.add("nogl");
    return;
  }

  // Build procedural cards
  const heroBackCanvas = window.Print.heroCard(data);
  const heroCtx = heroBackCanvas.getContext("2d");
  const heroBackTex = scene.createTexture(heroBackCanvas);

  let heroFrontTex = null;
  const heroFrontCanvas = window.Print.heroFront((updated) => {
    if (heroFrontTex) scene.updateTexture(heroFrontTex, updated);
  });
  heroFrontTex = scene.createTexture(heroFrontCanvas);

  const heroCard = {
    id: "hero",
    tex: heroFrontTex,
    x: 0,
    y: 0,
    z: 90,
    baseZ: 8,
    w: 580,
    baseW: 580,
    h: 390,
    rot: -0.1,
    baseRot: -0.05,
    curl: 0.14,
    baseCurl: 0.14,
    tiltX: 0,
    tiltY: 0,
    flipped: false,
    flipAngle: 0,
    delay: 0.45
  };

  // Scattered Fallen Polaroid Pile (Opening state BEFORE the Hero Postcard)
  const scatterLayouts = [
    { x: -340, y: -150, rot: -0.26, sx: -1250, sy: -620 },
    { x: -110, y: -185, rot: 0.14,  sx: -520,  sy: -980 },
    { x: 160,  y: -155, rot: -0.11, sx: 680,   sy: -920 },
    { x: 365,  y: -110, rot: 0.24,  sx: 1320,  sy: -460 },
    { x: -310, y: 85,   rot: 0.19,  sx: -1280, sy: 540  },
    { x: -70,  y: 115,  rot: -0.15, sx: -460,  sy: 960  },
    { x: 155,  y: 95,   rot: 0.21,  sx: 640,   sy: 880  },
    { x: 350,  y: 120,  rot: -0.22, sx: 1300,  sy: 620  }
  ];

  const gallery = (data.gallery || []).map((item, i) => {
    const pos = scatterLayouts[i % scatterLayouts.length];
    const card = {
      id: item.id,
      item,
      tex: null,
      x: pos.x * 1.15,
      y: pos.y - 40,
      baseX: pos.x,
      baseY: pos.y,
      sweepX: pos.sx,
      sweepY: pos.sy,
      z: 160 + i * 18,
      hoverZ: 14 + i * 2,
      w: 245,
      h: 292,
      rot: pos.rot * 1.6,
      baseRot: pos.rot,
      curl: 0.14,
      baseCurl: 0.14,
      tiltX: 0,
      tiltY: 0,
      alpha: 1,
      delay: 0.35 + i * 0.055,
      hidden: false
    };
    const c = window.Print.polaroid(item, i, (updatedCanvas) => {
      if (card.tex) scene.updateTexture(card.tex, updatedCanvas);
    });
    card.tex = scene.createTexture(c);
    return card;
  });

  let revealed = false;
  let revealT = 0;

  // Ransom-note "SELECTED WORK" cutout sticker title
  const workTitleCard = {
    id: "work-title",
    tex: scene.createTexture(window.Print.selectedWorkTitle()),
    x: 0,
    y: 530,
    z: 10,
    w: 660,
    h: 102,
    rot: -0.01,
    curl: 0.04,
    baseCurl: 0.04,
    shadow: false
  };

  const stampPositions = [
    { x: -345, y: 745,  w: 315, h: 228, rot: -0.035 },
    { x: 0,    y: 760,  w: 335, h: 242, rot: 0.02 },
    { x: 345,  y: 745,  w: 315, h: 228, rot: -0.025 },
    { x: -195, y: 1085, w: 340, h: 246, rot: 0.03 },
    { x: 195,  y: 1105, w: 340, h: 246, rot: -0.03 }
  ];

  const stamps = data.projects.map((project, i) => {
    const pos = stampPositions[i % stampPositions.length];
    const card = {
      id: project.id,
      project,
      canvas: null,
      tex: null,
      x: 0,
      y: 780,
      baseX: pos.x,
      baseY: pos.y,
      z: 8,
      hoverZ: 8,
      w: pos.w,
      h: pos.h,
      rot: -0.18 + i * 0.08,
      baseRot: pos.rot,
      curl: 0.14,
      baseCurl: 0.14,
      tiltX: 0,
      tiltY: 0,
      hidden: false
    };
    const c = window.Print.stamp(project, i, (updated) => {
      if (card.tex) scene.updateTexture(card.tex, updated);
    });
    card.canvas = c;
    card.tex = scene.createTexture(c);
    return card;
  });

  const colour = window.Colour.create(scene);
  const colourCard = {
    id: "colour",
    tex: colour.tex,
    x: 0,
    y: 1710,
    z: 6,
    w: 620,
    h: 448,
    rot: 0.02,
    curl: 0.1,
    baseCurl: 0.1
  };

  const contactCard = {
    id: "contact",
    tex: null,
    x: 0,
    y: 2370,
    z: 8,
    w: 800,
    h: 534,
    rot: -0.012,
    curl: 0.08,
    baseCurl: 0.08
  };
  const contactCanvas = window.Print.contactCard(data, (updated) => {
    if (contactCard.tex) scene.updateTexture(contactCard.tex, updated);
  });
  contactCard.tex = scene.createTexture(contactCanvas);

  const cards = [heroCard, workTitleCard, ...stamps, colourCard, contactCard, ...gallery];
  const nature = window.Nature.create(scene);
  const butterflies = window.Butterflies.create(scene);
  const props = window.Props.create(scene);

  // Coloring bar controls
  const colourBar = document.getElementById("colour-bar");
  document.querySelectorAll(".swatch").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".swatch").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      colour.setColor(btn.dataset.color);
    });
  });
  document.getElementById("colour-clear").addEventListener("click", () => colour.clear());
  document.getElementById("colour-save").addEventListener("click", () => colour.save());

  // Pointer & Scroll state
  const pointer = { x: 0, y: 0, wx: 0, wy: 0, speed: 0, down: false, drawing: false };
  let scrollT = 0;
  let smoothT = 0;
  let scrollY = -30;
  let camY = -30;
  let lastTime = performance.now();

  const moreEl = document.getElementById("more");

  function clamp01(v) {
    return Math.min(1, Math.max(0, v));
  }

  function easeOutCubic(v) {
    return 1 - Math.pow(1 - clamp01(v), 3);
  }

  function triggerReveal() {
    if (revealed) return;
    revealed = true;
    if (moreEl) moreEl.textContent = "Scroll to explore · Click stamps & props";
    if (window.Garden) window.Garden.play("shutter", 0);
  }

  if (moreEl) {
    moreEl.addEventListener("click", triggerReveal);
  }

  function updateScroll() {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    scrollT = clamp01(window.scrollY / maxScroll);
    scrollY = -30 + scrollT * 2380;
    if (scrollT > 0.03 && !revealed) triggerReveal();
    if (moreEl) moreEl.classList.toggle("hide", revealed && scrollT > 0.06);
    if (colourBar) colourBar.classList.toggle("show", Math.abs(scrollY - colourCard.y) < 380);
  }

  window.addEventListener("scroll", updateScroll, { passive: true });
  window.addEventListener("resize", () => {
    scene.resize();
    updateScroll();
  });

  canvas.addEventListener("pointerdown", (e) => {
    pointer.down = true;
    const w = scene.screenToWorld(e.clientX, e.clientY);
    pointer.wx = w.x;
    pointer.wy = w.y;

    const hitColour = scene.hitCard(colourCard, w.x, w.y);
    if (hitColour) {
      pointer.drawing = true;
      colour.strokeTo(hitColour.u, hitColour.v);
      return;
    }

    const hitProp = props.hit(w.x, w.y);
    if (hitProp) {
      props.click(hitProp);
      return;
    }

    // Click Hero Postcard to flip between "Psst. CHECK THE BACK" front and bio back
    if (revealed && scene.hitCard(heroCard, w.x, w.y)) {
      heroCard.flipped = !heroCard.flipped;
      return;
    }

    // Clicking any scattered Polaroid sweeps the pile away to reveal the Hero Postcard
    if (!revealed) {
      for (let i = gallery.length - 1; i >= 0; i--) {
        if (scene.hitCard(gallery[i], w.x, w.y)) {
          triggerReveal();
          return;
        }
      }
      triggerReveal();
      return;
    }

    for (const s of stamps) {
      if (scene.hitCard(s, w.x, w.y)) {
        const pt = scene.worldToScreen(s.x, s.y, s.z);
        window.Case.open(
          s.project,
          s.canvas,
          { x: pt.x, y: pt.y, w: s.w * pt.scale, h: s.h * pt.scale },
          () => { s.hidden = true; },
          () => { s.hidden = false; }
        );
        return;
      }
    }

    const hitContact = scene.hitCard(contactCard, w.x, w.y);
    if (hitContact) {
      if (hitContact.u > 0.62) {
        if (hitContact.v < 0.56) {
          window.location.href = `mailto:${data.email}`;
        } else {
          // Bottom-left: LinkedIn, Bottom-right: GitHub
          const link = hitContact.u < 0.8 ? data.links[2] : data.links[1];
          if (link) window.open(link.href, "_blank", "noreferrer");
        }
      } else {
        window.location.href = `mailto:${data.email}`;
      }
    }
  });

  window.addEventListener("pointermove", (e) => {
    const dx = e.clientX - pointer.x;
    const dy = e.clientY - pointer.y;
    pointer.speed = Math.hypot(dx, dy) * 20;
    pointer.x = e.clientX;
    pointer.y = e.clientY;

    const w = scene.screenToWorld(e.clientX, e.clientY);
    pointer.wx = w.x;
    pointer.wy = w.y;

    if (pointer.drawing) {
      const hitColour = scene.hitCard(colourCard, w.x, w.y);
      if (hitColour) colour.strokeTo(hitColour.u, hitColour.v);
      return;
    }

    // Subtle cloth drag when moving pointer
    scene.state.dragPos[0] = w.x;
    scene.state.dragPos[1] = w.y;
    scene.state.dragVec[0] += (dx * 0.9 - scene.state.dragVec[0]) * 0.25;
    scene.state.dragVec[1] += (dy * 0.9 - scene.state.dragVec[1]) * 0.25;

    // Hover feedback for gallery Polaroids, stamps & props
    let hovering = false;
    for (const g of gallery) {
      const h = scene.hitCard(g, w.x, w.y);
      if (h) {
        hovering = true;
        g.hoverZ = 28;
        g.tiltY = (h.u - 0.5) * 0.2;
        g.tiltX = (h.v - 0.5) * 0.2;
      } else {
        g.hoverZ = 8;
        g.tiltX *= 0.85;
        g.tiltY *= 0.85;
      }
    }
    for (const s of stamps) {
      const h = scene.hitCard(s, w.x, w.y);
      if (h) {
        hovering = true;
        s.hoverZ = 24;
        s.tiltY = (h.u - 0.5) * 0.18;
        s.tiltX = (h.v - 0.5) * 0.18;
      } else {
        s.hoverZ = 8;
        s.tiltX *= 0.85;
        s.tiltY *= 0.85;
      }
    }
    if (!hovering && (props.hit(w.x, w.y) || scene.hitCard(contactCard, w.x, w.y))) {
      hovering = true;
    }
    canvas.style.cursor = pointer.drawing ? "crosshair" : hovering ? "pointer" : "default";
  });

  window.addEventListener("pointerup", () => {
    pointer.down = false;
    if (pointer.drawing) {
      pointer.drawing = false;
      colour.endStroke();
    }
  });

  const startTime = performance.now();
  let lastReelUpdate = 0;

  function frame(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    const elapsed = (now - startTime) * 0.001;
    const time = now * 0.001;
    const gust = 0.5 + 0.5 * Math.sin(time * 0.42) * Math.cos(time * 0.19);

    // Smooth scroll progress
    smoothT += (scrollT - smoothT) * Math.min(1, dt * 8);
    camY = -30 + smoothT * 2380;

    if (revealed) {
      revealT = Math.min(1, revealT + dt * 1.45);
    }
    const revEase = easeOutCubic(revealT);

    // Dynamic camera zoom across acts (zoomed in on hero & coloring sheet, wide on projects)
    const baseZoom = Math.min(1, Math.max(0.58, window.innerWidth / 1180));
    const heroFocus = (1 - easeOutCubic(smoothT / 0.22)) * revEase;
    const colourFocus = 1 - clamp01(Math.abs(smoothT - 0.73) / 0.18);
    scene.state.zoom = baseZoom * (1 + heroFocus * 0.08 + colourFocus * 0.06);
    scene.state.camX = Math.sin(time * 0.25) * 6;
    scene.state.camY = camY;

    // Decay cloth drag
    scene.state.dragVec[0] *= Math.pow(0.08, dt);
    scene.state.dragVec[1] *= Math.pow(0.08, dt);
    pointer.speed *= Math.pow(0.05, dt);

    // Act 0: Scattered Fallen Polaroids -> radial sweep away on click
    for (let i = 0; i < gallery.length; i++) {
      const g = gallery[i];
      if (!revealed) {
        if (elapsed > g.delay) {
          g.x += (g.baseX - g.x) * Math.min(1, dt * 8);
          g.y += (g.baseY - g.y) * Math.min(1, dt * 8);
          g.z += (g.hoverZ - g.z) * Math.min(1, dt * 9);
          g.rot += (g.baseRot - g.rot) * Math.min(1, dt * 8);
        }
      } else {
        const sweep = easeOutCubic(clamp01((revealT - i * 0.03) / 0.72));
        g.x = g.baseX + (g.sweepX - g.baseX) * sweep;
        g.y = g.baseY + (g.sweepY - g.baseY) * sweep;
        g.z = g.hoverZ + Math.sin(sweep * Math.PI) * 140;
        g.rot = g.baseRot + (i % 2 === 0 ? -0.9 : 0.9) * sweep;
        g.alpha = 1 - sweep;
        g.hidden = sweep >= 0.99;
      }
    }

    // Smooth flip animation for Hero Postcard (Front park <-> Back details)
    const targetFlip = heroCard.flipped ? Math.PI : 0;
    heroCard.flipAngle += (targetFlip - heroCard.flipAngle) * Math.min(1, dt * 10);
    const cosFlip = Math.cos(heroCard.flipAngle);
    heroCard.tex = cosFlip >= 0 ? heroFrontTex : heroBackTex;
    heroCard.w = heroCard.baseW * Math.max(0.04, Math.abs(cosFlip));
    const flipLift = Math.sin(heroCard.flipAngle) * 70;

    // Act 1: Hero postcard reveals after sweep, then lifts & sweeps away on scroll into projects
    const heroExit = easeOutCubic(smoothT / 0.24);
    heroCard.hidden = !revealed;
    heroCard.alpha = revEase;
    const heroTargetZ = (1 - revEase) * 140 + heroCard.baseZ + flipLift + heroExit * 95;
    const heroTargetY = -10 + (1 - revEase) * 40 - heroExit * 130;
    const heroTargetX = -heroExit * 90;
    const heroTargetRot = heroCard.baseRot + (1 - revEase) * 0.08 - heroExit * 0.12;
    heroCard.x += (heroTargetX - heroCard.x) * Math.min(1, dt * 9);
    heroCard.y += (heroTargetY - heroCard.y) * Math.min(1, dt * 9);
    heroCard.z += (heroTargetZ - heroCard.z) * Math.min(1, dt * 9);
    heroCard.rot += (heroTargetRot - heroCard.rot) * Math.min(1, dt * 9);
    heroCard.tiltX = heroExit * 0.22;

    // Act 2: Deal/fan out project stamps from a stacked deck
    for (let i = 0; i < stamps.length; i++) {
      const s = stamps[i];
      const dealStart = 0.08 + i * 0.055;
      const deal = easeOutCubic((smoothT - dealStart) / 0.22);
      const deckX = 0;
      const deckY = 760 + i * 10;
      const tx = deckX + (s.baseX - deckX) * deal;
      const ty = deckY + (s.baseY - deckY) * deal;
      const tz = s.hoverZ + Math.sin(deal * Math.PI) * 54 + (1 - deal) * (12 + i * 6);
      const trot = (-0.16 + i * 0.07) * (1 - deal) + s.baseRot * deal;

      s.x += (tx - s.x) * Math.min(1, dt * 10);
      s.y += (ty - s.y) * Math.min(1, dt * 10);
      s.z += (tz - s.z) * Math.min(1, dt * 10);
      s.rot += (trot - s.rot) * Math.min(1, dt * 10);
    }

    // Act 4: Contact card glides in smoothly near bottom
    const contactIn = easeOutCubic((smoothT - 0.76) / 0.2);
    const contactTargetX = (1 - contactIn) * 160;
    const contactTargetRot = -0.02 + (1 - contactIn) * 0.14;
    contactCard.x += (contactTargetX - contactCard.x) * Math.min(1, dt * 8);
    contactCard.rot += (contactTargetRot - contactCard.rot) * Math.min(1, dt * 8);

    // Gentle wind-driven page curl flutter across all paper cards
    for (let i = 0; i < cards.length; i++) {
      const c = cards[i];
      const flutter = Math.sin(time * 1.4 + i * 1.3) * 0.045 * (0.4 + gust);
      c.curl = (c.baseCurl || 0.12) + flutter;
    }

    nature.update(dt, gust, pointer);
    butterflies.update(dt, time, cards, pointer);
    props.update(dt, gust);

    // Render scene
    scene.drawMat(time, gust);
    for (const c of cards) scene.drawCard(c);
    nature.draw();
    props.draw();
    butterflies.draw();

    requestAnimationFrame(frame);
  }

  updateScroll();
  requestAnimationFrame(frame);

  // Reveal scene & dismiss loader
  setTimeout(() => {
    document.body.classList.add("on");
  }, 450);

  window.picnic = { scene, cards, stamps, props, butterflies, nature };
})();

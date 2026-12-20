(() => {
  const canvas = document.getElementById("scene");
  const data = window.PortfolioData;
  const scene = window.Scene.create(canvas);

  if (!scene) {
    document.body.classList.add("nogl");
    return;
  }

  // Build procedural cards
  const heroCanvas = window.Print.heroCard(data);
  const heroCtx = heroCanvas.getContext("2d");
  const heroCard = {
    id: "hero",
    tex: scene.createTexture(heroCanvas),
    x: 0,
    y: -30,
    z: 90,
    baseZ: 6,
    w: 720,
    h: 465,
    rot: -0.09,
    baseRot: -0.025,
    curl: 0.14,
    baseCurl: 0.14,
    tiltX: 0,
    tiltY: 0,
    delay: 0.45
  };

  // Personal Polaroid Gallery (Act 2: right after Hero)
  const galleryPositions = [
    { x: -330, y: 560, rot: -0.14 },
    { x: -110, y: 520, rot: -0.04 },
    { x: 115, y: 540, rot: 0.05 },
    { x: 335, y: 585, rot: 0.13 }
  ];

  const gallery = (data.gallery || []).map((item, i) => {
    const pos = galleryPositions[i % galleryPositions.length];
    const card = {
      id: item.id,
      item,
      tex: null,
      x: 0,
      y: 540,
      baseX: pos.x,
      baseY: pos.y,
      z: 8,
      hoverZ: 8,
      w: 255,
      h: 304,
      rot: -0.08 + i * 0.05,
      baseRot: pos.rot,
      curl: 0.12,
      baseCurl: 0.12,
      tiltX: 0,
      tiltY: 0
    };
    const c = window.Print.polaroid(item, i, (updatedCanvas) => {
      if (card.tex) scene.updateTexture(card.tex, updatedCanvas);
    });
    card.tex = scene.createTexture(c);
    return card;
  });

  let focusedPhoto = null;

  const stampPositions = [
    { x: -240, y: 1180, rot: -0.06 },
    { x: 230, y: 1250, rot: 0.05 },
    { x: -220, y: 1730, rot: 0.04 },
    { x: 245, y: 1790, rot: -0.05 }
  ];

  const stamps = data.projects.map((project, i) => {
    const c = window.Print.stamp(project, i);
    const pos = stampPositions[i % stampPositions.length];
    return {
      id: project.id,
      project,
      canvas: c,
      tex: scene.createTexture(c),
      x: 0,
      y: 1420,
      baseX: pos.x,
      baseY: pos.y,
      z: 8,
      hoverZ: 8,
      w: 310,
      h: 380,
      rot: -0.18 + i * 0.08,
      baseRot: pos.rot,
      curl: 0.16,
      baseCurl: 0.16,
      tiltX: 0,
      tiltY: 0,
      hidden: false
    };
  });

  const colour = window.Colour.create(scene);
  const colourCard = {
    id: "colour",
    tex: colour.tex,
    x: 0,
    y: 2360,
    z: 6,
    w: 620,
    h: 448,
    rot: 0.02,
    curl: 0.1,
    baseCurl: 0.1
  };

  const contactCanvas = window.Print.contactCard(data);
  const contactCard = {
    id: "contact",
    tex: scene.createTexture(contactCanvas),
    x: 0,
    y: 2960,
    z: 8,
    w: 580,
    h: 312,
    rot: -0.02,
    curl: 0.14,
    baseCurl: 0.14
  };

  const cards = [heroCard, ...gallery, ...stamps, colourCard, contactCard];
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

  function updateScroll() {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    scrollT = clamp01(window.scrollY / maxScroll);
    scrollY = -30 + scrollT * 3020;
    if (moreEl) moreEl.classList.toggle("hide", scrollT > 0.05);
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

    // Click a Polaroid photo to bring it front-and-center (or release it)
    for (let i = gallery.length - 1; i >= 0; i--) {
      const g = gallery[i];
      if (scene.hitCard(g, w.x, w.y)) {
        focusedPhoto = focusedPhoto === g ? null : g;
        return;
      }
    }
    if (focusedPhoto) {
      focusedPhoto = null;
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

    if (scene.hitCard(contactCard, w.x, w.y)) {
      window.location.href = `mailto:${data.email}`;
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
    camY = -30 + smoothT * 3020;

    // Dynamic camera zoom across acts (zoomed in on hero & coloring sheet, wide on gallery/projects)
    const baseZoom = Math.min(1, Math.max(0.58, window.innerWidth / 1180));
    const heroFocus = 1 - easeOutCubic(smoothT / 0.16);
    const colourFocus = 1 - clamp01(Math.abs(smoothT - 0.78) / 0.14);
    scene.state.zoom = baseZoom * (1 + heroFocus * 0.09 + colourFocus * 0.06);
    scene.state.camX = Math.sin(time * 0.25) * 6;
    scene.state.camY = camY;

    // Decay cloth drag
    scene.state.dragVec[0] *= Math.pow(0.08, dt);
    scene.state.dragVec[1] *= Math.pow(0.08, dt);
    pointer.speed *= Math.pow(0.05, dt);

    // Live animated showreel inside hero postcard (throttled to ~24fps when visible)
    if (smoothT < 0.28 && now - lastReelUpdate > 42) {
      lastReelUpdate = now;
      window.Print.drawHeroReel(heroCtx, time, data);
      scene.updateTexture(heroCard.tex, heroCanvas);
    }

    // Act 1: Hero postcard drop-in, then lift & sweep away on scroll into gallery
    const heroExit = easeOutCubic(smoothT / 0.18);
    const heroTargetZ = (elapsed > heroCard.delay ? heroCard.baseZ : 90) + heroExit * 95;
    const heroTargetY = -30 - heroExit * 130;
    const heroTargetX = -heroExit * 90;
    const heroTargetRot = (elapsed > heroCard.delay ? heroCard.baseRot : -0.09) - heroExit * 0.12;
    heroCard.x += (heroTargetX - heroCard.x) * Math.min(1, dt * 9);
    heroCard.y += (heroTargetY - heroCard.y) * Math.min(1, dt * 9);
    heroCard.z += (heroTargetZ - heroCard.z) * Math.min(1, dt * 8);
    heroCard.rot += (heroTargetRot - heroCard.rot) * Math.min(1, dt * 8);
    heroCard.tiltX = heroExit * 0.22;

    // Act 2: Personal Polaroid Gallery fans out from a neat stack
    for (let i = 0; i < gallery.length; i++) {
      const g = gallery[i];
      if (focusedPhoto === g) {
        g.x += (0 - g.x) * Math.min(1, dt * 10);
        g.y += (camY - g.y) * Math.min(1, dt * 10);
        g.z += (260 - g.z) * Math.min(1, dt * 10);
        g.rot += (0 - g.rot) * Math.min(1, dt * 10);
        continue;
      }
      const fanStart = 0.04 + i * 0.03;
      const fan = easeOutCubic((smoothT - fanStart) / 0.16);
      const tx = g.baseX * fan;
      const ty = 540 + (g.baseY - 540) * fan;
      const tz = g.hoverZ + Math.sin(fan * Math.PI) * 42 + (1 - fan) * (6 + i * 4);
      const trot = (-0.06 + i * 0.04) * (1 - fan) + g.baseRot * fan;
      g.x += (tx - g.x) * Math.min(1, dt * 10);
      g.y += (ty - g.y) * Math.min(1, dt * 10);
      g.z += (tz - g.z) * Math.min(1, dt * 10);
      g.rot += (trot - g.rot) * Math.min(1, dt * 10);
    }

    // Act 3: Deal/fan out project stamps from a stacked deck
    for (let i = 0; i < stamps.length; i++) {
      const s = stamps[i];
      const dealStart = 0.28 + i * 0.045;
      const deal = easeOutCubic((smoothT - dealStart) / 0.18);
      const deckX = 0;
      const deckY = 1420 + i * 10;
      const tx = deckX + (s.baseX - deckX) * deal;
      const ty = deckY + (s.baseY - deckY) * deal;
      const tz = s.hoverZ + Math.sin(deal * Math.PI) * 54 + (1 - deal) * (12 + i * 6);
      const trot = (-0.16 + i * 0.07) * (1 - deal) + s.baseRot * deal;

      s.x += (tx - s.x) * Math.min(1, dt * 10);
      s.y += (ty - s.y) * Math.min(1, dt * 10);
      s.z += (tz - s.z) * Math.min(1, dt * 10);
      s.rot += (trot - s.rot) * Math.min(1, dt * 10);
    }

    // Act 5: Contact card glides in smoothly near bottom
    const contactIn = easeOutCubic((smoothT - 0.8) / 0.18);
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
    for (const c of cards) {
      if (c !== focusedPhoto) scene.drawCard(c);
    }
    nature.draw();
    props.draw();
    butterflies.draw();
    if (focusedPhoto) scene.drawCard(focusedPhoto);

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

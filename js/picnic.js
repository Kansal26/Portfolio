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
  const heroCard = {
    id: "hero",
    tex: scene.createTexture(heroCanvas),
    x: 0,
    y: -30,
    z: 6,
    w: 720,
    h: 465,
    rot: -0.025,
    curl: 0.14
  };

  const stampPositions = [
    { x: -240, y: 540, rot: -0.06 },
    { x: 230, y: 610, rot: 0.05 },
    { x: -220, y: 1090, rot: 0.04 },
    { x: 245, y: 1150, rot: -0.05 }
  ];

  const stamps = data.projects.map((project, i) => {
    const c = window.Print.stamp(project, i);
    const pos = stampPositions[i % stampPositions.length];
    return {
      id: project.id,
      project,
      canvas: c,
      tex: scene.createTexture(c),
      x: pos.x,
      y: pos.y,
      z: 8,
      targetZ: 8,
      w: 310,
      h: 380,
      rot: pos.rot,
      curl: 0.16,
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
    y: 1710,
    z: 6,
    w: 620,
    h: 448,
    rot: 0.02,
    curl: 0.1
  };

  const contactCanvas = window.Print.contactCard(data);
  const contactCard = {
    id: "contact",
    tex: scene.createTexture(contactCanvas),
    x: 0,
    y: 2310,
    z: 8,
    w: 580,
    h: 312,
    rot: -0.02,
    curl: 0.14
  };

  const cards = [heroCard, ...stamps, colourCard, contactCard];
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
  let scrollY = 0;
  let camY = -30;
  let lastTime = performance.now();

  const moreEl = document.getElementById("more");

  function updateScroll() {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const t = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    scrollY = -30 + t * 2380;
    if (moreEl) moreEl.classList.toggle("hide", t > 0.06);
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

    // Hover feedback for stamps & props
    let hovering = false;
    for (const s of stamps) {
      const h = scene.hitCard(s, w.x, w.y);
      if (h) {
        hovering = true;
        s.targetZ = 24;
        s.tiltY = (h.u - 0.5) * 0.18;
        s.tiltX = (h.v - 0.5) * 0.18;
      } else {
        s.targetZ = 8;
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

  function frame(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    const time = now * 0.001;
    const gust = 0.5 + 0.5 * Math.sin(time * 0.42) * Math.cos(time * 0.19);

    // Smooth camera follow + responsive zoom
    camY += (scrollY - camY) * Math.min(1, dt * 8);
    scene.state.camX = Math.sin(time * 0.25) * 6;
    scene.state.camY = camY;
    scene.state.zoom = Math.min(1, Math.max(0.58, window.innerWidth / 1180));

    // Decay cloth drag
    scene.state.dragVec[0] *= Math.pow(0.08, dt);
    scene.state.dragVec[1] *= Math.pow(0.08, dt);
    pointer.speed *= Math.pow(0.05, dt);

    for (const s of stamps) {
      s.z += (s.targetZ - s.z) * Math.min(1, dt * 10);
    }

    nature.update(dt, gust, pointer);
    butterflies.update(dt, time, cards, pointer);
    props.update(dt);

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

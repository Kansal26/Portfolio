(() => {
  const overlay = document.getElementById("case");
  const frame = document.getElementById("case-frame");
  const fly = document.getElementById("fly");
  let activeId = null;

  function open(project, stampCanvas, rect, onHide, onRestore) {
    if (activeId) return;
    activeId = project.id;

    document.body.classList.add("case");
    overlay.classList.add("open");
    overlay.setAttribute("aria-hidden", "false");

    // Spawn flying stamp clone
    fly.innerHTML = "";
    const clone = document.createElement("canvas");
    clone.width = stampCanvas.width;
    clone.height = stampCanvas.height;
    clone.style.width = "100%";
    clone.style.height = "100%";
    clone.getContext("2d").drawImage(stampCanvas, 0, 0);
    fly.appendChild(clone);

    fly.style.display = "block";
    fly.style.left = `${rect.x - rect.w / 2}px`;
    fly.style.top = `${rect.y - rect.h / 2}px`;
    fly.style.width = `${rect.w}px`;
    fly.style.height = `${rect.h}px`;

    if (onHide) onHide();

    // Lift and arc stamp toward top-center letter slot
    const targetX = window.innerWidth * 0.5 - rect.x;
    const targetY = Math.max(96, window.innerHeight * 0.16) - rect.y;

    const anim = fly.animate(
      [
        { transform: "translate(0px, 0px) scale(1) rotate(0deg)" },
        { transform: `translate(${targetX * 0.45}px, ${Math.min(0, targetY) - 65}px) scale(1.06) rotate(-4deg)`, offset: 0.45 },
        { transform: `translate(${targetX}px, ${targetY}px) scale(0.72) rotate(0deg)`, opacity: 0.95 }
      ],
      { duration: 680, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" }
    );

    frame.src = `work/index.html?id=${encodeURIComponent(project.id)}&embed=1`;
    requestAnimationFrame(() => overlay.classList.add("in"));

    anim.onfinish = () => {
      fly.style.display = "none";
    };

    try {
      history.pushState({ work: project.id }, "", `?work=${encodeURIComponent(project.id)}`);
    } catch (_) {}

    window._restoreActiveStamp = onRestore;
  }

  function close() {
    if (!activeId) return;
    activeId = null;
    overlay.classList.remove("in");
    document.body.classList.remove("case");
    setTimeout(() => {
      overlay.classList.remove("open");
      overlay.setAttribute("aria-hidden", "true");
      frame.src = "about:blank";
      if (window._restoreActiveStamp) {
        window._restoreActiveStamp();
        window._restoreActiveStamp = null;
      }
    }, 520);
  }

  window.addEventListener("message", (e) => {
    if (e.data === "close-case") {
      if (location.search.includes("work=")) {
        history.back();
      } else {
        close();
      }
    }
  });

  window.addEventListener("popstate", () => {
    if (!location.search.includes("work=")) {
      close();
    }
  });

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && activeId) {
      if (location.search.includes("work=")) history.back();
      else close();
    }
  });

  window.Case = { open, close };
})();

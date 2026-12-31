export function createCursorController() {
  const el = document.getElementById("cursor");
  if (!el || !window.matchMedia("(pointer: fine)").matches) {
    return { setDragging: () => {} };
  }

  let tx = window.innerWidth * 0.5;
  let ty = window.innerHeight * 0.5;
  let px = tx;
  let py = ty;
  let isDragging = false;
  let isVisible = false;

  let hoverState = ""; // "", "view", "swipe", "btn"

  function updateClass() {
    el.classList.toggle("visible", isVisible);
    el.classList.toggle("view", !isDragging && hoverState === "view");
    el.classList.toggle("swipe", isDragging || hoverState === "swipe");
    el.classList.toggle("btn", !isDragging && hoverState === "btn");
  }

  function detectTarget(target) {
    if (!target || typeof target.closest !== "function") {
      return "swipe";
    }
    if (target.closest("button, a, .bag-drawer, .hud, .rail, .tabs")) {
      return "btn";
    }
    if (target.closest(".card")) {
      return "view";
    }
    return "swipe";
  }

  window.addEventListener(
    "pointermove",
    (e) => {
      tx = e.clientX;
      ty = e.clientY;
      if (!isVisible) {
        px = tx;
        py = ty;
        isVisible = true;
      }
      hoverState = detectTarget(e.target);
      updateClass();
    },
    { passive: true }
  );

  window.addEventListener("pointerdown", () => {
    el.classList.add("down");
  });

  window.addEventListener("pointerup", () => {
    el.classList.remove("down");
  });

  document.addEventListener("mouseleave", () => {
    isVisible = false;
    updateClass();
  });

  function tick() {
    px += (tx - px) * 0.22;
    py += (ty - py) * 0.22;
    el.style.transform = `translate3d(${px}px, ${py}px, 0)`;
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  return {
    setDragging(val) {
      isDragging = val;
      updateClass();
    },
  };
}

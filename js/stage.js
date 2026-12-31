import {
  BAGS,
  TABS,
  XS_DESKTOP,
  XS_PHONE,
  CARD_COUNT,
  mod,
  formatPrice,
} from "./data.js";
import { ICONS } from "./icons.js";

export function createStageController({ hud, reveal, cursor, reducedMotion }) {
  const boutique = document.getElementById("boutique");
  const ghost = document.getElementById("ghost");
  const ghostLetters = Array.from(ghost.querySelectorAll("span"));
  const stage = document.getElementById("stage");
  const arc = document.getElementById("arc");
  const navPrev = document.getElementById("navPrev");
  const navNext = document.getElementById("navNext");
  const tabsEl = document.getElementById("tabs");
  const tabPill = document.getElementById("tabPill");

  navPrev.innerHTML = ICONS.chevronLeft;
  navNext.innerHTML = ICONS.chevronRight;

  // Build 10 cards (2 copies of the 5 bags)
  const cards = [];
  for (let i = 0; i < CARD_COUNT; i++) {
    const bag = BAGS[i % BAGS.length];
    const card = document.createElement("div");
    card.className = "card glass";
    card.dataset.index = String(i);
    card.innerHTML = `
      <div class="card-img" style="background-image:url('${bag.img}')"></div>
      <div class="card-title">${bag.name}</div>
      <div class="card-price">${formatPrice(bag.price)}</div>
      <div class="sheen" aria-hidden="true"></div>
    `;

    const sheen = card.querySelector(".sheen");
    if (!reducedMotion) {
      card.addEventListener("pointerenter", () => {
        sheen.classList.remove("run");
        // Restart CSS animation
        void sheen.offsetWidth;
        sheen.classList.add("run");
      });
    }

    arc.appendChild(card);
    cards.push({ el: card, seed: i * 1.73 + 0.4 });
  }

  // Build bottom category pill dock
  const tabButtons = [];
  let activeTabIdx = 0;

  function moveTabPill(index) {
    const btn = tabButtons[index];
    if (!btn) return;
    tabPill.style.width = `${btn.offsetWidth}px`;
    tabPill.style.transform = `translateX(${btn.offsetLeft}px)`;
  }

  TABS.forEach((label, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "tab-btn" + (idx === 0 ? " active" : "");
    btn.textContent = label;
    btn.addEventListener("click", () => {
      if (idx === activeTabIdx) return;
      activeTabIdx = idx;
      tabButtons.forEach((b, i) => b.classList.toggle("active", i === idx));
      moveTabPill(idx);
      target += 5; // Full 3D arc lap
    });
    tabsEl.appendChild(btn);
    tabButtons.push(btn);
  });

  // State
  let W = window.innerWidth;
  let H = window.innerHeight;
  let isPhone = W < 768;
  let CW = isPhone ? Math.min(W * 0.3, 170) : Math.min(W * 0.148, H * 0.33);

  function updateMetrics() {
    W = window.innerWidth;
    H = window.innerHeight;
    isPhone = W < 768;
    CW = isPhone ? Math.min(W * 0.3, 170) : Math.min(W * 0.148, H * 0.33);
    document.documentElement.style.setProperty("--CW", `${CW}px`);
    moveTabPill(activeTabIdx);
  }
  updateMetrics();
  window.addEventListener("resize", updateMetrics);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => moveTabPill(activeTabIdx));
  }

  function getXS() {
    const ratios = isPhone ? XS_PHONE : XS_DESKTOP;
    return ratios.map((r) => r * W);
  }

  function xAt(a, XS) {
    const clamped = Math.max(0, Math.min(XS.length - 1, a));
    const idx = Math.floor(clamped);
    const frac = clamped - idx;
    const x0 = XS[idx];
    const x1 = XS[Math.min(idx + 1, XS.length - 1)];
    return x0 + (x1 - x0) * frac;
  }

  let pos = 0;
  let target = 0;
  let displayedBagIdx = -1;
  let intro = reducedMotion ? 1 : 0;

  let mx = 0; // target pointer offset [-.5, .5]
  let my = 0;
  let sx = 0; // smoothed pointer offset
  let sy = 0;

  let dragging = false;
  let dragStartX = 0;
  let dragStartPos = 0;
  let lastX = 0;
  let lastT = 0;
  let velocity = 0; // px/ms
  let downCard = null;
  let maxMove = 0;

  let wheelAccum = 0;
  let lastWheelStep = 0;

  window.addEventListener(
    "pointermove",
    (e) => {
      mx = e.clientX / W - 0.5;
      my = e.clientY / H - 0.5;
    },
    { passive: true }
  );

  stage.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    dragging = true;
    cursor.setDragging(true);
    dragStartX = e.clientX;
    dragStartPos = pos;
    lastX = e.clientX;
    lastT = performance.now();
    velocity = 0;
    maxMove = 0;
    downCard = e.target.closest(".card");
    stage.setPointerCapture(e.pointerId);
  });

  stage.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const now = performance.now();
    const dx = e.clientX - dragStartX;
    maxMove = Math.max(maxMove, Math.abs(dx));

    const XS = getXS();
    pos = dragStartPos - dx / Math.max(1, XS[1]);

    const dt = now - lastT;
    if (dt > 0) {
      velocity = (e.clientX - lastX) / dt;
    }
    lastX = e.clientX;
    lastT = now;
  });

  function endDrag() {
    if (!dragging) return;
    dragging = false;
    cursor.setDragging(false);

    if (maxMove < 6 && downCard) {
      const idx = Number(downCard.dataset.index);
      const u = mod(idx - pos + 5, CARD_COUNT) - 5;
      target = Math.round(pos + u);
    } else {
      target = Math.round(pos - velocity * 3.2);
    }
    downCard = null;
  }

  stage.addEventListener("pointerup", endDrag);
  stage.addEventListener("pointercancel", endDrag);

  window.addEventListener(
    "wheel",
    (e) => {
      if (e.target.closest(".bag-drawer")) return;
      const dominant =
        Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      wheelAccum += dominant;
      const now = performance.now();
      if (Math.abs(wheelAccum) >= 60 && now - lastWheelStep >= 260) {
        target += wheelAccum > 0 ? 1 : -1;
        wheelAccum = 0;
        lastWheelStep = now;
      }
    },
    { passive: true }
  );

  navPrev.addEventListener("click", () => {
    target -= 1;
  });

  navNext.addEventListener("click", () => {
    target += 1;
  });

  window.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") {
      target -= 1;
    } else if (e.key === "ArrowRight") {
      target += 1;
    } else if (e.key === "Escape") {
      hud.closeDrawer();
    }
  });

  function triggerSettle(bagIdx) {
    displayedBagIdx = bagIdx;
    hud.updateBag(bagIdx);
    reveal.reveal(BAGS[bagIdx].img);
  }

  // Kick off initial HUD & reveal
  triggerSettle(0);

  const startTime = performance.now();

  function frame(now) {
    const t = (now - startTime) * 0.001;

    if (intro < 1) {
      intro = Math.min(1, intro + 0.012);
    }
    const ie = 1 - Math.pow(1 - intro, 3);

    if (!dragging) {
      if (reducedMotion) {
        pos = target;
      } else {
        pos += (target - pos) * 0.11;
      }
    }

    sx += (mx - sx) * 0.06;
    sy += (my - sy) * 0.06;

    // Parallax: boutique & ghost SOL
    boutique.style.transform = `translate3d(${(-sx * 22).toFixed(2)}px, ${(-sy * 14).toFixed(2)}px, 0) scale(${(1.08 - 0.03 * ie).toFixed(4)})`;
    ghost.style.transform = `translate(calc(-50% - ${(sx * 40).toFixed(2)}px), ${(-sy * 16).toFixed(2)}px)`;
    ghostLetters.forEach((span, i) => {
      const yOffset = (1 - ie) * (60 + 30 * i);
      span.style.transform = `translateY(${yOffset.toFixed(2)}px)`;
    });

    const XS = getXS();

    for (let i = 0; i < CARD_COUNT; i++) {
      const cardObj = cards[i];
      const u = mod(i - pos + 5, CARD_COUNT) - 5;
      const a = Math.abs(u);
      const sg = u < 0 ? -1 : u > 0 ? 1 : 0;

      const x = sg * xAt(a, XS) * ie;

      let s;
      let z;
      let opacity;
      let ry;
      let blur = 0;
      let zIndex;
      let pointerEvents = "auto";

      if (a < 1) {
        s = 0.55 + 0.45 * a;
        z = -260 * (1 - a);
        opacity = a;
        ry = -sg * 16 * a;
        zIndex = 1;
        if (a < 0.5) pointerEvents = "none";
      } else {
        s = 1 / (1 + 0.3 * Math.pow(a - 1, 1.15));
        z = -110 * (a - 1);
        ry = -sg * (16 + 9 * Math.min(2, a - 1));
        blur = Math.max(0, a - 1.6) * 2.4;
        zIndex = Math.round(100 - 10 * a);
        opacity = a > 3.4 ? Math.max(0, 1 - (a - 3.4) / 0.8) : 1;
      }

      const finalOpacity = opacity * ie;
      if (finalOpacity < 0.01) {
        cardObj.el.style.visibility = "hidden";
        continue;
      }
      cardObj.el.style.visibility = "visible";

      const bob = reducedMotion
        ? 0
        : Math.sin(t * 1.1 + cardObj.seed) * H * 0.006 * Math.min(1, a);
      const y = bob - (1 - s) * H * 0.04;

      const ryTilt = ry + sx * 10;
      const rxTilt = -sy * 6;
      const finalScale = s * (0.6 + 0.4 * ie);

      cardObj.el.style.zIndex = String(zIndex);
      cardObj.el.style.opacity = finalOpacity.toFixed(3);
      cardObj.el.style.pointerEvents = pointerEvents;
      cardObj.el.style.filter = blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : "";
      cardObj.el.style.transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) perspective(1300px) translateZ(${z.toFixed(1)}px) rotateY(${ryTilt.toFixed(2)}deg) rotateX(${rxTilt.toFixed(2)}deg) scale(${finalScale.toFixed(4)})`;
    }

    // Settle detection
    if (!dragging && Math.abs(target - pos) < 0.02) {
      const nextBagIdx = mod(Math.round(target), BAGS.length);
      if (nextBagIdx !== displayedBagIdx) {
        triggerSettle(nextBagIdx);
      }
    }

    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
}

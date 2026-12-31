import { BAGS, formatPrice } from "./data.js";
import { ICONS } from "./icons.js";

const EASE = "cubic-bezier(.2,.8,.2,1)";

function rollText(el, newText, reducedMotion) {
  const prevText = el.textContent;
  if (prevText === newText) return;

  if (reducedMotion || !prevText) {
    el.textContent = newText;
    return;
  }

  const parent = el.parentElement;
  if (!parent) {
    el.textContent = newText;
    return;
  }

  // Clean any leftover clones
  parent.querySelectorAll(".roll-clone").forEach((c) => c.remove());

  const clone = el.cloneNode(true);
  clone.removeAttribute("id");
  clone.classList.add("roll-clone");
  clone.textContent = prevText;
  parent.appendChild(clone);

  el.textContent = newText;

  const outAnim = clone.animate(
    [
      { transform: "translateY(0%)", opacity: 1 },
      { transform: "translateY(-110%)", opacity: 0.2 },
    ],
    { duration: 620, easing: EASE, fill: "forwards" }
  );

  el.animate(
    [
      { transform: "translateY(110%)", opacity: 0.2 },
      { transform: "translateY(0%)", opacity: 1 },
    ],
    { duration: 620, easing: EASE, fill: "forwards" }
  );

  outAnim.onfinish = () => clone.remove();
}

export function createHudController(reducedMotion) {
  const hudThumb = document.getElementById("hudThumb");
  const hudTitle = document.getElementById("hudTitle");
  const hudPrice = document.getElementById("hudPrice");
  const sizeChips = document.getElementById("sizeChips");
  const hudShadeLabel = document.getElementById("hudShadeLabel");
  const shadeDots = document.getElementById("shadeDots");
  const addToBagBtn = document.getElementById("addToBagBtn");
  const addToBagLabel = document.getElementById("addToBagLabel");

  const bagToggle = document.getElementById("bagToggle");
  const bagIcon = document.getElementById("bagIcon");
  const bagCount = document.getElementById("bagCount");
  const bagDrawer = document.getElementById("bagDrawer");
  const bagClose = document.getElementById("bagClose");
  const bagItems = document.getElementById("bagItems");
  const bagSub = document.getElementById("bagSub");
  const bagSubtotal = document.getElementById("bagSubtotal");
  const bagCheckout = document.getElementById("bagCheckout");

  const wishBtn = document.getElementById("wishBtn");
  const wishIcon = document.getElementById("wishIcon");
  const wishCount = document.getElementById("wishCount");

  const craftBtn = document.getElementById("craftBtn");
  const craftIcon = document.getElementById("craftIcon");
  const craftPill = document.getElementById("craftPill");
  const craftText = document.getElementById("craftText");

  const sunBtn = document.getElementById("sunBtn");
  const sunIcon = document.getElementById("sunIcon");
  const toast = document.getElementById("toast");

  // Inject Lucide icons
  bagIcon.innerHTML = ICONS.shoppingBag;
  wishIcon.innerHTML = ICONS.heart;
  craftIcon.innerHTML = ICONS.tag;
  sunIcon.innerHTML = ICONS.sun;
  bagClose.innerHTML = ICONS.x;
  document.getElementById("brandIcon").innerHTML = ICONS.brandTote;

  let activeBagIdx = 0;
  let activeSizeIdx = BAGS[0].defaultSize;
  let activeShadeIdx = 0;
  let addedTimer = null;
  let toastTimer = null;

  const wishlist = new Set();
  const cart = []; // { bagIdx, size, shadeName, shadeHex, qty }
  let craftOpen = false;
  let isMorning = false;

  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 1900);
  }

  function renderSizes(bag) {
    sizeChips.innerHTML = "";
    bag.sizes.forEach((sz, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "size-chip" + (idx === activeSizeIdx ? " active" : "");
      btn.textContent = sz;
      btn.setAttribute("aria-pressed", String(idx === activeSizeIdx));
      btn.addEventListener("click", () => {
        activeSizeIdx = idx;
        sizeChips.querySelectorAll(".size-chip").forEach((c, i) => {
          const active = i === idx;
          c.classList.toggle("active", active);
          c.setAttribute("aria-pressed", String(active));
        });
      });
      sizeChips.appendChild(btn);
    });
  }

  function renderShades(bag) {
    shadeDots.innerHTML = "";
    bag.shades.forEach(([shadeName, hex], idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "shade-dot" + (idx === activeShadeIdx ? " active" : "");
      btn.style.background = hex;
      btn.setAttribute("aria-label", `${shadeName} leather shade`);
      btn.setAttribute("aria-pressed", String(idx === activeShadeIdx));
      btn.title = shadeName;
      btn.addEventListener("click", () => {
        activeShadeIdx = idx;
        shadeDots.querySelectorAll(".shade-dot").forEach((d, i) => {
          const active = i === idx;
          d.classList.toggle("active", active);
          d.setAttribute("aria-pressed", String(active));
        });
        rollText(hudShadeLabel, `Shade · ${shadeName}`, reducedMotion);
      });
      shadeDots.appendChild(btn);
    });
  }

  function updateWishUi() {
    const isWished = wishlist.has(activeBagIdx);
    wishBtn.classList.toggle("wishlisted", isWished);
    wishBtn.setAttribute("aria-pressed", String(isWished));
    const total = wishlist.size;
    wishCount.textContent = String(total);
    wishCount.hidden = total === 0;
  }

  function renderCart() {
    const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
    const subtotal = cart.reduce(
      (sum, item) => sum + BAGS[item.bagIdx].price * item.qty,
      0
    );

    bagCount.textContent = String(totalQty);
    bagCount.hidden = totalQty === 0;
    bagSub.textContent =
      totalQty === 1 ? "1 piece selected" : `${totalQty} pieces selected`;
    bagSubtotal.textContent = formatPrice(subtotal);

    if (cart.length === 0) {
      bagItems.innerHTML = `<div class="bag-empty">Your CALA studio bag is empty.<br/>Select a size and shade above to add a piece.</div>`;
      return;
    }

    bagItems.innerHTML = "";
    cart.forEach((item, idx) => {
      const bag = BAGS[item.bagIdx];
      const row = document.createElement("div");
      row.className = "bag-item";
      row.innerHTML = `
        <div class="bag-item-img" style="background-image:url('${bag.img}')"></div>
        <div class="bag-item-meta">
          <div class="bag-item-name">${bag.name}</div>
          <div class="bag-item-opts">
            <span class="bag-swatch" style="background:${item.shadeHex}"></span>
            <span>${item.shadeName}</span>
            <span>·</span>
            <span>${item.size}</span>
          </div>
          <div class="bag-item-price">${formatPrice(bag.price * item.qty)}</div>
        </div>
        <div class="bag-qty-ctrl">
          <div class="bag-qty-row">
            <button type="button" class="bag-qty-btn" data-act="dec" aria-label="Decrease quantity">${ICONS.minus}</button>
            <span class="bag-qty-val">${item.qty}</span>
            <button type="button" class="bag-qty-btn" data-act="inc" aria-label="Increase quantity">${ICONS.plus}</button>
          </div>
          <button type="button" class="bag-remove" data-act="rm">Remove</button>
        </div>
      `;

      row.querySelector('[data-act="dec"]').addEventListener("click", () => {
        if (item.qty > 1) {
          item.qty -= 1;
        } else {
          cart.splice(idx, 1);
        }
        renderCart();
      });

      row.querySelector('[data-act="inc"]').addEventListener("click", () => {
        item.qty += 1;
        renderCart();
      });

      row.querySelector('[data-act="rm"]').addEventListener("click", () => {
        cart.splice(idx, 1);
        renderCart();
      });

      bagItems.appendChild(row);
    });
  }

  function setDrawerOpen(open) {
    bagDrawer.classList.toggle("open", open);
    bagDrawer.setAttribute("aria-hidden", String(!open));
    bagToggle.setAttribute("aria-expanded", String(open));
    bagToggle.classList.toggle("active", open);
  }

  function updateBag(bagIdx) {
    activeBagIdx = bagIdx;
    const bag = BAGS[bagIdx];
    activeSizeIdx = bag.defaultSize;
    activeShadeIdx = 0;

    rollText(hudTitle, bag.name, reducedMotion);
    rollText(hudPrice, formatPrice(bag.price), reducedMotion);
    rollText(hudShadeLabel, `Shade · ${bag.shades[0][0]}`, reducedMotion);

    hudThumb.style.backgroundImage = `url("${bag.img}")`;
    if (!reducedMotion) {
      hudThumb.animate(
        [
          { transform: "translateY(70%) scale(.8)", opacity: 0 },
          { transform: "translateY(0%) scale(1)", opacity: 1 },
        ],
        { duration: 650, easing: EASE }
      );
    }

    renderSizes(bag);
    renderShades(bag);
    craftText.textContent = bag.craft;
    updateWishUi();
  }

  addToBagBtn.addEventListener("click", () => {
    const bag = BAGS[activeBagIdx];
    const size = bag.sizes[activeSizeIdx];
    const [shadeName, shadeHex] = bag.shades[activeShadeIdx];

    const existing = cart.find(
      (i) =>
        i.bagIdx === activeBagIdx &&
        i.size === size &&
        i.shadeName === shadeName
    );
    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({ bagIdx: activeBagIdx, size, shadeName, shadeHex, qty: 1 });
    }
    renderCart();

    addToBagBtn.classList.add("added");
    addToBagLabel.textContent = "Added";
    clearTimeout(addedTimer);
    addedTimer = setTimeout(() => {
      addToBagBtn.classList.remove("added");
      addToBagLabel.textContent = "Add to Bag";
    }, 1150);
  });

  bagToggle.addEventListener("click", () => {
    const willOpen = !bagDrawer.classList.contains("open");
    setDrawerOpen(willOpen);
  });

  bagClose.addEventListener("click", () => setDrawerOpen(false));

  bagCheckout.addEventListener("click", () => {
    if (cart.length === 0) {
      showToast("Add a handbag to begin checkout");
      return;
    }
    showToast("Atelier order reserved — preview studio");
    setDrawerOpen(false);
  });

  wishBtn.addEventListener("click", () => {
    if (wishlist.has(activeBagIdx)) {
      wishlist.delete(activeBagIdx);
      showToast(`Removed ${BAGS[activeBagIdx].name} from wishlist`);
    } else {
      wishlist.add(activeBagIdx);
      showToast(`Saved ${BAGS[activeBagIdx].name} to wishlist`);
    }
    updateWishUi();
  });

  craftBtn.addEventListener("click", () => {
    craftOpen = !craftOpen;
    craftPill.classList.toggle("open", craftOpen);
    craftPill.setAttribute("aria-hidden", String(!craftOpen));
    craftBtn.classList.toggle("active", craftOpen);
    craftBtn.setAttribute("aria-pressed", String(craftOpen));
  });

  sunBtn.addEventListener("click", () => {
    isMorning = !isMorning;
    document.body.classList.toggle("morning", isMorning);
    sunBtn.classList.toggle("active", isMorning);
    sunBtn.setAttribute("aria-pressed", String(isMorning));
    showToast(isMorning ? "Soft Morning light" : "Golden Hour light");
  });

  renderCart();

  return {
    updateBag,
    closeDrawer: () => setDrawerOpen(false),
    isDrawerOpen: () => bagDrawer.classList.contains("open"),
  };
}

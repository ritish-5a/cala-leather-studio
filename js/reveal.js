const REVEAL_MS = 950;
const GRID_MS = 1092;
const SETTLE_MS = 1250;
const SCAN_EASE = "cubic-bezier(.65,0,.35,1)";

export function createRevealController(reducedMotion) {
  const mCur = document.getElementById("mCur");
  const mNext = document.getElementById("mNext");
  const mGrid = document.getElementById("mGrid");
  const mScan = document.getElementById("mScan");

  let activeAnims = [];
  let hasShownFirst = false;

  function cancelActive() {
    for (const anim of activeAnims) {
      try {
        anim.cancel();
      } catch {
        // Ignore already-cancelled animations
      }
    }
    activeAnims = [];
  }

  function reveal(imgUrl) {
    cancelActive();

    if (reducedMotion) {
      mCur.style.backgroundImage = `url("${imgUrl}")`;
      mCur.style.clipPath = "inset(0 0 0 0)";
      mNext.style.clipPath = "inset(0 0 100% 0)";
      hasShownFirst = true;
      return;
    }

    mNext.style.backgroundImage = `url("${imgUrl}")`;
    mNext.style.clipPath = "inset(0 0 100% 0)";
    mNext.style.transform = "scale(1.012)";

    const nextClip = mNext.animate(
      [
        { clipPath: "inset(0 0 100% 0)" },
        { clipPath: "inset(0 0 0% 0)" },
      ],
      { duration: REVEAL_MS, easing: SCAN_EASE, fill: "forwards" }
    );
    activeAnims.push(nextClip);

    if (hasShownFirst) {
      const curClip = mCur.animate(
        [
          { clipPath: "inset(0% 0 0 0)" },
          { clipPath: "inset(100% 0 0 0)" },
        ],
        { duration: REVEAL_MS, easing: SCAN_EASE, fill: "forwards" }
      );
      activeAnims.push(curClip);
    }

    const gridClip = mGrid.animate(
      [
        { clipPath: "inset(0 0 100% 0)", offset: 0 },
        { clipPath: "inset(0 0 0% 0)", offset: 0.5 },
        { clipPath: "inset(100% 0 0 0)", offset: 1 },
      ],
      { duration: GRID_MS, easing: SCAN_EASE }
    );
    activeAnims.push(gridClip);

    const scanSweep = mScan.animate(
      [
        { top: "0%", transform: "scaleX(.2)", opacity: 0, offset: 0 },
        { top: "6%", transform: "scaleX(1)", opacity: 1, offset: 0.08 },
        { top: "94%", transform: "scaleX(1)", opacity: 1, offset: 0.92 },
        { top: "100%", transform: "scaleX(.2)", opacity: 0, offset: 1 },
      ],
      { duration: REVEAL_MS, easing: SCAN_EASE }
    );
    activeAnims.push(scanSweep);

    const settleAnim = mNext.animate(
      [
        { transform: "scale(1.012)" },
        { transform: "scale(1)" },
      ],
      { duration: SETTLE_MS, easing: "ease-out", fill: "forwards" }
    );
    activeAnims.push(settleAnim);

    nextClip.onfinish = () => {
      mCur.style.backgroundImage = `url("${imgUrl}")`;
      mCur.style.clipPath = "inset(0 0 0 0)";
      mNext.style.clipPath = "inset(0 0 100% 0)";
      hasShownFirst = true;
      cancelActive();
    };
  }

  return { reveal };
}

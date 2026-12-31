import { createRevealController } from "./reveal.js";
import { createHudController } from "./hud.js";
import { createCursorController } from "./cursor.js";
import { createStageController } from "./stage.js";

const reducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;

const reveal = createRevealController(reducedMotion);
const hud = createHudController(reducedMotion);
const cursor = createCursorController();

createStageController({ hud, reveal, cursor, reducedMotion });

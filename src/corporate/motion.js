// Living ASCII v0.3: these timings and wave laws are brand canon.
export const MARK = Object.freeze({
  width: 110,
  height: 46,
  cycle: 13.35,
  offset: 4,
});
export const CHARACTERS = "01.:+*#@";
export const clamp = (x) => Math.max(0, Math.min(1, x));
export const smooth = (x) => {
  x = clamp(x);
  return x * x * (3 - 2 * x);
};

export function markState(elapsed, cell, minX, maxX, reduced = false) {
  const p = reduced ? 5 : (elapsed + MARK.offset) % MARK.cycle;
  const { x, y, a, k, u, seed } = cell;
  let opacity = 1,
    disturb = 0;
  if (p < 4) {
    const local = (p - k * 0.85) / 1.35;
    const arrival = (1 - u) * 0.72;
    opacity = smooth((local - arrival - seed * 0.13) / 0.25);
  } else if (p >= 9 && p < 13) {
    disturb = 0.16 * smooth((p - 9) / 4);
  } else if (p >= 13) {
    const edge = maxX + 4 - ((p - 13) / 0.35) * (maxX - minX + 8);
    opacity = smooth((edge - x) / 1.7);
  }
  const wave = 0.5 + 0.5 * Math.sin(x * 0.24 + y * 0.08 + p * 6);
  return {
    p,
    opacity,
    char: CHARACTERS[Math.floor((seed * 8 + Math.floor(p * 2 + x * 0.07)) % 8)],
    px: x * 6 + 3 + disturb * 8 * Math.sin(y * 0.4 + p * 3),
    py: y * 6 + 8 + disturb * 9 * Math.sin(x * 0.25 + p * 2),
    alpha: (0.48 + 0.52 * wave) * a * opacity,
  };
}

export function sectorState(top, height, viewportHeight) {
  const progress = clamp((viewportHeight - top) / (viewportHeight + height));
  const enter = smooth((progress - 0.06) / 0.27);
  const exit = 1 - smooth((progress - 0.72) / 0.22);
  return { progress, enter, exit, visibility: enter * exit };
}

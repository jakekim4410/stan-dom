// Keep combat distances and saved replays in simulation coordinates.
export function ground(y: number) {
  return Math.round(237 + (Math.max(195, Math.min(444, y)) - 195) * 0.69);
}
export const contact = (y: number, offset: number) =>
  ground(y + offset) - offset;

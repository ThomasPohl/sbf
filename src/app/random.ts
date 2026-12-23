export type RandomFn = () => number;

/** Returns a shuffled copy (Fisher-Yates). */
export function shuffled<T>(items: readonly T[], random: RandomFn = Math.random): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/** Picks one item; an item with weight 4 is picked four times as often as one with weight 1. */
export function pickWeighted<T>(
  items: readonly T[],
  weight: (item: T) => number,
  random: RandomFn = Math.random,
): T | null {
  const total = items.reduce((sum, item) => sum + weight(item), 0);
  let remaining = random() * total;
  for (const item of items) {
    remaining -= weight(item);
    if (remaining < 0) {
      return item;
    }
  }
  return items.at(-1) ?? null;
}

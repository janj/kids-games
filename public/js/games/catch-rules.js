// How Catch's fast game gets harder as the score goes up. The "How it works" pages show these same numbers.
export const fallSpeed = (score) => Math.min(2.1, 1 + score * 0.022); // times the starting speed
export const bootChance = (score) => (score >= 3 ? Math.min(0.4, 0.2 + score * 0.004) : 0);
export const dropGap = (score) => Math.max(0.42, 1.05 - score * 0.013); // seconds between drops

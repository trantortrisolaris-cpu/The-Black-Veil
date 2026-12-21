/** Dados digitales opcionales. El modo recomendado es usar dados físicos. */

function randomInt(maxExclusive: number): number {
  const c = globalThis.crypto;
  if (c?.getRandomValues) {
    const buf = new Uint32Array(1);
    const limit = Math.floor(0x100000000 / maxExclusive) * maxExclusive;
    let x: number;
    do {
      c.getRandomValues(buf);
      x = buf[0]!;
    } while (x >= limit);
    return x % maxExclusive;
  }
  return Math.floor(Math.random() * maxExclusive);
}

export function rollD100(): number {
  return randomInt(100) + 1;
}

export function rng(): number {
  return randomInt(1_000_000) / 1_000_000;
}

export function newId(): string {
  return globalThis.crypto?.randomUUID?.() ?? `id-${Date.now()}-${randomInt(1e9)}`;
}

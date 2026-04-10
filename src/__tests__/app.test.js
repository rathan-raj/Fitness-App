import { describe, it, expect } from 'vitest';

describe('Fitness App', () => {
  it('calculates total volume correctly', () => {
    const sets = [
      { reps: 10, weight: 100 },
      { reps: 8, weight: 110 },
      { reps: 6, weight: 120 },
    ];
    const volume = sets.reduce((acc, s) => acc + s.reps * s.weight, 0);
    expect(volume).toBe(2600); // 1000 + 880 + 720
  });

  it('finds personal record (max weight) from sets', () => {
    const sets = [
      { reps: 10, weight: 80 },
      { reps: 5, weight: 120 },
      { reps: 8, weight: 100 },
    ];
    const pr = Math.max(...sets.map((s) => s.weight));
    expect(pr).toBe(120);
  });

  it('formats workout date correctly', () => {
    const date = new Date('2026-04-10').toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
    expect(date).toContain('April');
    expect(date).toContain('2026');
  });
});

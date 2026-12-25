import { directionAwarePoints, getGradients, gradients } from '../gradients';

describe('gradient tokens', () => {
  it.each(['light', 'dark'] as const)(
    '%s: primary and destructive gradients use the approved stops',
    (scheme) => {
      expect(gradients[scheme].primary.colors).toEqual([
        '#7C3AED',
        '#5B4BE8',
        '#4F46E5',
      ]);
      expect(gradients[scheme].destructive.colors).toEqual([
        '#BE185D',
        '#BE123C',
      ]);
    }
  );

  it.each(['light', 'dark'] as const)(
    '%s: orbital glows use the approved amethyst/indigo/rose palette',
    (scheme) => {
      expect(gradients[scheme].orbit).toMatchObject({
        amethyst: '#8B5CF6',
        indigo: '#6366F1',
        rose: '#EC4899',
      });
    }
  );

  it.each(['light', 'dark'] as const)(
    '%s: every gradient has valid locations and unit-square points',
    (scheme) => {
      const tokens = gradients[scheme];
      const specs = [
        tokens.primary,
        tokens.destructive,
        tokens.heroSheen,
        tokens.cardSheen,
        tokens.edgeHighlight,
      ];
      for (const spec of specs) {
        if (spec.locations) {
          expect(spec.locations).toHaveLength(spec.colors.length);
          expect(spec.locations[0]).toBe(0);
          expect(spec.locations[spec.locations.length - 1]).toBe(1);
        }
        for (const point of [spec.start, spec.end]) {
          expect(point.x).toBeGreaterThanOrEqual(0);
          expect(point.x).toBeLessThanOrEqual(1);
          expect(point.y).toBeGreaterThanOrEqual(0);
          expect(point.y).toBeLessThanOrEqual(1);
        }
        expect(spec.start).not.toEqual(spec.end);
      }
    }
  );

  it('resolves colour schemes with light as the fallback', () => {
    expect(getGradients(null)).toBe(gradients.light);
    expect(getGradients(undefined)).toBe(gradients.light);
    expect(getGradients('light')).toBe(gradients.light);
    expect(getGradients('dark')).toBe(gradients.dark);
  });

  it('mirrors horizontal start/end points for RTL only', () => {
    const start = { x: 0, y: 0.5 };
    const end = { x: 1, y: 0.5 };

    expect(directionAwarePoints(start, end, false)).toEqual({ start, end });
    expect(directionAwarePoints(start, end, true)).toEqual({
      start: { x: 1, y: 0.5 },
      end: { x: 0, y: 0.5 },
    });

    const diagonalStart = { x: 0, y: 0 };
    const diagonalEnd = { x: 1, y: 1 };
    expect(directionAwarePoints(diagonalStart, diagonalEnd, true)).toEqual({
      start: { x: 1, y: 0 },
      end: { x: 0, y: 1 },
    });
  });
});

import { buildTheme, touchMin } from './tokens';

describe('theme tokens', () => {
  it('returns expected dark theme values', () => {
    const dark = buildTheme(true);
    expect(dark.background).toBe('#0D0D0D');
    expect(dark.textPrimary).toBe('#E0E0E0');
    expect(dark.accent).toBe('#22D3EE');
  });

  it('returns expected light theme values', () => {
    const light = buildTheme(false);
    expect(light.background).toBe('#F4F4F5');
    expect(light.textPrimary).toBe('#18181B');
    expect(light.accent).toBe('#0891B2');
  });

  it('keeps minimum touch target size', () => {
    expect(touchMin).toBeGreaterThanOrEqual(48);
  });
});

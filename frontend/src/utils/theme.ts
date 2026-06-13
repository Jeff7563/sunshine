/**
 * Sunshine Theme Color Generator and Manager
 * Generates Tailwind shades (50-900) dynamically using color mixing to preserve hue and brightness.
 */

interface ThemeShades {
  50: string;
  100: string;
  200: string;
  300: string;
  400: string;
  500: string;
  600: string;
  700: string;
  800: string;
  900: string;
}

/**
 * Generates 10 Tailwind shades (50-900) from a base Hex color by mixing it with white/black.
 */
export const generateThemeShades = (hexColor: string): ThemeShades => {
  // Ensure we have a clean 6-character hex string
  const clean = hexColor.replace(/^#/, '');
  const r = parseInt(clean.substring(0, 2), 16) || 249;
  const g = parseInt(clean.substring(2, 4), 16) || 115;
  const b = parseInt(clean.substring(4, 6), 16) || 22;
  const base = { r, g, b };

  // Helper to mix two RGB colors
  const mix = (color1: typeof base, color2: typeof base, weight: number) => {
    const mixedR = Math.round(color1.r * weight + color2.r * (1 - weight));
    const mixedG = Math.round(color1.g * weight + color2.g * (1 - weight));
    const mixedB = Math.round(color1.b * weight + color2.b * (1 - weight));
    const toHex = (n: number) => Math.min(255, Math.max(0, n)).toString(16).padStart(2, '0');
    return `#${toHex(mixedR)}${toHex(mixedG)}${toHex(mixedB)}`;
  };

  const white = { r: 255, g: 255, b: 255 };
  const black = { r: 15, g: 23, b: 42 }; // Rich dark slate/black to avoid muddy colors

  return {
    50: mix(base, white, 0.08),
    100: mix(base, white, 0.2),
    200: mix(base, white, 0.4),
    300: mix(base, white, 0.6),
    400: mix(base, white, 0.8),
    500: `#${clean}`,
    600: mix(base, black, 0.85),
    700: mix(base, black, 0.7),
    800: mix(base, black, 0.55),
    900: mix(base, black, 0.4),
  };
};

/**
 * Generates and applies all theme shades to documentElement style variables
 */
export const applyTheme = (hexColor: string | null) => {
  const color = hexColor || '#f97316';
  const shades = generateThemeShades(color);
  
  Object.entries(shades).forEach(([shade, value]) => {
    document.documentElement.style.setProperty(`--color-primary-${shade}`, value);
  });
};

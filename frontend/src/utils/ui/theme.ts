/**
 * Sunshine Theme Color Generator and Manager
 * Generates Tailwind shades (50-900) dynamically using color mixing to preserve hue and brightness.
 *
 * TAILWIND v3 COLOR VARIABLE PATTERN:
 * ─────────────────────────────────────────────────────────────────────────────
 * tailwind.config.js uses: primary: { 600: 'var(--color-primary-600)' }
 * Tailwind v3 generates:   .hover\:bg-primary-600:hover { background-color: var(--color-primary-600); }
 * (No rgb() wrapping — the var() value is used as-is)
 *
 * So storing hex (#FF3838) in the CSS var works correctly.
 * ─────────────────────────────────────────────────────────────────────────────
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
    50:  mix(base, white, 0.08),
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
 * Applies all theme shades to documentElement CSS variables.
 * Stores hex values directly — works with Tailwind v3 which generates:
 *   .bg-primary-600 { background-color: var(--color-primary-600); }
 *
 * Optionally overrides shade-600 (hover) with a custom hoverColor.
 * Pass null/empty to use the auto-generated shade-600.
 */
export const applyTheme = (hexColor: string | null, hoverColor?: string | null) => {
  const color = hexColor || '#f97316';
  const shades = generateThemeShades(color);

  const hexToRgb = (hex: string) => {
    const clean = hex.replace(/^#/, '');
    const r = parseInt(clean.substring(0, 2), 16) || 0;
    const g = parseInt(clean.substring(2, 4), 16) || 0;
    const b = parseInt(clean.substring(4, 6), 16) || 0;
    return `${r} ${g} ${b}`;
  };

  Object.entries(shades).forEach(([shade, hexValue]) => {
    document.documentElement.style.setProperty(`--color-primary-${shade}`, hexValue);
    document.documentElement.style.setProperty(`--color-primary-${shade}-rgb`, hexToRgb(hexValue));
  });

  // Override shade-600 (used for hover states) with custom hover color if provided
  if (hoverColor && hoverColor.trim() !== '' && /^#[0-9A-Fa-f]{6}$/.test(hoverColor)) {
    document.documentElement.style.setProperty('--color-primary-600', hoverColor);
    document.documentElement.style.setProperty('--color-primary-600-rgb', hexToRgb(hoverColor));
  } else {
      // Fallback to generated shade 600 if custom hover is invalid or empty
      document.documentElement.style.setProperty('--color-primary-600', shades[600]);
      document.documentElement.style.setProperty('--color-primary-600-rgb', hexToRgb(shades[600]));
  }
};

/**
 * Applies the primary button/text color as a CSS custom property.
 * This controls the text color on primary-colored backgrounds (buttons, badges, etc.)
 * Usage in CSS: color: var(--color-primary-text)
 */
export const applyTextColor = (textColor: string | null) => {
  const color = textColor || '#ffffff';
  document.documentElement.style.setProperty('--color-primary-text', color);
};

/**
 * Dynamically loads a Google Font by adding a link stylesheet to the head.
 */
export const loadGoogleFont = (fontFamily: string) => {
  if (!fontFamily) return;
  const fontId = `google-font-${fontFamily.toLowerCase()}`;
  if (document.getElementById(fontId)) return; // Already loaded

  const link = document.createElement('link');
  link.id = fontId;
  link.rel = 'stylesheet';
  link.href = `https://fonts.googleapis.com/css2?family=${fontFamily.replace(/\s+/g, '+')}:wght@300;400;500;600;700&display=swap`;
  document.head.appendChild(link);
};

/**
 * Applies typography settings globally by setting CSS custom properties and loading fonts.
 */
export const applyFonts = (config: { family?: string; size?: string; weight?: string } | null) => {
  const hasFontConfig = config && (config.family || config.size || config.weight);
  if (!hasFontConfig) {
    document.documentElement.style.removeProperty('--font-family-base');
    document.documentElement.style.removeProperty('--font-size-base');
    document.documentElement.style.removeProperty('--font-weight-base');
    document.body.style.fontFamily = '';
    document.body.style.fontSize = '';
    document.body.style.fontWeight = '';
    return;
  }

  if (config.family) {
    loadGoogleFont(config.family);
    document.documentElement.style.setProperty('--font-family-base', `${config.family}, sans-serif`);
    document.body.style.fontFamily = `${config.family}, sans-serif`;
  }

  if (config.size) {
    document.documentElement.style.setProperty('--font-size-base', config.size);
    document.body.style.fontSize = config.size;
  }

  if (config.weight) {
    const weightMap: Record<string, string> = {
      'font-light': '300',
      'font-normal': '400',
      'font-medium': '500',
      'font-semibold': '600',
    };
    const weightValue = weightMap[config.weight] || '400';
    document.documentElement.style.setProperty('--font-weight-base', weightValue);
    document.body.style.fontWeight = weightValue;
  }
};

/**
 * Updates the website's favicon dynamically.
 */
export const applyFavicon = (faviconUrl: string | null) => {
  let link = document.querySelector("link[rel*='icon']") as HTMLLinkElement;
  if (!link) {
    link = document.createElement('link');
    link.rel = 'shortcut icon';
    document.head.appendChild(link);
  }
  
  const finalUrl = faviconUrl || '/branding/favicons/logo.ico';
  
  // Set correct type based on data URI or extension, otherwise remove it
  if (finalUrl.startsWith('data:image/png') || finalUrl.endsWith('.png')) {
    link.type = 'image/png';
  } else if (finalUrl.startsWith('data:image/jpeg') || finalUrl.endsWith('.jpg') || finalUrl.endsWith('.jpeg')) {
    link.type = 'image/jpeg';
  } else if (finalUrl.startsWith('data:image/svg') || finalUrl.endsWith('.svg')) {
    link.type = 'image/svg+xml';
  } else {
    link.type = 'image/x-icon';
  }

  // Force browser to refresh favicon by appending a timestamp if it's not a data URL
  if (!finalUrl.startsWith('data:')) {
      link.href = `${finalUrl}?v=${new Date().getTime()}`;
  } else {
      link.href = finalUrl;
  }
};

/**
 * Updates the browser tab title.
 */
export const applyBrowserTitle = (title: string | null) => {
  if (title) {
    document.title = title;
  }
};
export const getSafeStorageItem = (key: string): string | null => {
  const item = localStorage.getItem(key);
  if (!item || item === 'null' || item === 'undefined' || item.trim() === '') return null;
  
  // Fix for nested routes: if the logo/favicon is a relative path (e.g. 'branding/logo.png')
  // prepending '/' ensures the browser resolves it from the root instead of the current path.
  if (key === 'logoUrl' || key === 'faviconUrl' || key === 'loginImage') {
    if (
      !item.startsWith('http://') && 
      !item.startsWith('https://') && 
      !item.startsWith('data:') && 
      !item.startsWith('blob:') && 
      !item.startsWith('/')
    ) {
      return '/' + item;
    }
  }
  
  return item;
};

/**
 * Pads an image to a 1:1 square ratio with a transparent background.
 * Prevents browsers from squeezing non-square favicons.
 */
export const padImageToSquare = (dataUrl: string): Promise<string> => {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const size = Math.max(img.width, img.height);
      // If it's already a square (or very close to it), just return the original
      if (Math.abs(img.width - img.height) <= 1) {
        resolve(dataUrl);
        return;
      }
      
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      if (!ctx) return resolve(dataUrl);
      
      const x = (size - img.width) / 2;
      const y = (size - img.height) / 2;
      ctx.drawImage(img, x, y);
      resolve(canvas.toDataURL('image/png'));
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
};

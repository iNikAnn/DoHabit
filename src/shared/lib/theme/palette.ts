import type { PaletteStyle } from './types';

const COLORS_COUNT = 21;

/**
 * Returns evenly distributed hue values for the app palette.
 */
function getPaletteHues(): string[] {
	return Array.from({ length: COLORS_COUNT }, (_, i) => (
		Math.floor(360 / COLORS_COUNT * i).toString()
	));
}

/**
 * Builds the CSS variables for a palette color index.
 */
function getPaletteStyle(colorIndex: number): PaletteStyle {
	const hues = getPaletteHues();
	const hue = hues[colorIndex] ?? hues[0] ?? '0';

	return { '--hue': hue };
}

export { getPaletteHues, getPaletteStyle };

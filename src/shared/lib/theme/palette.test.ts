import { describe, expect, test } from 'vitest';
import { getPaletteHues, getPaletteStyle } from './palette';

describe('getPaletteHues', () => {
	test('returns 21 unique hues', () => {
		const hues = getPaletteHues();

		expect(hues).toHaveLength(21);
		expect(new Set(hues).size).toBe(21);
	});
});

describe('getPaletteStyle', () => {
	test('returns the hue for a color index', () => {
		const hues = getPaletteHues();

		expect(getPaletteStyle(3)).toEqual({ '--hue': hues[3] });
	});

	test('falls back to the first hue for an invalid index', () => {
		const [firstHue] = getPaletteHues();

		expect(getPaletteStyle(-1)).toEqual({ '--hue': firstHue });
		expect(getPaletteStyle(100)).toEqual({ '--hue': firstHue });
	});
});

import { describe, expect, test } from 'vitest';
import { getDayOfYear } from './getDayOfYear';

describe('getDayOfYear', () => {
	test('returns 1 for January 1', () => {
		expect(getDayOfYear(new Date(2025, 0, 1))).toBe(1);
	});

	test('returns 365 for December 31 of a regular year', () => {
		expect(getDayOfYear(new Date(2025, 11, 31))).toBe(365);
	});

	test('returns 366 for December 31 of a leap year', () => {
		expect(getDayOfYear(new Date(2024, 11, 31))).toBe(366);
	});

	test('counts February 29 in a leap year', () => {
		expect(getDayOfYear(new Date(2024, 1, 29))).toBe(60);
	});

	test('ignores the time of day', () => {
		expect(getDayOfYear(new Date(2025, 6, 2, 23, 59))).toBe(183);
	});
});

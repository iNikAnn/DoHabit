import { describe, expect, test } from 'vitest';
import { isLeapYear } from './isLeapYear';

describe('isLeapYear', () => {
	test('returns true for a regular leap year', () => {
		expect(isLeapYear(2024)).toBe(true);
	});

	test('returns false for a regular year', () => {
		expect(isLeapYear(2025)).toBe(false);
	});

	test('returns false for a century year not divisible by 400', () => {
		expect(isLeapYear(1900)).toBe(false);
	});

	test('returns true for a century year divisible by 400', () => {
		expect(isLeapYear(2000)).toBe(true);
	});
});

import { describe, expect, test } from 'vitest';
import { getYearCompletionRate } from './getYearCompletionRate';

describe('getYearCompletionRate', () => {
	test('uses all days of a past regular year', () => {
		const rate = getYearCompletionRate(73, 2025, new Date(2026, 0, 15));

		expect(rate).toEqual({ completed: 73, totalDays: 365, percent: 20 });
	});

	test('uses all days of a past leap year', () => {
		const rate = getYearCompletionRate(183, 2024, new Date(2025, 5, 1));

		expect(rate).toEqual({ completed: 183, totalDays: 366, percent: 50 });
	});

	test('uses elapsed days for the current year', () => {
		const rate = getYearCompletionRate(100, 2026, new Date(2026, 6, 2));

		expect(rate).toEqual({ completed: 100, totalDays: 183, percent: 55 });
	});

	test('uses elapsed days for the current leap year', () => {
		const rate = getYearCompletionRate(30, 2024, new Date(2024, 1, 29));

		expect(rate).toEqual({ completed: 30, totalDays: 60, percent: 50 });
	});

	test('returns zero percent without completions', () => {
		const rate = getYearCompletionRate(0, 2025, new Date(2026, 0, 15));

		expect(rate).toEqual({ completed: 0, totalDays: 365, percent: 0 });
	});

	test('caps percent at 100', () => {
		const rate = getYearCompletionRate(400, 2025, new Date(2026, 0, 15));

		expect(rate.percent).toBe(100);
	});
});

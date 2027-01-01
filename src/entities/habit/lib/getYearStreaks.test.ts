import { describe, expect, test } from 'vitest';
import { getYearStreaks } from './getYearStreaks';

function createDays(dates: string[]) {
	return dates.map((date) => ({ date }));
}

describe('getYearStreaks', () => {
	test('returns only streaks ending in the selected year', () => {
		const result = getYearStreaks(createDays([
			'2026-01-05',
			'2025-12-31',
			'2025-12-30',
			'2025-06-01',
			'2024-12-31'
		]), 2025);

		expect(result.allStreaks).toEqual([
			{ length: 2, start: '2025-12-30', end: '2025-12-31' },
			{ length: 1, start: '2025-06-01', end: '2025-06-01' }
		]);
		expect(result.longestStreak).toBe(2);
	});

	test('keeps full length of a streak starting in a previous year', () => {
		const result = getYearStreaks(createDays([
			'2025-01-02',
			'2025-01-01',
			'2024-12-31',
			'2024-12-30',
			'2023-12-31'
		]), 2025);

		expect(result.allStreaks).toEqual([
			{ length: 4, start: '2024-12-30', end: '2025-01-02' }
		]);
		expect(result.longestStreak).toBe(4);
	});

	test('excludes streaks continuing into the next year', () => {
		const result = getYearStreaks(createDays([
			'2026-01-02',
			'2026-01-01',
			'2025-12-31',
			'2025-12-30',
			'2025-06-01'
		]), 2025);

		expect(result.allStreaks).toEqual([
			{ length: 1, start: '2025-06-01', end: '2025-06-01' }
		]);
		expect(result.longestStreak).toBe(1);
	});

	test('returns empty result for a year without completions', () => {
		const days = createDays(['2025-05-01', '2024-05-01']);

		expect(getYearStreaks(days, 2023)).toEqual({
			allStreaks: [],
			longestStreak: 0
		});
	});

	test('returns empty result for an empty list', () => {
		expect(getYearStreaks([], 2025)).toEqual({
			allStreaks: [],
			longestStreak: 0
		});
	});
});

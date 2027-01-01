import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { formatDate } from '@shared/lib/date-time';
import { getStreaks } from './getStreaks';

function createDays(dates: string[]) {
	return dates.map((date) => ({ date }));
}

function dateDaysAgo(daysAgo: number): string {
	const date = new Date();
	date.setDate(date.getDate() - daysAgo);

	return formatDate(date);
}

describe('getStreaks', () => {
	beforeEach(() => {
		vi.useFakeTimers();
		vi.setSystemTime(new Date(2026, 6, 10, 12, 0));
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	test('returns empty result without completions', () => {
		expect(getStreaks([])).toEqual({
			allStreaks: [],
			currentStreak: 0,
			longestStreak: 0
		});
	});

	test('groups consecutive days into streaks', () => {
		const result = getStreaks(createDays([
			'2025-01-05',
			'2025-01-04',
			'2025-01-02',
			'2025-01-01'
		]));

		expect(result.allStreaks).toEqual([
			{ length: 2, start: '2025-01-04', end: '2025-01-05' },
			{ length: 2, start: '2025-01-01', end: '2025-01-02' }
		]);
		expect(result.longestStreak).toBe(2);
		expect(result.currentStreak).toBe(0);
	});

	test('counts a streak active today', () => {
		const result = getStreaks(createDays([
			dateDaysAgo(0),
			dateDaysAgo(1),
			dateDaysAgo(2),
			dateDaysAgo(4),
			dateDaysAgo(5)
		]));

		expect(result.currentStreak).toBe(3);
		expect(result.longestStreak).toBe(3);
		expect(result.allStreaks).toHaveLength(2);
	});

	test('counts a streak active yesterday', () => {
		const result = getStreaks(createDays([
			dateDaysAgo(1),
			dateDaysAgo(2),
			dateDaysAgo(4)
		]));

		expect(result.currentStreak).toBe(2);
		expect(result.longestStreak).toBe(2);
	});

	test('returns zero current streak when the streak is broken', () => {
		const result = getStreaks(createDays([
			dateDaysAgo(2),
			dateDaysAgo(3)
		]));

		expect(result.currentStreak).toBe(0);
		expect(result.longestStreak).toBe(2);
	});

	test('keeps current streak shorter than the longest one', () => {
		const result = getStreaks(createDays([
			dateDaysAgo(0),
			dateDaysAgo(1),
			dateDaysAgo(4),
			dateDaysAgo(5),
			dateDaysAgo(6),
			dateDaysAgo(7),
			dateDaysAgo(8)
		]));

		expect(result.currentStreak).toBe(2);
		expect(result.longestStreak).toBe(5);
	});
});

import { describe, expect, test } from 'vitest';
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
});

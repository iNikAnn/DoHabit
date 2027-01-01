import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { formatDate } from '@shared/lib/date-time';
import { getCurrentStreak } from './getCurrentStreak';

function createDays(dates: string[]) {
	return dates.map((date) => ({ date }));
}

function dateDaysAgo(daysAgo: number): string {
	const date = new Date();
	date.setDate(date.getDate() - daysAgo);

	return formatDate(date);
}

describe('getCurrentStreak', () => {
	beforeEach(() => {
		vi.useFakeTimers();
		vi.setSystemTime(new Date(2026, 6, 10, 12, 0));
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	test('returns zero without completions', () => {
		expect(getCurrentStreak([])).toBe(0);
	});

	test('counts consecutive days ending today', () => {
		const days = createDays([dateDaysAgo(0), dateDaysAgo(1), dateDaysAgo(2)]);

		expect(getCurrentStreak(days)).toBe(3);
	});

	test('counts consecutive days ending yesterday', () => {
		const days = createDays([dateDaysAgo(1), dateDaysAgo(2)]);

		expect(getCurrentStreak(days)).toBe(2);
	});

	test('returns zero when the last completion is older than yesterday', () => {
		const days = createDays([dateDaysAgo(2), dateDaysAgo(3)]);

		expect(getCurrentStreak(days)).toBe(0);
	});

	test('stops at the first gap', () => {
		const days = createDays([dateDaysAgo(0), dateDaysAgo(2), dateDaysAgo(3)]);

		expect(getCurrentStreak(days)).toBe(1);
	});
});

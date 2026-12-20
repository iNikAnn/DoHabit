import { describe, expect, test } from 'vitest';
import { getCalendarRange } from './getCalendarRange';

const NOW = new Date(2026, 6, 20);

describe('getCalendarRange', () => {
	test('returns the requested trailing months without a start', () => {
		const { months, datesRange } = getCalendarRange({
			monthsCount: 2,
			now: NOW
		});

		expect(months.map((month) => month.getMonth())).toEqual([5, 6]);
		expect(datesRange).toHaveLength(61);
		expect(datesRange[0]).toBe('2026-06-01');
		expect(datesRange.at(-1)).toBe('2026-07-31');
	});

	test('supports an arbitrary month count crossing a year boundary', () => {
		const { months, datesRange } = getCalendarRange({
			monthsCount: 3,
			now: new Date(2026, 0, 15)
		});

		expect(months.map((month) => [month.getFullYear(), month.getMonth()]))
			.toEqual([[2025, 10], [2025, 11], [2026, 0]]);
		expect(datesRange).toHaveLength(92);
		expect(datesRange[0]).toBe('2025-11-01');
		expect(datesRange.at(-1)).toBe('2026-01-31');
	});

	test('renders a full year from an explicit start month', () => {
		const { months, datesRange } = getCalendarRange({
			monthsCount: 12,
			now: NOW,
			start: { year: 2025, month: 0 }
		});

		expect(months.map((month) => month.getMonth()))
			.toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
		expect(datesRange).toHaveLength(365);
		expect(datesRange[0]).toBe('2025-01-01');
		expect(datesRange.at(-1)).toBe('2025-12-31');
	});

	test('includes February 29 in a leap year', () => {
		const { datesRange } = getCalendarRange({
			monthsCount: 12,
			now: NOW,
			start: { year: 2024, month: 0 }
		});

		expect(datesRange).toHaveLength(366);
		expect(datesRange).toContain('2024-02-29');
	});

	test('builds an arbitrary range from an explicit start month', () => {
		const { months, datesRange } = getCalendarRange({
			monthsCount: 3,
			now: NOW,
			start: { year: 2026, month: 10 }
		});

		expect(months.map((month) => [month.getFullYear(), month.getMonth()]))
			.toEqual([[2026, 10], [2026, 11], [2027, 0]]);
		expect(datesRange[0]).toBe('2026-11-01');
		expect(datesRange.at(-1)).toBe('2027-01-31');
	});
});

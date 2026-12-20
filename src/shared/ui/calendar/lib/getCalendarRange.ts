import { countDaysBetween, getDatesRange } from '@shared/lib/date-time';

interface CalendarStartMonth {
	year: number;
	month: number;
}

interface CalendarRangeOptions {
	monthsCount: number;
	now: Date;
	start?: CalendarStartMonth;
}

interface CalendarRange {
	months: Date[];
	datesRange: string[];
}

/**
 * Builds a month sequence and its dates range.
 * Without a start month, ends at the current month.
 */
function getCalendarRange(options: CalendarRangeOptions): CalendarRange {
	const { monthsCount, now, start } = options;

	const startYear = start?.year ?? now.getFullYear();
	const startMonth = start?.month ?? now.getMonth() - monthsCount + 1;

	const firstDay = new Date(startYear, startMonth, 1);
	const lastDay = new Date(startYear, startMonth + monthsCount, 0);

	const daysCount = countDaysBetween(firstDay, lastDay) + 2;
	const datesRange = getDatesRange(daysCount, { from: firstDay });

	const months = Array.from(
		{ length: monthsCount },
		(_, i) => new Date(startYear, startMonth + i, 1)
	);

	return { months, datesRange };
}

export { getCalendarRange };

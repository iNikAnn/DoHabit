import { getDayOfYear, isLeapYear } from '@shared/lib/date-time';

interface YearCompletionRate {
	completed: number;
	totalDays: number;
	percent: number;
}

/**
 * Calculates the completion rate for a year.
 * The current year counts only elapsed days to avoid skewing the rate mid-year.
 */
function getYearCompletionRate(
	completedCount: number,
	year: number,
	today: Date = new Date()
): YearCompletionRate {
	const daysInYear = isLeapYear(year) ? 366 : 365;
	const totalDays = year === today.getFullYear() ? getDayOfYear(today) : daysInYear;
	const percent = Math.min(
		100,
		Math.max(0, Math.round((completedCount / totalDays) * 100))
	);

	return { completed: completedCount, totalDays, percent };
}

export { getYearCompletionRate };

import type { CompletedDay } from '../model/types';
import { DAY_MS } from '@shared/const';
import { type Streak } from '@shared/model';

interface YearStreaks {
	allStreaks: Streak[];
	longestStreak: number;
}

/**
 * Finds the first index whose date is earlier than the boundary.
 * Relies on completed days being sorted from newest to oldest.
 */
function findFirstIndexBefore(completedDays: CompletedDay[], boundary: string): number {
	let low = 0;
	let high = completedDays.length;

	while (low < high) {
		const mid = (low + high) >> 1;

		if (completedDays[mid].date >= boundary) {
			low = mid + 1;
		} else {
			high = mid;
		}
	}

	return low;
}

/**
 * Returns completed streaks whose last day falls within the selected year.
 * Full streak length is preserved even when a streak starts in a previous year.
 */
function getYearStreaks(completedDays: CompletedDay[], year: number): YearStreaks {
	let start = findFirstIndexBefore(completedDays, `${year + 1}-01-01`);
	const end = findFirstIndexBefore(completedDays, `${year}-01-01`);

	if (start >= end) {
		return { allStreaks: [], longestStreak: 0 };
	}

	const firstTs = new Date(completedDays[start].date).getTime();

	// A streak continuing into the next year belongs to that year.
	if (start > 0) {
		const nextTs = new Date(completedDays[start - 1].date).getTime();

		if (nextTs - firstTs === DAY_MS) {
			let previousTs = firstTs;
			start += 1;

			while (start < end) {
				const ts = new Date(completedDays[start].date).getTime();

				if (previousTs - ts !== DAY_MS) {
					break;
				}

				previousTs = ts;
				start += 1;
			}

			if (start >= end) {
				return { allStreaks: [], longestStreak: 0 };
			}
		}
	}

	const allStreaks: Streak[] = [];
	let longestStreak = 0;

	let streakLength = 1;
	let streakStart = completedDays[start].date;
	let streakEnd = completedDays[start].date;
	let previousTs = new Date(completedDays[start].date).getTime();

	for (let i = start + 1; i < end; i++) {
		const date = completedDays[i].date;
		const ts = new Date(date).getTime();

		if (previousTs - ts === DAY_MS) {
			streakLength += 1;
			streakStart = date;
		} else {
			allStreaks.push({ length: streakLength, start: streakStart, end: streakEnd });
			longestStreak = Math.max(longestStreak, streakLength);

			streakLength = 1;
			streakStart = date;
			streakEnd = date;
		}

		previousTs = ts;
	}

	// Extend the oldest streak when it starts in a previous year.
	for (let i = end; i < completedDays.length; i++) {
		const date = completedDays[i].date;
		const ts = new Date(date).getTime();

		if (previousTs - ts !== DAY_MS) {
			break;
		}

		streakLength += 1;
		streakStart = date;
		previousTs = ts;
	}

	allStreaks.push({ length: streakLength, start: streakStart, end: streakEnd });
	longestStreak = Math.max(longestStreak, streakLength);

	return { allStreaks, longestStreak };
}

export { getYearStreaks };

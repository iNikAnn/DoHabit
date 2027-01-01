import type { CompletedDay } from '../model/types';
import { formatDate } from '@shared/lib/date-time';
import { DAY_MS } from '@shared/const';
import { type Streak } from '@shared/model';

interface HabitStreaks {
	allStreaks: Streak[];
	currentStreak: number;
	longestStreak: number;
}

/**
 * Calculates the current streak, longest streak, and all streaks
 * based on completed days.
 */
function getStreaks(completedDays: CompletedDay[]): HabitStreaks {
	const totalDays = completedDays.length;
	if (totalDays === 0) {
		return { allStreaks: [], currentStreak: 0, longestStreak: 0 };
	}

	const allStreaks: Streak[] = [];
	let longestStreak = 0;

	let streakLength = 1;
	let streakStart = completedDays[0].date;
	let streakEnd = completedDays[0].date;
	let previousTs = new Date(completedDays[0].date).getTime();

	for (let i = 1; i < totalDays; i++) {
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

	allStreaks.push({ length: streakLength, start: streakStart, end: streakEnd });
	longestStreak = Math.max(longestStreak, streakLength);

	const todayMs = new Date(formatDate(new Date())).getTime();
	const lastCompletedMs = new Date(completedDays[0].date).getTime();
	const daysSinceLastCompletion = (todayMs - lastCompletedMs) / DAY_MS;

	// Streak is active if the last completion was today or yesterday
	const isStreakActive = daysSinceLastCompletion >= 0 && daysSinceLastCompletion <= 1;
	const currentStreak = isStreakActive ? allStreaks[0].length : 0;

	return { allStreaks, currentStreak, longestStreak };
}

export { getStreaks };

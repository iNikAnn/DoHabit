import type { CompletedDay } from '../model/types';
import { formatDate } from '@shared/lib/date-time';
import { DAY_MS } from '@shared/const';

/**
 * Returns the currently active streak length.
 * A streak is active when the last completion was today or yesterday.
 */
function getCurrentStreak(completedDays: CompletedDay[]): number {
	const newestDay = completedDays.at(0);
	if (!newestDay) return 0;

	const todayMs = new Date(formatDate(new Date())).getTime();
	const lastCompletedMs = new Date(newestDay.date).getTime();
	const daysSinceLastCompletion = (todayMs - lastCompletedMs) / DAY_MS;

	if (daysSinceLastCompletion < 0 || daysSinceLastCompletion > 1) {
		return 0;
	}

	let streakLength = 1;
	let previousTs = lastCompletedMs;

	for (let i = 1; i < completedDays.length; i++) {
		const ts = new Date(completedDays[i].date).getTime();

		if (previousTs - ts !== DAY_MS) {
			break;
		}

		streakLength += 1;
		previousTs = ts;
	}

	return streakLength;
}

export { getCurrentStreak };

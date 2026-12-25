import type { Habit, ClearHabitShare } from '../types';
import updateHabitById from '../../lib/updateHabitById';

interface Params {
	habits: Habit[];
	payload: ClearHabitShare['payload'];
}

/**
 * Clears stored share credentials from a habit.
 */
function clearHabitShare(params: Params): Habit[] {
	const {
		habits,
		payload: { habitId }
	} = params;

	return updateHabitById(habits, habitId, (habit) => {
		const nextHabit = { ...habit };
		delete nextHabit.share;
		return nextHabit;
	});
}

export default clearHabitShare;

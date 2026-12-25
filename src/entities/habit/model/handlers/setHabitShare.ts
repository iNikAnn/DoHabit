import type { SetHabitShare, Habit } from '../types';
import updateHabitById from '../../lib/updateHabitById';

interface Params {
	habits: Habit[];
	payload: SetHabitShare['payload'];
}

/**
 * Stores share credentials on a habit.
 */
function setHabitShare(params: Params): Habit[] {
	const {
		habits,
		payload: {
			habitId,
			share
		}
	} = params;

	return updateHabitById(habits, habitId, (habit) => ({
		...habit,
		share
	}));
}

export default setHabitShare;

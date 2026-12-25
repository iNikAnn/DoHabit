import type { SetSharedHabitBy, SharedHabit } from '../types';
import updateSharedHabitById from '../../lib/updateSharedHabitById';

interface Params {
	sharedHabits: SharedHabit[];
	payload: SetSharedHabitBy['payload'];
}

/**
 * Sets or removes the local label of a shared habit.
 */
function setSharedHabitBy(params: Params): SharedHabit[] {
	const {
		sharedHabits,
		payload: { shareId, by }
	} = params;
	const normalizedBy = by?.trim();

	return updateSharedHabitById(sharedHabits, shareId, (sharedHabit) => {
		const nextSharedHabit = { ...sharedHabit };

		if (normalizedBy) {
			nextSharedHabit.by = normalizedBy;
		} else {
			delete nextSharedHabit.by;
		}

		return nextSharedHabit;
	});
}

export default setSharedHabitBy;

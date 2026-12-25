import type { SharedHabit } from '../model/types';

/**
 * Generic helper to update a specific shared habit in the list.
 */
function updateSharedHabitById(
	sharedHabits: SharedHabit[],
	shareId: string,
	updateFn: (sharedHabit: SharedHabit) => SharedHabit
): SharedHabit[] {
	return sharedHabits.map((sharedHabit) => (
		sharedHabit.shareId === shareId
			? updateFn(sharedHabit)
			: sharedHabit
	));
}

export default updateSharedHabitById;

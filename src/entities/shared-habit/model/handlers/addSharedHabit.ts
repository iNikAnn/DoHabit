import type { AddSharedHabit, SharedHabit } from '../types';

interface Params {
	sharedHabits: SharedHabit[];
	payload: AddSharedHabit['payload'];
}

/**
 * Adds a shared habit or updates its owner snapshot when already present.
 */
function addSharedHabit(params: Params): SharedHabit[] {
	const {
		sharedHabits,
		payload: { sharedHabit }
	} = params;

	const exists = sharedHabits.some((h) => h.shareId === sharedHabit.shareId);

	if (!exists) {
		return [...sharedHabits, sharedHabit];
	}

	// Keep local display values and added time for existing subscriptions
	return sharedHabits.map((h) => (
		h.shareId === sharedHabit.shareId
			? {
				...h,
				shareKey: sharedHabit.shareKey,
				revision: sharedHabit.revision,
				snapshot: sharedHabit.snapshot
			}
			: h
	));
}

export default addSharedHabit;

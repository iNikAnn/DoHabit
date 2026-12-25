import type { DeleteSharedHabit, SharedHabit } from '../types';

interface Params {
	sharedHabits: SharedHabit[];
	payload: DeleteSharedHabit['payload'];
}

/**
 * Removes a shared habit from the local list.
 */
function deleteSharedHabit(params: Params): SharedHabit[] {
	const {
		sharedHabits,
		payload: { shareId }
	} = params;

	return sharedHabits.filter((sharedHabit) => sharedHabit.shareId !== shareId);
}

export default deleteSharedHabit;

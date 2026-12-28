import type { SharedHabitLoadResult } from '../model/types';

/**
 * Counts removed shared habits from a batch of refresh results.
 */
function countRemovedSharedHabits(
	results: ReadonlyArray<SharedHabitLoadResult | null>
): number {
	return results.filter((result) => result?.status === 'not-found').length;
}

export { countRemovedSharedHabits };

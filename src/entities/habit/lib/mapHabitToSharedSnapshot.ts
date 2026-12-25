import type { Habit, SharedHabitSnapshotV1 } from '../model/types';

/** Covers the compact calendar's maximum of 140 days with a reserve. */
const MAX_SHARED_COMPLETED_DAYS = 150;

/**
 * Converts a local habit into the public shared snapshot.
 */
export function mapHabitToSharedSnapshot(habit: Habit): SharedHabitSnapshotV1 {
	const completedDays = habit.completedDays
		.slice(0, MAX_SHARED_COMPLETED_DAYS)
		.map(({ date }) => date);

	return {
		schemaVersion: 1,
		title: habit.title,
		iconTitle: habit.iconTitle,
		colorIndex: habit.colorIndex,
		completedDays
	};
}

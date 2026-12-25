import type { SharedHabitSnapshotV1 } from '@entities/habit';

export interface SharedHabit {
	shareId: string;
	shareKey: string;
	revision: number;

	// Last decrypted owner snapshot
	snapshot: SharedHabitSnapshotV1;

	// Local display values initialized from the snapshot
	title: string;
	iconTitle: string;
	colorIndex: number;

	addedAt: number;
}

// actions
export interface AddSharedHabit {
	type: 'addSharedHabit';
	payload: {
		sharedHabit: SharedHabit;
	};
}

export type SharedHabitAction =
	| AddSharedHabit;

export interface SharedHabitState {
	sharedHabits: SharedHabit[];

	sharedHabitsDispatch: (action: SharedHabitAction) => void;

	refreshingShareIds: Record<string, boolean>;
	setSharedHabitRefreshing: (shareId: string, isRefreshing: boolean) => void;

	_hasHydrated: boolean;
	setHasHydrated: (state: boolean) => void;
}

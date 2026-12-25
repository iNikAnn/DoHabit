import type { SharedHabitSnapshotV1 } from '@entities/habit';

export interface SharedHabit {
	shareId: string;
	shareKey: string;

	// Last decrypted owner snapshot
	snapshot: SharedHabitSnapshotV1;

	// Optional local label shown next to the shared icon
	by?: string;
}

// actions
export interface AddSharedHabit {
	type: 'addSharedHabit';
	payload: {
		sharedHabit: SharedHabit;
	};
}

export interface SetSharedHabitBy {
	type: 'setSharedHabitBy';
	payload: {
		shareId: string;
		by?: string;
	};
}

export interface DeleteSharedHabit {
	type: 'deleteSharedHabit';
	payload: {
		shareId: string;
	};
}

export type SharedHabitAction =
	| AddSharedHabit
	| SetSharedHabitBy
	| DeleteSharedHabit;

export interface SharedHabitState {
	sharedHabits: SharedHabit[];

	sharedHabitsDispatch: (action: SharedHabitAction) => void;

	refreshingShareIds: Record<string, boolean>;
	setSharedHabitRefreshing: (shareId: string, isRefreshing: boolean) => void;

	_hasHydrated: boolean;
	setHasHydrated: (state: boolean) => void;
}

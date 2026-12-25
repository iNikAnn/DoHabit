export interface CompletedDay {
	/** ISO date string (YYYY-MM-DD). */
	date: string;

	isCompYdayBtnUsed?: boolean;
}

export type SharedHabitSyncStatus = 'idle' | 'pending' | 'syncing' | 'error';

export interface HabitShare {
	shareId: string;
	shareKey: string;
	ownerSecret: string;
}

export interface Habit {
	id: string;
	title: string;
	colorIndex: number;
	iconTitle: string;

	frequency: number;
	currentProgress: number;
	lastActivityDate: string;

	/** Sorted in descending order (newest dates first). */
	completedDays: CompletedDay[];

	isArchived?: boolean;

	share?: HabitShare;

	/** Creation time as a Unix timestamp (ms). */
	createdAt: number;
}

export type SharedHabitDate = Habit['completedDays'][number]['date'];

export type SharedHabitSnapshotV1 = Pick<Habit,
	'title' | 'iconTitle' | 'colorIndex'
> & {
	schemaVersion: 1;
	completedDays: SharedHabitDate[];
};

export interface HabitData {
	title: string;
	frequency: string;
	colorIndex: string;
	iconTitle: string;
	order?: string;
}

// action types
export interface AddHabit {
	type: 'addHabit';
	payload: {
		data: HabitData;
	};
}

export interface EditHabit {
	type: 'editHabit';
	payload: {
		habitId: string;
		data: HabitData;
	};
}

export interface DeleteHabit {
	type: 'deleteHabit';
	payload: {
		habitId: string;
	};
}

export interface SetHabitArchiveStatus {
	type: 'setHabitArchiveStatus';
	payload: {
		habitId: string;
		isArchived: boolean;
	};
}

export interface SetHabitShare {
	type: 'setHabitShare';
	payload: {
		habitId: string;
		share: HabitShare;
	};
}

export interface ClearHabitShare {
	type: 'clearHabitShare';
	payload: {
		habitId: string;
	};
}

export interface UpdateProgress {
	type: 'updateProgress';
	payload: {
		habitId: string;
		isLongPress?: boolean;
	};
}

export interface ToggleYesterdayStatus {
	type: 'toggleYesterdayStatus';
	payload: {
		habitId: string;
		isYdayCompleted: boolean;
		isTodayCompleted: boolean;
	};
}

export type HabitAction =
	| AddHabit
	| EditHabit
	| DeleteHabit
	| SetHabitArchiveStatus
	| SetHabitShare
	| ClearHabitShare
	| UpdateProgress
	| ToggleYesterdayStatus;

export interface HabitState {
	habits: Habit[];
	habitsDispatch: (action: HabitAction) => void;

	_hasHydrated: boolean;
	setHasHydrated: (state: boolean) => void;
}
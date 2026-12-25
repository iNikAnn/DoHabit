import type { SharedHabitSnapshotV1 } from '@entities/habit';

// API
export interface SharedHabitRecord {
	shareId: string;
	encryptedSnapshot: string;
	revision: number;
}

export interface CreateSharedHabitPayload {
	shareId: string;
	encryptedSnapshot: string;
}

export interface CreateSharedHabitResponse {
	shareId: string;
	revision: number;
}

export interface UpdateSharedHabitPayload {
	shareId: string;
	encryptedSnapshot: string;
}

export interface UpdateSharedHabitResponse {
	shareId: string;
	revision: number;
}

// Model
export interface PreparedSharedHabit {
	shareId: string;
	shareKey: string;
	ownerSecret: string;
	encryptedSnapshot: string;
	code: string;
}

export type SharedHabitLoadResult =
	| {
		status: 'ok';
		shareId: string;
		shareKey: string;
		revision: number;
		snapshot: SharedHabitSnapshotV1;
	}
	| { status: 'invalid-code' }
	| { status: 'not-found' }
	| { status: 'network-error' }
	| { status: 'decrypt-error' }
	| { status: 'invalid-snapshot' };

export type SharedHabitLoadErrorStatus = Exclude<SharedHabitLoadResult['status'], 'ok'>;

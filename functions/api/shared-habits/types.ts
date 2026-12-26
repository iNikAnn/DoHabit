export interface SharedHabitRow {
	id: string;
	owner_token_hash: string;
	encrypted_snapshot: string;
	revision: number;
	created_at: number;
	updated_at: number;
}

export interface SharedHabitSnapshotRequest {
	shareId: string;
	encryptedSnapshot: string;
}

export interface RevokeSharedHabitRequest {
	shareId: string;
}

export interface GetSharedHabitResponse {
	shareId: string;
	encryptedSnapshot: string;
	revision: number;
}

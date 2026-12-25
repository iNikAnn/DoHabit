export interface SharedHabitRow {
	id: string;
	owner_token_hash: string;
	encrypted_snapshot: string;
	revision: number;
	created_at: number;
	updated_at: number;
}

export interface CreateSharedHabitRequest {
	shareId: string;
	encryptedSnapshot: string;
}

export interface UpdateSharedHabitRequest {
	shareId: string;
	encryptedSnapshot: string;
}

export interface RevokeSharedHabitRequest {
	shareId: string;
}

export interface SharedHabitMutationResponse {
	shareId: string;
	revision: number;
}

export interface GetSharedHabitResponse {
	shareId: string;
	encryptedSnapshot: string;
	revision: number;
}

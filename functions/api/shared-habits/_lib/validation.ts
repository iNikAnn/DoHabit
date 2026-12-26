import { HttpError } from './http';
import type { RevokeSharedHabitRequest, SharedHabitSnapshotRequest } from '../types';

/** Narrows unknown JSON values to plain objects. */
function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Rejects missing or blank string fields with a 400 error. */
function requireNonEmptyString(value: unknown): string {
	if (typeof value !== 'string' || !value.trim()) {
		throw new HttpError(400, 'Invalid payload');
	}

	return value;
}

/**
 * Parses a JSON request body or throws a 400 error.
 */
export async function readJsonBody(request: Request): Promise<unknown> {
	try {
		return await request.json();
	} catch {
		throw new HttpError(400, 'Invalid payload');
	}
}

/**
 * Reads and validates a snapshot create/update payload.
 */
export async function readSnapshotRequest(request: Request): Promise<SharedHabitSnapshotRequest> {
	const body = await readJsonBody(request);

	if (!isRecord(body)) {
		throw new HttpError(400, 'Invalid payload');
	}

	return {
		shareId: requireNonEmptyString(body.shareId),
		encryptedSnapshot: requireNonEmptyString(body.encryptedSnapshot)
	};
}

/**
 * Reads and validates a revoke payload.
 */
export async function readShareIdRequest(request: Request): Promise<RevokeSharedHabitRequest> {
	const body = await readJsonBody(request);

	if (!isRecord(body)) {
		throw new HttpError(400, 'Invalid payload');
	}

	return { shareId: requireNonEmptyString(body.shareId) };
}

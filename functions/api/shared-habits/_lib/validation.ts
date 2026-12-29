import { HttpError } from './http';
import type { RevokeSharedHabitRequest, SharedHabitSnapshotRequest } from '../types';

const MAX_ENCRYPTED_SNAPSHOT_BYTES = 128 * 1024;
const MAX_REQUEST_BODY_BYTES = 160 * 1024;
const textEncoder = new TextEncoder();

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

/** Rejects values whose UTF-8 representation exceeds the byte limit. */
function requireMaxBytes(value: string, maxBytes: number): string {
	if (textEncoder.encode(value).byteLength > maxBytes) {
		throw new HttpError(413, 'Payload Too Large');
	}

	return value;
}

/**
 * Parses a JSON request body or throws a 400/413 error.
 */
export async function readJsonBody(request: Request): Promise<unknown> {
	const contentLength = request.headers.get('Content-Length');

	if (contentLength !== null && Number(contentLength) > MAX_REQUEST_BODY_BYTES) {
		throw new HttpError(413, 'Payload Too Large');
	}

	const text = await request.text();

	if (textEncoder.encode(text).byteLength > MAX_REQUEST_BODY_BYTES) {
		throw new HttpError(413, 'Payload Too Large');
	}

	try {
		return JSON.parse(text) as unknown;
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
		encryptedSnapshot: requireMaxBytes(
			requireNonEmptyString(body.encryptedSnapshot),
			MAX_ENCRYPTED_SNAPSHOT_BYTES
		)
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

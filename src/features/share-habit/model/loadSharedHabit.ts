/* eslint-disable i18next/no-literal-string */

import type { SharedHabitSnapshotV1 } from '@entities/habit';
import { decryptJsonWithPassword, isEncryptedBackup } from '@shared/lib/crypto';
import { getSharedHabit, type SharedHabitRecord } from '../api/getSharedHabit';

type SharedHabitLoadResult =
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

function parseShareCode(code: string): { shareId: string; shareKey: string } | null {
	const parts = code.trim().split('.');

	if (parts.length !== 3 || parts[0] !== 'DH1' || !parts[1] || !parts[2]) {
		return null;
	}

	return {
		shareId: parts[1],
		shareKey: parts[2]
	};
}

function isSharedHabitSnapshot(value: unknown): value is SharedHabitSnapshotV1 {
	if (typeof value !== 'object' || value === null) return false;

	const snapshot = value as Partial<SharedHabitSnapshotV1>;

	return snapshot.schemaVersion === 1
		&& typeof snapshot.title === 'string'
		&& typeof snapshot.iconTitle === 'string'
		&& typeof snapshot.colorIndex === 'number'
		&& Array.isArray(snapshot.completedDays)
		&& snapshot.completedDays.every((date) => typeof date === 'string');
}

/**
 * Loads, decrypts, and validates a shared habit by its share code.
 */
async function loadSharedHabit(code: string): Promise<SharedHabitLoadResult> {
	const credentials = parseShareCode(code);

	if (!credentials) {
		return { status: 'invalid-code' };
	}

	const { shareId, shareKey } = credentials;

	// Fetch encrypted snapshot
	let record: SharedHabitRecord | null;

	try {
		record = await getSharedHabit(shareId);
	} catch (error) {
		console.error('Failed to load shared habit:', error);
		return { status: 'network-error' };
	}

	if (!record) {
		return { status: 'not-found' };
	}

	// Decrypt snapshot
	let decryptedJson: string;

	try {
		const envelope: unknown = JSON.parse(record.encryptedSnapshot);

		if (!isEncryptedBackup(envelope)) {
			return { status: 'decrypt-error' };
		}

		decryptedJson = await decryptJsonWithPassword(envelope, shareKey);
	} catch (error) {
		console.error('Failed to decrypt shared habit:', error);
		return { status: 'decrypt-error' };
	}

	// Validate snapshot
	let snapshot: unknown;

	try {
		snapshot = JSON.parse(decryptedJson);
	} catch {
		return { status: 'invalid-snapshot' };
	}

	if (!isSharedHabitSnapshot(snapshot)) {
		return { status: 'invalid-snapshot' };
	}

	return {
		status: 'ok',
		shareId,
		shareKey,
		revision: record.revision,
		snapshot
	};
}

export { loadSharedHabit };
export type { SharedHabitLoadResult };

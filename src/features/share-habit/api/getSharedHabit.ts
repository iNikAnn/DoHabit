import type { SharedHabitRecord } from '../model/types';

/**
 * Loads an encrypted shared habit snapshot from the backend.
 * Returns null when the share does not exist or was revoked.
 */
async function getSharedHabit(shareId: string): Promise<SharedHabitRecord | null> {
	const res = await fetch(
		`/api/shared-habits/get?shareId=${encodeURIComponent(shareId)}`
	);

	if (res.status === 404) return null;

	if (!res.ok) {
		throw new Error('Failed to get shared habit');
	}

	return await res.json() as SharedHabitRecord;
}

export { getSharedHabit };

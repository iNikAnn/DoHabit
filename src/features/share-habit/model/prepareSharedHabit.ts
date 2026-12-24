import { mapHabitToSharedSnapshot } from '@entities/habit/lib/mapHabitToSharedSnapshot';
import type { Habit } from '@entities/habit/model/types';
import { encryptJsonWithPassword } from '@shared/lib/crypto';

interface PreparedSharedHabit {
	shareId: string;
	shareKey: string;
	ownerSecret: string;
	encryptedSnapshot: string;
	code: string;
}

/**
 * Builds a share code from its credentials.
 */
function createShareCode(shareId: string, shareKey: string): string {
	return `DH1.${shareId}.${shareKey}`;
}

/**
 * Prepares share credentials and the encrypted snapshot before upload.
 */
async function prepareSharedHabit(
	habit: Habit
): Promise<PreparedSharedHabit> {
	const shareId = crypto.randomUUID();
	const shareKey = crypto.randomUUID();
	const ownerSecret = crypto.randomUUID();
	const snapshot = mapHabitToSharedSnapshot(habit);
	const encryptedSnapshot = await encryptJsonWithPassword(JSON.stringify(snapshot), shareKey);

	return {
		shareId,
		shareKey,
		ownerSecret,
		encryptedSnapshot,
		code: createShareCode(shareId, shareKey)
	};
}

export { createShareCode, prepareSharedHabit };

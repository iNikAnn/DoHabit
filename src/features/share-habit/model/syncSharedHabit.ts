import { retry } from 'es-toolkit';
import { habitsStore } from '@entities/habit';
import { updateSharedHabit } from '../api/updateSharedHabit';
import { prepareSharedSnapshot } from '../lib/prepareSharedHabit';

const MAX_RETRIES = 5;
const RETRY_BASE_DELAY_MS = 2000;

async function sendLatestSnapshot(habitId: string): Promise<void> {
	// Read on every attempt: the habit may have changed since the last one
	const habit = habitsStore.getState().habits.find(({ id }) => id === habitId);

	if (!habit?.share) return;

	const { shareId, shareKey, ownerSecret } = habit.share;
	const encryptedSnapshot = await prepareSharedSnapshot(habit, shareKey);
	await updateSharedHabit({ shareId, encryptedSnapshot }, ownerSecret);
}

/**
 * Uploads the latest snapshot of a shared habit.
 * Failed attempts are retried with increasing delay until the signal is aborted.
 */
function syncSharedHabit(habitId: string, signal: AbortSignal): Promise<void> {
	return retry(() => sendLatestSnapshot(habitId), {
		signal,
		delay: (attempt) => RETRY_BASE_DELAY_MS * 2 ** attempt,
		// Unlike `retries`, this does not wait again after the last attempt
		shouldRetry: (_error, attempt) => !signal.aborted && attempt < MAX_RETRIES
	});
}

export { syncSharedHabit };

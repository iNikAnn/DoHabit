import { retry } from 'es-toolkit';
import { habitsStore } from '@entities/habit';
import { updateSharedHabit } from '../api/updateSharedHabit';
import { prepareSharedSnapshot } from '../lib/prepareSharedHabit';

const RETRY_DELAYS_SECONDS = [2, 3, 5, 8, 13, 21];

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
 * Failed attempts are retried with Fibonacci backoff until the signal is aborted
 * or the retry delays are exhausted.
 */
function syncSharedHabit(habitId: string, signal: AbortSignal): Promise<void> {
	return retry(() => sendLatestSnapshot(habitId), {
		signal,
		delay: (attempt) => RETRY_DELAYS_SECONDS[attempt] * 1000,
		// Unlike `retries`, this does not wait again after the last attempt
		shouldRetry: (_error, attempt) => (
			!signal.aborted && attempt < RETRY_DELAYS_SECONDS.length
		)
	});
}

export { syncSharedHabit };

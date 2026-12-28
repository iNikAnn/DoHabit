import type { SharedHabit, SharedHabitState } from '@entities/shared-habit';
import { loadSharedHabit } from '../lib/loadSharedHabit';
import { createShareCode } from '../lib/prepareSharedHabit';
import type { SharedHabitLoadResult } from './types';

interface RefreshSharedHabitParams {
	sharedHabit: SharedHabit;
	dispatch: SharedHabitState['sharedHabitsDispatch'];
	setRefreshing: SharedHabitState['setSharedHabitRefreshing'];
}

interface PendingRefresh {
	promise: Promise<SharedHabitLoadResult | null>;
	controller: AbortController;
	setRefreshing: SharedHabitState['setSharedHabitRefreshing'];
}

const inFlightRefreshes = new Map<string, PendingRefresh>();

async function executeRefresh(
	params: RefreshSharedHabitParams,
	controller: AbortController
): Promise<SharedHabitLoadResult | null> {
	const {
		sharedHabit,
		dispatch
	} = params;

	const { shareId } = sharedHabit;

	const res = await loadSharedHabit(
		createShareCode(shareId, sharedHabit.shareKey),
		controller.signal
	);

	if (controller.signal.aborted) return null;

	if (res.status === 'ok') {
		dispatch({
			type: 'addSharedHabit',
			payload: {
				sharedHabit: {
					shareId: res.shareId,
					shareKey: res.shareKey,
					snapshot: res.snapshot
				}
			}
		});
	}

	// A revoked share no longer exists on the owner side
	if (res.status === 'not-found') {
		dispatch({
			type: 'deleteSharedHabit',
			payload: { shareId }
		});
	}

	return res;
}

/**
 * Reloads one shared habit from the owner and updates the local snapshot.
 * Concurrent refreshes for the same share reuse the active request.
 */
function refreshSharedHabit(params: RefreshSharedHabitParams): Promise<SharedHabitLoadResult | null> {
	const { shareId } = params.sharedHabit;
	const existingRefresh = inFlightRefreshes.get(shareId);

	if (existingRefresh) return existingRefresh.promise;

	const controller = new AbortController();
	params.setRefreshing(shareId, true);

	const refreshPromise = executeRefresh(params, controller).finally(() => {
		const pending = inFlightRefreshes.get(shareId);

		if (pending?.controller !== controller) return;

		inFlightRefreshes.delete(shareId);
		params.setRefreshing(shareId, false);
	});

	inFlightRefreshes.set(shareId, {
		promise: refreshPromise,
		controller,
		setRefreshing: params.setRefreshing
	});

	return refreshPromise;
}

/**
 * Aborts an active refresh and clears its runtime loading state.
 */
function cancelSharedHabitRefresh(shareId: string): void {
	const pending = inFlightRefreshes.get(shareId);

	if (!pending) return;

	inFlightRefreshes.delete(shareId);
	pending.controller.abort();
	pending.setRefreshing(shareId, false);
}

export { refreshSharedHabit, cancelSharedHabitRefresh };

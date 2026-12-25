import type { SharedHabit, SharedHabitState } from '@entities/shared-habit';
import { loadSharedHabit } from './loadSharedHabit';
import { createShareCode } from './prepareSharedHabit';
import type { SharedHabitLoadResult } from './types';

interface RefreshSharedHabitParams {
	sharedHabit: SharedHabit;
	dispatch: SharedHabitState['sharedHabitsDispatch'];
	setRefreshing: SharedHabitState['setSharedHabitRefreshing'];
}

const inFlightRefreshes = new Map<string, Promise<SharedHabitLoadResult>>();

async function executeRefresh(params: RefreshSharedHabitParams): Promise<SharedHabitLoadResult> {
	const {
		sharedHabit,
		dispatch,
		setRefreshing
	} = params;

	const { shareId } = sharedHabit;

	try {
		const res = await loadSharedHabit(
			createShareCode(shareId, sharedHabit.shareKey)
		);

		if (res.status === 'ok') {
			dispatch({
				type: 'addSharedHabit',
				payload: {
					sharedHabit: {
						shareId: res.shareId,
						shareKey: res.shareKey,
						revision: res.revision,
						snapshot: res.snapshot,
						title: res.snapshot.title,
						iconTitle: res.snapshot.iconTitle,
						colorIndex: res.snapshot.colorIndex,
						addedAt: sharedHabit.addedAt
					}
				}
			});
		}

		return res;
	} finally {
		inFlightRefreshes.delete(shareId);
		setRefreshing(shareId, false);
	}
}

/**
 * Reloads one shared habit from the owner and updates the local snapshot.
 * Concurrent refreshes for the same share reuse the active request.
 */
function refreshSharedHabit(params: RefreshSharedHabitParams): Promise<SharedHabitLoadResult> {
	const { shareId } = params.sharedHabit;

	const existingRefresh = inFlightRefreshes.get(shareId);
	if (existingRefresh) return existingRefresh;

	params.setRefreshing(shareId, true);

	const refresh = executeRefresh(params);
	inFlightRefreshes.set(shareId, refresh);
	return refresh;
}

export { refreshSharedHabit };

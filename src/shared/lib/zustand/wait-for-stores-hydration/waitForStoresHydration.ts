const DEFAULT_HYDRATION_TIMEOUT_MS = 3_000;

interface HydratableStore {
	getState: () => { _hasHydrated: boolean };
	subscribe: (listener: () => void) => () => void;
}

/**
 * Waits for a persisted Zustand store to finish hydration.
 */
function waitForStoreHydration(
	store: HydratableStore,
	timeoutMs: number
): Promise<void> {
	if (store.getState()._hasHydrated) {
		return Promise.resolve();
	}

	return new Promise((resolve, reject) => {
		// Placeholder allows cleanup to run before the real subscription is stored.
		let unsubscribe = () => { };

		// Release the timer and store subscription on either outcome.
		const cleanup = () => {
			clearTimeout(timer);
			unsubscribe();
		};

		const check = () => {
			if (!store.getState()._hasHydrated) return;

			cleanup();
			resolve();
		};

		// Reject instead of downloading an incomplete backup if hydration never finishes.
		const timer = setTimeout(() => {
			cleanup();
			reject(new Error('Timed out waiting for app data to hydrate.'));
		}, timeoutMs);

		// Subscribe before the immediate check to avoid missing a hydration update.
		unsubscribe = store.subscribe(check);
		// Handles stores that finished hydrating before the subscription.
		check();
	});
}

/**
 * Waits for all persisted stores to finish hydration.
 */
async function waitForStoresHydration(
	stores: HydratableStore[],
	timeoutMs = DEFAULT_HYDRATION_TIMEOUT_MS
): Promise<void> {
	await Promise.all(stores.map((store) => waitForStoreHydration(store, timeoutMs)));
}

export { waitForStoresHydration };

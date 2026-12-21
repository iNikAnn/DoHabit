import { afterEach, describe, expect, test, vi } from 'vitest';
import { waitForStoresHydration } from './waitForStoresHydration';

function createStore(initiallyHydrated = false) {
	let hydrated = initiallyHydrated;
	let listener: (() => void) | undefined;
	const unsubscribe = vi.fn();

	const store = {
		getState: () => ({ _hasHydrated: hydrated }),
		subscribe: (fn: () => void) => {
			listener = fn;
			return unsubscribe;
		}
	};

	return {
		store,
		hydrate: () => {
			hydrated = true;
			listener?.();
		},
		unsubscribe
	};
}

describe('waitForStoresHydration', () => {
	afterEach(() => {
		vi.useRealTimers();
	});

	test('resolves immediately when all stores are already hydrated', async () => {
		const first = createStore(true);
		const second = createStore(true);

		await expect(waitForStoresHydration([
			first.store,
			second.store
		])).resolves.toBeUndefined();
		expect(first.unsubscribe).not.toHaveBeenCalled();
		expect(second.unsubscribe).not.toHaveBeenCalled();
	});

	test('waits for all stores to finish hydration', async () => {
		const first = createStore();
		const second = createStore();
		let resolved = false;

		const promise = waitForStoresHydration([
			first.store,
			second.store
		]).then(() => {
			resolved = true;
		});

		first.hydrate();
		await Promise.resolve();
		expect(resolved).toBe(false);

		second.hydrate();
		await promise;

		expect(resolved).toBe(true);
		expect(first.unsubscribe).toHaveBeenCalledOnce();
		expect(second.unsubscribe).toHaveBeenCalledOnce();
	});

	test('rejects when hydration times out', async () => {
		vi.useFakeTimers();
		const pending = createStore();
		const promise = waitForStoresHydration([pending.store], 100);
		const expectation = expect(promise).rejects.toThrow();

		await vi.advanceTimersByTimeAsync(100);
		await expectation;

		expect(pending.unsubscribe).toHaveBeenCalledOnce();
	});
});

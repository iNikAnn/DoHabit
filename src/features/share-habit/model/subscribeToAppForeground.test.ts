import { describe, expect, test, vi } from 'vitest';
import { subscribeToAppForeground } from './subscribeToAppForeground';

function createTarget() {
	const listeners = new Map<string, Set<() => void>>();

	return {
		addEventListener(type: string, listener: () => void) {
			const set = listeners.get(type) ?? new Set();
			set.add(listener);
			listeners.set(type, set);
		},
		removeEventListener(type: string, listener: () => void) {
			listeners.get(type)?.delete(listener);
		},
		dispatch(type: string) {
			listeners.get(type)?.forEach((listener) => listener());
		}
	};
}

describe('subscribeToAppForeground', () => {
	test('reacts to visibilitychange, focus and pageshow', () => {
		const windowTarget = createTarget();
		const documentTarget = { ...createTarget(), visibilityState: 'visible' as DocumentVisibilityState };
		const onForeground = vi.fn();

		const unsubscribe = subscribeToAppForeground(onForeground, { windowTarget, documentTarget });

		documentTarget.dispatch('visibilitychange');
		windowTarget.dispatch('focus');
		windowTarget.dispatch('pageshow');
		expect(onForeground).toHaveBeenCalledTimes(3);

		unsubscribe();

		documentTarget.dispatch('visibilitychange');
		windowTarget.dispatch('focus');
		windowTarget.dispatch('pageshow');
		expect(onForeground).toHaveBeenCalledTimes(3);
	});

	test('ignores visibilitychange while document is hidden', () => {
		const windowTarget = createTarget();
		const documentTarget = { ...createTarget(), visibilityState: 'hidden' as DocumentVisibilityState };
		const onForeground = vi.fn();

		subscribeToAppForeground(onForeground, { windowTarget, documentTarget });

		documentTarget.dispatch('visibilitychange');
		expect(onForeground).not.toHaveBeenCalled();
	});
});

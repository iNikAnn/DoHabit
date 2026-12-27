import { beforeEach, describe, expect, test, vi } from 'vitest';
import { useDialogStore } from './store';

const dialog = (title: string) => ({ title });

beforeEach(() => {
	useDialogStore.setState({
		content: null,
		dialogId: 0,
		queue: []
	});
});

describe('dialog store', () => {
	test('opens immediately when no dialog is shown', () => {
		const first = dialog('First');

		useDialogStore.getState().open(first);

		const state = useDialogStore.getState();

		expect(state.content).toBe(first);
		expect(state.queue).toEqual([]);
		expect(state.dialogId).toBeGreaterThan(0);
	});

	test('queues subsequent dialogs while one is open', () => {
		const first = dialog('First');
		const second = dialog('Second');

		useDialogStore.getState().open(first);
		useDialogStore.getState().open(second);

		const state = useDialogStore.getState();

		expect(state.content).toBe(first);
		expect(state.queue).toEqual([second]);
	});

	test('closes current dialog and shows the next queued one', () => {
		const first = dialog('First');
		const second = dialog('Second');

		useDialogStore.getState().open(first);
		useDialogStore.getState().open(second);
		const previousId = useDialogStore.getState().dialogId;

		useDialogStore.getState().close();

		const state = useDialogStore.getState();

		expect(state.content).toBe(second);
		expect(state.queue).toEqual([]);
		expect(state.dialogId).toBeGreaterThan(previousId);

		useDialogStore.getState().close();

		expect(useDialogStore.getState().content).toBeNull();
	});

	test('clears the dialog and increments id when the queue is empty', () => {
		useDialogStore.getState().open(dialog('Only'));
		const previousId = useDialogStore.getState().dialogId;

		useDialogStore.getState().close();

		const state = useDialogStore.getState();

		expect(state.content).toBeNull();
		expect(state.dialogId).toBeGreaterThan(previousId);
	});

	test('replaces the current dialog explicitly and preserves the queue', () => {
		const first = dialog('First');
		const queued = dialog('Queued');
		const replacement = dialog('Replacement');

		useDialogStore.getState().open(first);
		useDialogStore.getState().open(queued);
		const previousId = useDialogStore.getState().dialogId;

		useDialogStore.getState().open(replacement, { replace: true });

		const state = useDialogStore.getState();

		expect(state.content).toBe(replacement);
		expect(state.queue).toEqual([queued]);
		expect(state.dialogId).toBeGreaterThan(previousId);
	});

	test('calls onClose for the closed dialog only', () => {
		const firstClose = vi.fn();
		const secondClose = vi.fn();

		useDialogStore.getState().open({ title: 'First', onClose: firstClose });
		useDialogStore.getState().open({ title: 'Second', onClose: secondClose });
		useDialogStore.getState().close();

		expect(firstClose).toHaveBeenCalledTimes(1);
		expect(secondClose).not.toHaveBeenCalled();
	});

	test('calls onClose when the current dialog is replaced', () => {
		const firstClose = vi.fn();
		const queuedClose = vi.fn();

		useDialogStore.getState().open({ title: 'First', onClose: firstClose });
		useDialogStore.getState().open({ title: 'Queued', onClose: queuedClose });
		useDialogStore.getState().open({ title: 'Replacement' }, { replace: true });

		expect(firstClose).toHaveBeenCalledTimes(1);
		expect(queuedClose).not.toHaveBeenCalled();
	});
});

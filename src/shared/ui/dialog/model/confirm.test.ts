import { beforeEach, describe, expect, test } from 'vitest';
import { confirmDialog } from './confirm';
import { useDialogStore } from './store';

const options = {
	title: 'Delete?',
	confirmLabel: 'Delete',
	cancelLabel: 'Cancel'
};

const clickAction = (index: number) => {
	const action = useDialogStore.getState().content?.actions?.[index];

	(action?.onClick as unknown as (() => void) | undefined)?.();
};

beforeEach(() => {
	useDialogStore.setState({
		content: null,
		dialogId: 0,
		queue: []
	});
});

describe('confirmDialog', () => {
	test('resolves true on confirm action', async () => {
		const promise = confirmDialog(options);

		clickAction(1);

		await expect(promise).resolves.toBe(true);
	});

	test('resolves false on cancel action', async () => {
		const promise = confirmDialog(options);

		clickAction(0);

		await expect(promise).resolves.toBe(false);
	});

	test('resolves false when the dialog is closed', async () => {
		const promise = confirmDialog(options);

		useDialogStore.getState().close();

		await expect(promise).resolves.toBe(false);
	});

	test('hides the default close action', () => {
		void confirmDialog(options);

		const content = useDialogStore.getState().content;

		expect(content?.hideCloseAction).toBe(true);
		expect(content?.actions).toHaveLength(2);
	});
});

import { beforeEach, describe, expect, test, vi } from 'vitest';

const {
	copyToClipboardMock,
	toastSuccessMock,
	toastErrorMock,
	tMock
} = vi.hoisted(() => ({
	copyToClipboardMock: vi.fn(),
	toastSuccessMock: vi.fn(),
	toastErrorMock: vi.fn(),
	tMock: vi.fn((key: string) => key)
}));

vi.mock('@shared/lib/dom', () => ({
	copyToClipboard: copyToClipboardMock
}));

vi.mock('sonner', () => ({
	toast: {
		success: toastSuccessMock,
		error: toastErrorMock
	}
}));

vi.mock('i18next', () => ({
	t: tMock
}));

import { copyText } from './copyText';

describe('copyText', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	test('copies text and shows success toast by default', async () => {
		copyToClipboardMock.mockResolvedValue(true);

		await expect(copyText('hello')).resolves.toBe(true);
		expect(copyToClipboardMock).toHaveBeenCalledWith({ text: 'hello' });
		expect(toastSuccessMock).toHaveBeenCalledWith('common.notifications.copySuccess');
		expect(toastErrorMock).not.toHaveBeenCalled();
	});

	test('shows error toast by default when copy fails', async () => {
		copyToClipboardMock.mockResolvedValue(false);

		await expect(copyText('hello')).resolves.toBe(false);
		expect(toastErrorMock).toHaveBeenCalledWith('common.notifications.copyError');
		expect(toastSuccessMock).not.toHaveBeenCalled();
	});

	test('allows custom toast messages', async () => {
		copyToClipboardMock.mockResolvedValue(true);

		await copyText('hello', {
			successMessage: 'Saved',
			errorMessage: 'Failed'
		});

		expect(toastSuccessMock).toHaveBeenCalledWith('Saved');
		expect(tMock).not.toHaveBeenCalled();

		copyToClipboardMock.mockResolvedValue(false);

		await copyText('hello', {
			successMessage: 'Saved',
			errorMessage: 'Failed'
		});

		expect(toastErrorMock).toHaveBeenCalledWith('Failed');
	});
});

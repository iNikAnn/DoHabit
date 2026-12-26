import html2canvas from 'html2canvas-pro';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { takeScreenshot } from './takeScreenshot';

vi.mock('html2canvas-pro', () => ({ default: vi.fn() }));
vi.mock('i18next', () => ({ default: { t: (key: string) => key } }));

describe('takeScreenshot', () => {
	const element = { offsetWidth: 300, offsetHeight: 200 } as HTMLElement;
	const alert = vi.fn();
	const share = vi.fn();
	const toBlob = vi.fn();

	function mockCanvasBlob(blob: Blob | null) {
		toBlob.mockImplementation((callback: BlobCallback) => callback(blob));
	}

	beforeEach(() => {
		vi.resetAllMocks();
		vi.stubGlobal('navigator', { share });
		vi.stubGlobal('window', { alert, navigator });
		vi.mocked(html2canvas).mockResolvedValue({ toBlob } as unknown as HTMLCanvasElement);
		mockCanvasBlob(new Blob(['image']));
	});

	afterEach(() => {
		vi.restoreAllMocks();
		vi.unstubAllGlobals();
	});

	test('shows an alert when sharing is not supported', async () => {
		vi.stubGlobal('navigator', {});

		await takeScreenshot(element);

		expect(alert).toHaveBeenCalledExactlyOnceWith('habits.share.notSupported');
		expect(html2canvas).not.toHaveBeenCalled();
	});

	test('captures the element on a black background with a 20px margin', async () => {
		await takeScreenshot(element);

		expect(html2canvas).toHaveBeenCalledExactlyOnceWith(
			element,
			expect.objectContaining({
				backgroundColor: 'black',
				x: -20,
				y: -20,
				width: 340,
				height: 240
			})
		);
	});

	test('ignores only elements marked with data-screenshot-ignore', async () => {
		await takeScreenshot(element);

		const options = vi.mocked(html2canvas).mock.calls[0][1];
		const createElementStub = (attributes: Record<string, string>) => ({
			getAttribute: (name: string) => attributes[name] ?? null
		}) as Element;

		expect(options?.ignoreElements?.(createElementStub({ 'data-screenshot-ignore': 'true' }))).toBe(true);
		expect(options?.ignoreElements?.(createElementStub({}))).toBe(false);
	});

	test('shares the screenshot as a JPEG file', async () => {
		vi.spyOn(Date, 'now').mockReturnValue(1234567890);

		await takeScreenshot(element);

		expect(toBlob).toHaveBeenCalledExactlyOnceWith(expect.any(Function), 'image/jpeg', 1);
		expect(share).toHaveBeenCalledExactlyOnceWith({
			title: 'habits.share.title',
			text: 'habits.share.desc',
			files: [expect.any(File)]
		});

		const [file] = share.mock.calls[0][0].files;

		expect(file.name).toBe('DoHabit_1234567890.jpg');
		expect(file.type).toBe('image/jpeg');
		expect(await file.text()).toBe('image');
		expect(alert).not.toHaveBeenCalled();
	});

	test('shows an alert when the image cannot be created', async () => {
		mockCanvasBlob(null);

		await takeScreenshot(element);

		expect(alert).toHaveBeenCalledExactlyOnceWith('habits.share.error');
		expect(share).not.toHaveBeenCalled();
	});

	test('logs an error when sharing fails', async () => {
		const error = new Error('Share canceled');
		const consoleError = vi
			.spyOn(console, 'error')
			.mockImplementation(() => undefined);

		share.mockRejectedValue(error);

		await expect(takeScreenshot(element)).resolves.toBeUndefined();
		expect(consoleError).toHaveBeenCalledWith(expect.any(String), error);
	});
});

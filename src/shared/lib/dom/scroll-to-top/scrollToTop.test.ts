import { afterEach, describe, expect, test, vi } from 'vitest';
import { scrollToTop } from './scrollToTop';

describe('scrollToTop', () => {
	afterEach(() => {
		vi.unstubAllGlobals();
	});

	test('scrolls the window to the top with smooth behavior by default', () => {
		const scrollTo = vi.fn();
		vi.stubGlobal('window', { scrollTo });

		scrollToTop();

		expect(scrollTo).toHaveBeenCalledTimes(1);
		expect(scrollTo).toHaveBeenCalledWith({
			top: 0,
			behavior: 'smooth'
		});
	});

	test('uses the requested scroll behavior for the window', () => {
		const scrollTo = vi.fn();
		vi.stubGlobal('window', { scrollTo });

		scrollToTop(undefined, { behavior: 'instant' });

		expect(scrollTo).toHaveBeenCalledTimes(1);
		expect(scrollTo).toHaveBeenCalledWith({
			top: 0,
			behavior: 'instant'
		});
	});

	test('scrolls a supplied element instead of the window', () => {
		const elementScrollTo = vi.fn();
		const windowScrollTo = vi.fn();
		const element = { scrollTo: elementScrollTo } as unknown as Element;
		vi.stubGlobal('window', { scrollTo: windowScrollTo });

		scrollToTop(element, { behavior: 'auto' });

		expect(elementScrollTo).toHaveBeenCalledTimes(1);
		expect(elementScrollTo).toHaveBeenCalledWith({
			top: 0,
			behavior: 'auto'
		});
		expect(windowScrollTo).not.toHaveBeenCalled();
	});

	test('falls back to the window when the element is null', () => {
		const scrollTo = vi.fn();
		vi.stubGlobal('window', { scrollTo });

		scrollToTop(null);

		expect(scrollTo).toHaveBeenCalledTimes(1);
		expect(scrollTo).toHaveBeenCalledWith({
			top: 0,
			behavior: 'smooth'
		});
	});
});

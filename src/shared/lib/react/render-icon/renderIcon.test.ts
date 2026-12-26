import { createElement, forwardRef } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, test } from 'vitest';
import { renderIcon } from './renderIcon';

type TestIconProps = {
	size?: number;
};

function TestIcon({ size }: TestIconProps) {
	return createElement('svg', { width: size });
}

const RefIcon = forwardRef<SVGSVGElement, TestIconProps>(({ size }, ref) =>
	createElement('svg', { ref, height: size })
);

describe('renderIcon', () => {
	test('returns an existing element unchanged', () => {
		const element = createElement(TestIcon, { size: 16 });

		expect(renderIcon(element, { size: 32 })).toBe(element);
	});

	test('renders a string as an image with empty alt text by default', () => {
		const markup = renderToStaticMarkup(renderIcon('/icon.png'));

		expect(markup).toContain('<img src="/icon.png" alt=""/>');
	});

	test('passes props to the image', () => {
		const markup = renderToStaticMarkup(
			renderIcon('/icon.png', { alt: 'Habit icon', width: 24 })
		);

		expect(markup).toContain('<img src="/icon.png" alt="Habit icon" width="24"/>');
	});

	test('renders a function component with props', () => {
		const markup = renderToStaticMarkup(renderIcon(TestIcon, { size: 24 }));

		expect(markup).toBe('<svg width="24"></svg>');
	});

	test('renders a forwardRef component with props', () => {
		const markup = renderToStaticMarkup(renderIcon(RefIcon, { size: 24 }));

		expect(markup).toBe('<svg height="24"></svg>');
	});

	test.each([null, undefined, true, false, 0])('returns null for %s', (icon) => {
		expect(renderIcon(icon)).toBeNull();
	});
});

import { describe, expect, test } from 'vitest';
import { getModalPath, getNavigationTarget } from './helpers';

describe('router helpers', () => {
	describe('getModalPath', () => {
		test('should return root when route mapping is missing', () => {
			expect(getModalPath('UNKNOWN_ROUTE' as any)).toBe('/');
		});

		test('should return the correct modal path', () => {
			expect(getModalPath('MENU')).toBe('/modal/menu');
			expect(getModalPath('STATISTICS')).toBe('/modal/habit-statistics');
		});
	});

	describe('getNavigationTarget', () => {
		test('should return navigation path and state', () => {
			const state = {
				modalTitle: 'Diary',
				habitId: 'habit-1'
			};

			expect(getNavigationTarget('DIARY', state)).toEqual({
				to: '/modal/diary',
				state
			});
		});
	});
});
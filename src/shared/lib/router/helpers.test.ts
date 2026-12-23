import { describe, expect, test } from 'vitest';
import { getModalPath, getNavigationTarget, getRouteKeyByPathname } from './helpers';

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

	describe('getRouteKeyByPathname', () => {
		test('should resolve route key from modal pathname', () => {
			expect(getRouteKeyByPathname('/modal/menu')).toBe('MENU');
			expect(getRouteKeyByPathname('/modal/habit-statistics')).toBe('STATISTICS');
			expect(getRouteKeyByPathname('/modal/menu/data-management/storage-info')).toBe('STORAGE_INFO');
		});

		test('should return undefined for non-modal pathnames', () => {
			expect(getRouteKeyByPathname('/')).toBeUndefined();
			expect(getRouteKeyByPathname('/modal/unknown')).toBeUndefined();
		});
	});

	describe('getNavigationTarget', () => {
		test('should return navigation path and state', () => {
			const state = {
				habitId: 'habit-1'
			};

			expect(getNavigationTarget('DIARY', state)).toEqual({
				to: '/modal/diary',
				state
			});
		});
	});
});
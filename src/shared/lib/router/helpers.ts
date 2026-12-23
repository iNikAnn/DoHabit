import { ROUTES } from './paths';
import type { AppRouteKey, PageState } from './types';

/**
 * Returns the absolute application path for a specific modal route.
 */
export const getModalPath = (key: AppRouteKey): string => {
	const path = ROUTES[key];
	if (!path) {
		console.error(`Missing route mapping for key: ${key}`);
		return '/';
	}

	return `/modal/${ROUTES[key]}`;
};

/**
 * Generates a typed route configuration object for navigation.
 */
export const getNavigationTarget = <T extends AppRouteKey>(route: T, state: PageState<T>) => {
	return {
		to: getModalPath(route),
		state
	};
};
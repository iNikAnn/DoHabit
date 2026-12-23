import { ROUTES } from './paths';
import type { AppRouteKey, PageState } from './types';

const ROUTE_KEY_BY_PATH = new Map<string, AppRouteKey>(
	Object.entries(ROUTES).map(([key, route]) => [
		`/modal/${route.path}`,
		key as AppRouteKey
	])
);

/**
 * Returns the absolute application path for a specific modal route.
 */
export const getModalPath = (key: AppRouteKey): string => {
	const route = ROUTES[key];
	if (!route) {
		console.error(`Missing route mapping for key: ${key}`);
		return '/';
	}

	return `/modal/${route.path}`;
};

/**
 * Resolves a modal route key from the current pathname.
 */
export const getRouteKeyByPathname = (pathname: string): AppRouteKey | undefined => {
	return ROUTE_KEY_BY_PATH.get(pathname);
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
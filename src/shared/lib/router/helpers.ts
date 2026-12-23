import { ROUTES } from './routes';
import type { AppRouteKey, PageState } from './types';

const ROUTE_KEY_BY_PATHNAME = new Map<string, AppRouteKey>(
	Object.entries(ROUTES).map(([key, route]) => [
		`/modal/${route.path}`,
		key as AppRouteKey
	])
);

/**
 * Returns the absolute application path for a specific modal route.
 */
export const getModalPath = (routeKey: AppRouteKey): string => {
	const route = ROUTES[routeKey];
	if (!route) {
		console.error(`Missing route mapping for key: ${routeKey}`);
		return '/';
	}

	return `/modal/${route.path}`;
};

/**
 * Resolves a modal route key from the current pathname.
 */
export const getRouteKeyByPathname = (pathname: string): AppRouteKey | undefined => {
	return ROUTE_KEY_BY_PATHNAME.get(pathname);
};

/**
 * Generates a typed route configuration object for navigation.
 */
export const getNavigationTarget = <T extends AppRouteKey>(routeKey: T, state: PageState<T>) => {
	return {
		to: getModalPath(routeKey),
		state
	};
};
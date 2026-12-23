import type { ROUTES } from './routes';

export type Direction = 'forward' | 'backward';

export type AppRouteKey = keyof typeof ROUTES;

export type KnownRouteStates<T extends { [K in keyof T]: K extends AppRouteKey ? unknown : never }> = T;

export type ExplicitRouteStates = KnownRouteStates<{
	DIARY: {
		habitId?: string;
		currentStreak?: number;
	};

	HABIT_EDITOR: {
		habitId?: string;
	};

	STATISTICS: {
		habitId: string;
	};
}>;

export type RouteStateMap = {
	[K in AppRouteKey]: K extends keyof ExplicitRouteStates
	? ExplicitRouteStates[K]
	: object;
};

export type PageState<T extends AppRouteKey> = {
	modalTitle?: string;
} & RouteStateMap[T];
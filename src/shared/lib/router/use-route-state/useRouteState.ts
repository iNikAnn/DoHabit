import { useLocation } from 'react-router';
import type { AppRouteKey, PageState } from '../types';

function useRouteState<T extends AppRouteKey>() {
	const { state } = useLocation();

	return (state ?? {}) as Partial<PageState<T>>;
}

export { useRouteState };
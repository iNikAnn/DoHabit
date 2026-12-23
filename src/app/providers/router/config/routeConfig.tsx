import { Navigate, type RouteObject } from 'react-router';
import { AchievementsPage } from '@pages/achievements';
import { AppearancePage } from '@pages/appearance';
import { ArchivePage } from '@pages/archive';
import { DataManagementPage } from '@pages/data-management';
import { DiaryPage } from '@pages/diary';
import { HabitEditorPage } from '@pages/habit-editor';
import { MainPage } from '@pages/main';
import { MenuPage } from '@pages/menu';
import { HabitStatisticsPage } from '@pages/habit-statistics';
import { ROUTES, type AppRouteKey } from '@shared/lib/router';
import { ModalLayout } from '@shared/ui';
import { StorageInfoPage } from '@pages/storage-info';
import { SupportPage } from '@pages/support';

/**
 * Individual route definitions for modal sub-pages.
 */
export const modalChildRoutes: Record<AppRouteKey, RouteObject> = {
	ACHIEVEMENTS: {
		path: ROUTES.ACHIEVEMENTS.path,
		element: <AchievementsPage />
	},
	APPEARANCE: {
		path: ROUTES.APPEARANCE.path,
		element: <AppearancePage />
	},
	ARCHIVE: {
		path: ROUTES.ARCHIVE.path,
		element: <ArchivePage />
	},
	DATA_MANAGEMENT: {
		path: ROUTES.DATA_MANAGEMENT.path,
		element: <DataManagementPage />
	},
	DIARY: {
		path: ROUTES.DIARY.path,
		element: <DiaryPage />
	},
	HABIT_EDITOR: {
		path: ROUTES.HABIT_EDITOR.path,
		element: <HabitEditorPage />
	},
	MENU: {
		path: ROUTES.MENU.path,
		element: <MenuPage />
	},
	STATISTICS: {
		path: ROUTES.STATISTICS.path,
		element: <HabitStatisticsPage />
	},
	STORAGE_INFO: {
		path: ROUTES.STORAGE_INFO.path,
		element: <StorageInfoPage />
	},
	SUPPORT: {
		path: ROUTES.SUPPORT.path,
		element: <SupportPage />
	}
};

/**
 * Global route configuration.
 *
 * Note: Most functional pages are rendered as sub-routes
 * inside ModalLayout via React Router Outlet.
 *
 * @see {@link ROUTES}
 */
export const routeConfig: RouteObject[] = [
	{
		path: '/',
		element: <MainPage />
	},
	{
		path: '/modal',
		element: <ModalLayout />,
		children: Object.values(modalChildRoutes)
	},
	{
		/* Fallback for undefined routes */
		path: '*',
		element: <Navigate to='/' />
	}
];
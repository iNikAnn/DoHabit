/**
 * Relative paths and default title keys for modal sub-routes.
 * Rendered via Outlet inside the ModalLayout.
 *
 * If a route requires navigation state, define it in `ExplicitRouteStates` (.types).
 */
export const ROUTES = {
	ACHIEVEMENTS: {
		path: 'menu/achievements',
		titleKey: 'achievements.title'
	},

	APPEARANCE: {
		path: 'menu/appearance',
		titleKey: 'menu.appearance.title'
	},

	ARCHIVE: {
		path: 'menu/archive',
		titleKey: 'menu.archive.title'
	},

	DATA_MANAGEMENT: {
		path: 'menu/data-management',
		titleKey: 'menu.dataManagement.title'
	},

	DIARY: {
		path: 'diary',
		titleKey: 'notes.title'
	},

	HABIT_EDITOR: {
		path: 'habit-editor',
		titleKey: 'habits.actions.createNew'
	},

	MENU: {
		path: 'menu',
		titleKey: 'menu.title'
	},

	STATISTICS: {
		path: 'habit-statistics',
		titleKey: 'habits.stats.title'
	},

	STORAGE_INFO: {
		path: 'menu/data-management/storage-info',
		titleKey: 'menu.dataManagement.info.storage.title'
	},

	SUPPORT: {
		path: 'menu/support',
		titleKey: 'menu.shared.support.title'
	}
} as const;
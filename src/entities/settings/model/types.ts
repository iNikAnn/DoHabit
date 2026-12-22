import type { AppLanguageCode } from '@shared/lib/i18n/types';

export type BackupReminderInterval = 'daily' | 'weekly' | 'monthly';

export interface Settings {
	// Appearance
	theme?: 'light' | 'dark';
	language?: AppLanguageCode;
	isAnimationsEnabled: boolean;

	// Onboarding
	hasSeenWelcome?: boolean;
	hasSeenStorageInfo?: boolean;

	// Calendar
	calendarView?: 'default' | 'compact';
	calendarHighlightToday: boolean;
	calendarShowDayNames: boolean;
	calendarShowDayNumbers: boolean;

	// Backup reminder
	backupReminderEnabled: boolean;
	backupReminderInterval: BackupReminderInterval;
	lastReminderShownAt?: number;
	lastBackupAt?: number;
}

export interface UpdateSettings {
	type: 'updateSettings';
	payload: Partial<Settings>;
}

export type SettingsAction =
	| UpdateSettings;

export interface SettingsState {
	settings: Settings;
	settingsDispatch: (action: SettingsAction) => void;
}
import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useSettingsStore } from '@entities/settings';
import { isBackupReminderDue } from '../lib/isBackupReminderDue';

/**
 * Shows a backup reminder on app start when the interval has elapsed.
 */
function useBackupReminder() {
	const { t } = useTranslation();
	const settings = useSettingsStore((s) => s.settings);
	const settingsDispatch = useSettingsStore((s) => s.settingsDispatch);

	// Run the check once per app launch
	const isInitialCheck = useRef(true);

	useEffect(() => {
		if (!isInitialCheck.current) return;
		isInitialCheck.current = false;

		const now = Date.now();

		// Start the reminder interval for new and migrated settings
		if (settings.lastReminderShownAt === undefined) {
			settingsDispatch({
				type: 'updateSettings',
				payload: { lastReminderShownAt: now }
			});
			return;
		}

		// Do not interrupt onboarding
		if (!settings.hasSeenWelcome) return;

		const isDue = isBackupReminderDue({
			enabled: settings.backupReminderEnabled,
			interval: settings.backupReminderInterval,
			lastReminderShownAt: settings.lastReminderShownAt,
			now
		});

		if (!isDue) return;

		// Restart the interval when the reminder is shown
		settingsDispatch({
			type: 'updateSettings',
			payload: { lastReminderShownAt: now }
		});

		window.alert(t('menu.dataManagement.reminder.notifications.message'));
	}, [
		settings.backupReminderEnabled,
		settings.backupReminderInterval,
		settings.hasSeenWelcome,
		settings.lastReminderShownAt,
		settingsDispatch,
		t
	]);
}

export { useBackupReminder };

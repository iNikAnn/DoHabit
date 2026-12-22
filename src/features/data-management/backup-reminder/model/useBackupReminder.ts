import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useSettingsStore } from '@entities/settings';
import { openExportBackupDialog } from '@features/data-management/export-data';
import { useDialogStore } from '@shared/ui';
import { isBackupReminderDue } from '../lib/isBackupReminderDue';

/**
 * Shows a backup reminder dialog on app start when the interval has elapsed.
 */
function useBackupReminder() {
	const { t } = useTranslation();
	const settings = useSettingsStore((s) => s.settings);
	const settingsDispatch = useSettingsStore((s) => s.settingsDispatch);
	const openDialog = useDialogStore((s) => s.open);
	const closeDialog = useDialogStore((s) => s.close);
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

		// Close explicitly before opening the shared export dialog
		const handleBackup = () => {
			closeDialog();
			openExportBackupDialog();
		};

		// Restart the interval when the reminder is shown
		settingsDispatch({
			type: 'updateSettings',
			payload: { lastReminderShownAt: now }
		});

		openDialog({
			title: t('menu.dataManagement.reminder.notifications.title'),
			text: t('menu.dataManagement.reminder.notifications.message'),
			actions: [
				{
					label: t('menu.dataManagement.reminder.notifications.actions.later'),
					variant: 'secondary',
					onClick: closeDialog
				},
				{
					label: t('menu.dataManagement.reminder.notifications.actions.backup'),
					flex: 2,
					onClick: handleBackup
				}
			]
		});
	}, [
		closeDialog,
		openDialog,
		settings.backupReminderEnabled,
		settings.backupReminderInterval,
		settings.hasSeenWelcome,
		settings.lastReminderShownAt,
		settingsDispatch,
		t
	]);
}

export { useBackupReminder };

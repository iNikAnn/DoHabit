import { useTranslation } from 'react-i18next';
import { FaCalendarDay, FaCalendarDays, FaCalendarWeek, FaClock, FaDownload, FaUpload } from 'react-icons/fa6';
import { FaBell } from 'react-icons/fa';
import { ImFire } from 'react-icons/im';
import { FaInfoCircle } from 'react-icons/fa';
import { toast } from 'sonner';
import { useSettingsStore, type BackupReminderInterval } from '@entities/settings';
import { clearAppData } from '@features/data-management/clear-data';
import { exportAppData } from '@features/data-management/export-data';
import { importAppData } from '@features/data-management/import-data';
import {
	PasswordForm,
	Switch,
	useDialogStore,
	useDrawerStore,
	type DrawerAction,
	type ListItemProps
} from '@shared/ui';
import { getNavigationTarget } from '@shared/lib/router';
import { formatRelativeTime } from '@shared/lib/date-time';

const BACKUP_REMINDER_INTERVALS: BackupReminderInterval[] = ['daily', 'weekly', 'monthly'];

function useListItems() {
	const { t, i18n } = useTranslation();
	const openDialog = useDialogStore((s) => s.open);
	const openDrawer = useDrawerStore((s) => s.open);
	const settings = useSettingsStore((s) => s.settings);
	const settingsDispatch = useSettingsStore((s) => s.settingsDispatch);

	const handleExport = async (password?: string) => {
		try {
			await exportAppData(password);
			toast.info(t('menu.dataManagement.backup.export.notifications.success'));
		} catch (error) {
			console.error('Failed to export app data:', error);
			toast.error(t('menu.dataManagement.backup.export.notifications.error'));
		}
	};

	const infoItems: ListItemProps[] = [
		{
			icon: FaInfoCircle,
			iconProps: { color: '#2ca5e1' },
			title: t('menu.dataManagement.info.storage.title'),
			description: t('menu.dataManagement.info.storage.description'),
			...getNavigationTarget('STORAGE_INFO', {
				modalTitle: t('menu.dataManagement.info.storage.title')
			}),
			indicator: { type: 'arrow' }
		}
	];

	const backupItems: ListItemProps[] = [
		// Export
		{
			icon: FaUpload,
			iconProps: { color: '#4cbe57' },
			title: t('menu.dataManagement.backup.export.title'),
			description: t('menu.dataManagement.backup.export.desc'),
			onClick: () => openDialog({
				title: t('menu.dataManagement.backup.export.dialogs.passwordPrompt.title'),
				subTitle: t('menu.dataManagement.backup.export.dialogs.passwordPrompt.desc'),
				children: (
					<PasswordForm
						required={false}
						submitLabel={t('menu.dataManagement.backup.export.dialogs.passwordPrompt.submitBtn')}
						onSubmit={handleExport}
					/>
				)
			})
		},

		// Import
		{
			icon: FaDownload,
			iconProps: { color: '#728ad8' },
			title: t('menu.dataManagement.backup.import.title'),
			description: t('menu.dataManagement.backup.import.desc'),
			onClick: importAppData
		}
	];

	const lastBackupText = settings.lastBackupAt
		? t('menu.dataManagement.backup.lastBackup', {
			time: formatRelativeTime(settings.lastBackupAt, i18n.language)
		})
		: t('menu.dataManagement.backup.noBackup');

	const handleToggleReminder = () => {
		const isEnabled = !settings.backupReminderEnabled;

		settingsDispatch({
			type: 'updateSettings',
			payload: {
				backupReminderEnabled: isEnabled,
				...(isEnabled ? { lastReminderShownAt: Date.now() } : {})
			}
		});
	};

	const intervalIcons = {
		daily: FaCalendarDay,
		weekly: FaCalendarWeek,
		monthly: FaCalendarDays
	};

	const intervalActions: DrawerAction[] = BACKUP_REMINDER_INTERVALS.map((interval) => ({
		icon: intervalIcons[interval],
		label: t(`menu.dataManagement.reminder.interval.options.${interval}`),
		indicator: { type: settings.backupReminderInterval === interval ? 'checkmark' : 'none' },
		onClick: () => settingsDispatch({
			type: 'updateSettings',
			payload: { backupReminderInterval: interval }
		})
	}));

	const reminderItems: ListItemProps[] = [
		// Reminder switch
		{
			icon: FaBell,
			iconProps: { color: '#e3a544' },
			title: t('menu.dataManagement.reminder.enabled.title'),
			description: t('menu.dataManagement.reminder.enabled.desc'),
			extra: (
				<Switch
					isActive={settings.backupReminderEnabled}
					onClick={handleToggleReminder}
				/>
			)
		},

		// Reminder interval
		{
			icon: FaClock,
			iconProps: { color: '#2ca5e1' },
			title: t('menu.dataManagement.reminder.interval.title'),
			description: t('menu.dataManagement.reminder.interval.desc', {
				interval: t(`menu.dataManagement.reminder.interval.options.${settings.backupReminderInterval}`)
			}),
			disabled: !settings.backupReminderEnabled,
			onClick: () => openDrawer({
				title: t('menu.dataManagement.reminder.interval.dialogs.selectTitle'),
				actions: intervalActions
			})
		}
	];

	const dangerItems: ListItemProps[] = [
		// Clear all
		{
			icon: ImFire,
			iconProps: { color: 'IndianRed' },
			title: t('menu.dataManagement.danger.clearAll.title'),
			description: t('menu.dataManagement.danger.clearAll.desc'),
			onClick: () => clearAppData()
		}
	];

	return {
		infoItems,
		backupItems,
		backupDescription: lastBackupText,
		reminderItems,
		dangerItems
	};
}

export default useListItems;
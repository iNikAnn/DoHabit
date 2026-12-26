import { t } from 'i18next';
import { toast } from 'sonner';
import { dialogStore, PasswordForm } from '@shared/ui';
import { exportAppData } from './exportAppData';

/**
 * Opens a password prompt and exports backup data after confirmation.
 */
function openExportBackupDialog() {
	const handleExport = async (password?: string) => {
		try {
			await exportAppData(password);
			toast.info(t('menu.dataManagement.backup.export.notifications.success'));
		} catch (error) {
			console.error('Failed to export app data:', error);
			toast.error(t('menu.dataManagement.backup.export.notifications.error'));
		}
	};

	dialogStore.getState().open({
		title: t('menu.dataManagement.backup.export.dialogs.passwordPrompt.title'),
		subTitle: t('menu.dataManagement.backup.export.dialogs.passwordPrompt.desc'),
		children: (
			<PasswordForm
				required={false}
				submitLabel={t('menu.dataManagement.backup.export.dialogs.passwordPrompt.submitBtn')}
				onSubmit={handleExport}
			/>
		),
		hideCloseAction: true
	});
}

export { openExportBackupDialog };

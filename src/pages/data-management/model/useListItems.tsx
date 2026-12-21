import { useTranslation } from 'react-i18next';
import { FaDownload, FaUpload } from 'react-icons/fa6';
import { ImFire } from 'react-icons/im';
import { FaInfoCircle } from 'react-icons/fa';
import { toast } from 'sonner';
import { clearAppData } from '@features/data-management/clear-data';
import { exportAppData } from '@features/data-management/export-data';
import { importAppData } from '@features/data-management/import-data';
import { PasswordForm, useDialogStore, type ListItemProps } from '@shared/ui';
import { getNavigationTarget } from '@shared/lib/router';

function useListItems() {
	const { t } = useTranslation();
	const openDialog = useDialogStore((s) => s.open);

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
		dangerItems
	};
}

export default useListItems;
import { getErrorMessage } from 'react-error-boundary';
import { useTranslation } from 'react-i18next';
import { exportAppData } from '@features/data-management/export-data';
import { clearLocalStorage } from '@shared/lib/local-storage';
import { Placeholder } from '@shared/ui';

interface ErrorFallbackProps {
	error: unknown;
}

/**
 * Error fallback for the whole app.
 * Provides options to reload or clear data.
 */
function ErrorFallback({ error }: ErrorFallbackProps) {
	const { t } = useTranslation();

	const handleReload = () => {
		window.location.href = import.meta.env.BASE_URL;
	};

	const handleBackupAndReset = async () => {
		if (!window.confirm(t('app.errorBoundary.dialogs.resetConfirm'))) return;

		try {
			await exportAppData();
		} catch (error) {
			console.error('Failed to export app data:', error);
			window.alert(t('menu.dataManagement.backup.export.notifications.error'));
			return;
		}

		clearLocalStorage();
		handleReload();
	};

	return (
		<Placeholder
			content={{
				title: t('app.errorBoundary.title'),
				description: t('app.errorBoundary.desc')
			}}
			action={[
				{
					label: 'Reload App',
					color: 'var(--bg-color-secondary)',
					onClick: handleReload
				},
				{
					label: 'Backup and Reset',
					color: 'IndianRed',
					onClick: handleBackupAndReset
				},
				{
					label: 'Show details',
					variant: 'text',
					onClick: () => alert(getErrorMessage(error)),
					style: { width: '100%' }
				}
			]}
			variant='absolute'
		/>
	);
}

export default ErrorFallback;
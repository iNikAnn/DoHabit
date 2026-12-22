import styles from './DataManagementPage.module.css';
import useListItems from '../model/useListItems';
import { List } from '@shared/ui';
import { useTranslation } from 'react-i18next';

/**
 * Handles data export and import (JSON backups).
 */
function DataManagementPage() {
	const { t } = useTranslation();
	const { infoItems, backupItems, backupDescription, reminderItems, dangerItems } = useListItems();

	return (
		<div className={styles.page}>
			<List
				title={t('common.info')}
				items={infoItems}
			/>

			<List
				title={t('menu.dataManagement.backup.sectionTitle')}
				description={backupDescription}
				items={backupItems}
			/>

			<List
				title={t('menu.dataManagement.reminder.sectionTitle')}
				items={reminderItems}
			/>

			<List
				title={t('menu.dataManagement.danger.sectionTitle')}
				titleStyle={{ color: 'IndianRed' }}
				listStyle={{ border: '2px solid IndianRed' }}
				items={dangerItems}
			/>
		</div>
	);
}

export { DataManagementPage };
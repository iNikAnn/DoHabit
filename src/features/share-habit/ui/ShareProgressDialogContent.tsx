import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FaSpinner } from 'react-icons/fa';
import type { Habit } from '@entities/habit/model/types';
import { useUserStore } from '@entities/user';
import { Button, dialogStore } from '@shared/ui';
import { prepareSharedHabit } from '../model/prepareSharedHabit';
import styles from './ShareProgressDialogContent.module.css';

interface ShareProgressDialogContentProps {
	habit: Habit;
}

/**
 * Dialog content that prepares a shared habit without replacing the dialog.
 */
function ShareProgressDialogContent({ habit }: ShareProgressDialogContentProps) {
	const { t } = useTranslation();
	const [isCreating, setIsCreating] = useState(false);
	const clientId = useUserStore((s) => s.user.clientId);

	const createShare = async () => {
		setIsCreating(true);
		const dialogId = dialogStore.getState().dialogId;

		try {
			const prepared = await prepareSharedHabit(habit, clientId);

			if (dialogStore.getState().dialogId !== dialogId) return;

			dialogStore.getState().open({
				title: t('habits.actions.shareProgress'),
				text: `${t('habits.shareProgress.prepared')}\n${prepared.code}`,
				actions: [
					{
						label: t('common.close'),
						onClick: () => { }
					}
				]
			}, { replace: true });
		} catch (error) {
			console.error('Failed to prepare shared habit:', error);

			if (dialogStore.getState().dialogId !== dialogId) return;

			dialogStore.getState().open({
				title: t('habits.actions.shareProgress'),
				text: t('habits.shareProgress.error'),
				actions: [
					{
						label: t('common.close'),
						onClick: () => { }
					}
				]
			}, { replace: true });
		}
	};

	return (
		<div className={styles.actions}>
			<Button
				variant='secondary'
				className={styles.actionButton}
				disabled={isCreating}
				onClick={() => dialogStore.getState().close()}
			>
				{t('common.cancel')}
			</Button>

			<Button
				variant='primary'
				className={styles.actionButton}
				style={{ flex: 2 }}
				disabled={isCreating}
				icon={isCreating ? <FaSpinner className={styles.spinner} /> : undefined}
				onClick={() => void createShare()}
			>
				{isCreating
					? t('habits.shareProgress.preparing')
					: t('habits.shareProgress.create')}
			</Button>
		</div>
	);
}

export { ShareProgressDialogContent };

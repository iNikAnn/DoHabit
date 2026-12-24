import styles from './ShareProgressDialogContent.module.css';
import { useState } from 'react';
import { toast } from 'sonner';
import { useTranslation } from 'react-i18next';
import { FaSpinner } from 'react-icons/fa';
import { useHabitsStore } from '@entities/habit';
import type { Habit } from '@entities/habit/model/types';
import { Button, useDialogStore } from '@shared/ui';
import { createSharedHabit } from '../api/createSharedHabit';
import { createShareCode, prepareSharedHabit } from '../model/prepareSharedHabit';
import { copyToClipboard } from '@shared/lib/dom';

interface ShareProgressDialogContentProps {
	habit: Habit;
}

/**
 * Dialog content that prepares a shared habit without replacing the dialog.
 */
function ShareProgressDialogContent({ habit }: ShareProgressDialogContentProps) {
	const { t } = useTranslation();
	const habitsDispatch = useHabitsStore((s) => s.habitsDispatch);
	const dialogId = useDialogStore((s) => s.dialogId);
	const openIfCurrent = useDialogStore((s) => s.openIfCurrent);
	const closeDialog = useDialogStore((s) => s.close);
	const [isCreating, setIsCreating] = useState(false);

	const handleCopy = async (text: string) => {
		const success = await copyToClipboard({ text });

		if (success) {
			toast.success(t('support.notifications.copySuccess'));
		} else {
			toast.error(t('support.notifications.copyError'));
		}
	};

	const createShare = async () => {
		setIsCreating(true);

		try {
			const share = habit.share;
			let code: string;

			if (share) {
				code = createShareCode(share.shareId, share.shareKey);
			} else {
				const prepared = await prepareSharedHabit(habit);

				await createSharedHabit({
					shareId: prepared.shareId,
					encryptedSnapshot: prepared.encryptedSnapshot
				}, prepared.ownerSecret);

				habitsDispatch({
					type: 'setHabitShare',
					payload: {
						habitId: habit.id,
						share: {
							shareId: prepared.shareId,
							shareKey: prepared.shareKey,
							ownerSecret: prepared.ownerSecret
						}
					}
				});

				code = prepared.code;
			}

			openIfCurrent(dialogId, {
				title: t('habits.shareProgress.readyTitle'),
				subTitle: t('habits.shareProgress.readyDescription'),
				children: <code className={styles.shareCode}>{code}</code>,
				actions: [
					{
						label: t('common.close'),
						variant: 'secondary',
						onClick: () => { }
					},
					{
						label: t('habits.shareProgress.copy'),
						flex: 2,
						onClick: () => handleCopy(code)
					}
				]
			}, { replace: true });
		} catch (error) {
			console.error('Failed to prepare shared habit:', error);

			openIfCurrent(dialogId, {
				title: t('habits.actions.shareProgress'),
				text: t('habits.shareProgress.error'),
				actions: [
					{
						label: t('common.close'),
						variant: 'secondary',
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
				onClick={closeDialog}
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

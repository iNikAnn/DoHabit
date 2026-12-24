import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FaSpinner } from 'react-icons/fa';
import { useHabitsStore } from '@entities/habit';
import type { Habit } from '@entities/habit/model/types';
import { Button, useDialogStore } from '@shared/ui';
import { createShareCode, prepareSharedHabit } from '../model/prepareSharedHabit';
import styles from './ShareProgressDialogContent.module.css';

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
	const openDialog = useDialogStore((s) => s.open);
	const closeDialog = useDialogStore((s) => s.close);
	const dialogIdRef = useRef(dialogId);
	const [isCreating, setIsCreating] = useState(false);

	useEffect(() => {
		dialogIdRef.current = dialogId;
	}, [dialogId]);

	const createShare = async () => {
		setIsCreating(true);
		const currentDialogId = dialogIdRef.current;

		try {
			const share = habit.share;
			let code: string;

			if (share) {
				code = createShareCode(share.shareId, share.shareKey);
			} else {
				const prepared = await prepareSharedHabit(habit);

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

			if (dialogIdRef.current !== currentDialogId) return;

			openDialog({
				title: t('habits.actions.shareProgress'),
				text: `${t('habits.shareProgress.prepared')}\n${code}`,
				actions: [
					{
						label: t('common.close'),
						onClick: () => { }
					}
				]
			}, { replace: true });
		} catch (error) {
			console.error('Failed to prepare shared habit:', error);

			if (dialogIdRef.current !== currentDialogId) return;

			openDialog({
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

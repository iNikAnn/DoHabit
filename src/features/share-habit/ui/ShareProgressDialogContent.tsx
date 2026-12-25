import styles from './ShareProgressDialogContent.module.css';
import { useState } from 'react';
import { toast } from 'sonner';
import { useTranslation } from 'react-i18next';
import { FaSpinner } from 'react-icons/fa';
import { useHabitsStore } from '@entities/habit';
import type { Habit } from '@entities/habit/model/types';
import { Button, useDialogStore } from '@shared/ui';
import { createSharedHabit } from '../api/createSharedHabit';
import { revokeSharedHabit } from '../api/revokeSharedHabit';
import { createShareCode, prepareSharedHabit } from '../model/prepareSharedHabit';
import { copyToClipboard } from '@shared/lib/dom';

interface ShareProgressDialogContentProps {
	habit: Habit;
}

/**
 * Dialog content that prepares, copies, or revokes a shared habit.
 */
function ShareProgressDialogContent({ habit }: ShareProgressDialogContentProps) {
	const { t } = useTranslation();
	const habitsDispatch = useHabitsStore((s) => s.habitsDispatch);
	const dialogId = useDialogStore((s) => s.dialogId);
	const openIfCurrent = useDialogStore((s) => s.openIfCurrent);
	const closeDialog = useDialogStore((s) => s.close);
	const [isLoading, setIsLoading] = useState(false);

	const handleCopy = async (text: string) => {
		const success = await copyToClipboard({ text });

		if (success) {
			toast.success(t('support.notifications.copySuccess'));
		} else {
			toast.error(t('support.notifications.copyError'));
		}
	};

	const createShare = async () => {
		setIsLoading(true);

		try {
			const prepared = await prepareSharedHabit(habit);

			await createSharedHabit({
				shareId: prepared.shareId,
				encryptedSnapshot: prepared.encryptedSnapshot
			}, prepared.ownerSecret);

			const share = {
				shareId: prepared.shareId,
				shareKey: prepared.shareKey,
				ownerSecret: prepared.ownerSecret
			};

			habitsDispatch({
				type: 'setHabitShare',
				payload: {
					habitId: habit.id,
					share
				}
			});

			openIfCurrent(dialogId, {
				title: t('habits.shareProgress.readyTitle'),
				subTitle: t('habits.shareProgress.readyDescription'),
				children: <ShareProgressDialogContent habit={{ ...habit, share }} />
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

	const revokeShare = async () => {
		const share = habit.share;
		if (!share) return;

		if (!window.confirm(t('habits.shareProgress.revokeConfirm'))) return;

		setIsLoading(true);

		try {
			await revokeSharedHabit(share.shareId, share.ownerSecret);

			habitsDispatch({
				type: 'clearHabitShare',
				payload: { habitId: habit.id }
			});

			openIfCurrent(dialogId, {
				title: t('habits.shareProgress.revokedTitle'),
				text: t('habits.shareProgress.revokedDescription'),
				actions: [
					{
						label: t('common.close'),
						variant: 'secondary',
						onClick: () => { }
					}
				]
			}, { replace: true });
		} catch (error) {
			console.error('Failed to revoke shared habit:', error);
			toast.error(t('habits.shareProgress.revokeError'));
			setIsLoading(false);
		}
	};

	if (habit.share) {
		const code = createShareCode(habit.share.shareId, habit.share.shareKey);

		return (
			<>
				<code className={styles.shareCode}>{code}</code>

				<div className={styles.actions}>
					<Button
						variant='danger'
						className={styles.actionButton}
						disabled={isLoading}
						icon={isLoading ? <FaSpinner className='spinner' /> : undefined}
						onClick={() => void revokeShare()}
					>
						{isLoading
							? t('habits.shareProgress.revoking')
							: t('habits.shareProgress.revoke')}
					</Button>

					<Button
						variant='secondary'
						className={styles.actionButton}
						disabled={isLoading}
						onClick={() => void handleCopy(code)}
					>
						{t('habits.shareProgress.copy')}
					</Button>
				</div>
			</>
		);
	}

	return (
		<div className={styles.actions}>
			<Button
				variant='secondary'
				className={styles.actionButton}
				disabled={isLoading}
				onClick={closeDialog}
			>
				{t('common.cancel')}
			</Button>

			<Button
				variant='primary'
				className={styles.actionButton}
				style={{ flex: 2 }}
				disabled={isLoading}
				icon={isLoading ? <FaSpinner className='spinner' /> : undefined}
				onClick={() => void createShare()}
			>
				{isLoading
					? t('habits.shareProgress.preparing')
					: t('habits.shareProgress.create')}
			</Button>
		</div>
	);
}

export { ShareProgressDialogContent };

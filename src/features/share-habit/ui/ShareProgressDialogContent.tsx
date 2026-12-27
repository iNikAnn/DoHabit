import styles from './ShareProgressDialogContent.module.css';
import { useState } from 'react';
import clsx from 'clsx';
import { toast } from 'sonner';
import { useTranslation } from 'react-i18next';
import { FaSpinner } from 'react-icons/fa';
import { useHabitsStore } from '@entities/habit';
import type { Habit } from '@entities/habit/model/types';
import { Button, confirmDialog, dialogStore, useDialogStore } from '@shared/ui';
import { createSharedHabit } from '../api/createSharedHabit';
import { revokeSharedHabit } from '../api/revokeSharedHabit';
import { getShareProgressDialogOptions } from '../model/getShareProgressDialogOptions';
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
	const open = useDialogStore((s) => s.open);
	const openIfCurrent = useDialogStore((s) => s.openIfCurrent);
	const closeDialog = useDialogStore((s) => s.close);
	const [isLoading, setIsLoading] = useState(false);

	// Restore the share dialog after the confirmation is dismissed
	const reopenShareDialog = () => {
		open({
			...getShareProgressDialogOptions(habit),
			children: <ShareProgressDialogContent habit={habit} />
		});
	};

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

			const updatedHabit = { ...habit, share };

			// Replace the create form with the dialog that shows the new code
			openIfCurrent(dialogId, {
				...getShareProgressDialogOptions(updatedHabit),
				children: <ShareProgressDialogContent habit={updatedHabit} />
			}, { replace: true });
		} catch (error) {
			console.error('Failed to prepare shared habit:', error);

			openIfCurrent(dialogId, {
				status: 'error',
				align: 'center',
				title: t('habits.shareProgress.createErrorTitle'),
				subTitle: t('habits.shareProgress.createErrorDescription')
			}, { replace: true });
		}
	};

	const revokeShare = async () => {
		const share = habit.share;
		if (!share) return;

		// Confirmation replaces the share dialog because dialogs cannot stack
		const confirmed = await confirmDialog({
			status: 'warning',
			align: 'center',
			title: t('habits.shareProgress.revokeTitle'),
			subTitle: t('habits.shareProgress.revokeDescription'),
			confirmLabel: t('habits.shareProgress.revoke'),
			confirmVariant: 'danger'
		}, { replace: true });

		// Cancel and dismiss both resolve false, so bring the share dialog back
		if (!confirmed) {
			reopenShareDialog();
			return;
		}

		// Take ownership of the dialog while the revoke request is in flight
		open({
			align: 'center',
			title: t('habits.shareProgress.revoking'),
			hideCloseAction: true,
			children: (
				<FaSpinner className={clsx('spinner', styles.loader)} />
			)
		});

		// Keep the loader id to ignore stale results after the dialog is dismissed
		const revokeDialogId = dialogStore.getState().dialogId;

		try {
			await revokeSharedHabit(share.shareId, share.ownerSecret);

			habitsDispatch({
				type: 'clearHabitShare',
				payload: { habitId: habit.id }
			});

			openIfCurrent(revokeDialogId, {
				status: 'success',
				align: 'center',
				title: t('habits.shareProgress.revokedTitle'),
				subTitle: t('habits.shareProgress.revokedDescription')
			}, { replace: true });
		} catch (error) {
			console.error('Failed to revoke shared habit:', error);

			openIfCurrent(revokeDialogId, {
				status: 'error',
				align: 'center',
				title: t('habits.shareProgress.revokeErrorTitle'),
				subTitle: t('habits.shareProgress.revokeErrorDescription')
			}, { replace: true });
		}
	};

	// Existing share: show the code and its revoke/copy actions
	if (habit.share) {
		const code = createShareCode(habit.share.shareId, habit.share.shareKey);

		return (
			<>
				<code className={styles.shareCode}>{code}</code>

				<div className={styles.actions}>
					<Button
						variant='danger'
						className={styles.actionButton}
						onClick={() => void revokeShare()}
					>
						{t('habits.shareProgress.revoke')}
					</Button>

					<Button
						className={styles.actionButton}
						onClick={() => {
							void handleCopy(code);
							closeDialog();
						}}
					>
						{t('habits.shareProgress.copy')}
					</Button>
				</div>
			</>
		);
	}

	// No share yet: stay in this dialog while the code is being created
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

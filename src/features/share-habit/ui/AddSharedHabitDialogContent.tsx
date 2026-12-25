import styles from './AddSharedHabitDialogContent.module.css';
import { useState, type SubmitEventHandler } from 'react';
import { useTranslation } from 'react-i18next';
import { FaSpinner } from 'react-icons/fa';
import { useHabitsStore } from '@entities/habit';
import { useSharedHabitsStore } from '@entities/shared-habit';
import { Button, useDialogStore } from '@shared/ui';
import { loadSharedHabit, parseShareCode } from '../model/loadSharedHabit';
import type { SharedHabitLoadErrorStatus } from '../model/types';

// Localized error keys by load failure status
const ERROR_MESSAGE_KEYS = {
	'invalid-code': 'habits.addByCode.errors.invalidCode',
	'not-found': 'habits.addByCode.errors.notFound',
	'network-error': 'habits.addByCode.errors.network',
	'decrypt-error': 'habits.addByCode.errors.decrypt',
	'invalid-snapshot': 'habits.addByCode.errors.invalidSnapshot'
} as const satisfies Record<SharedHabitLoadErrorStatus, string>;

/**
 * Dialog form that loads a shared habit by its share code.
 */
function AddSharedHabitDialogContent() {
	// UI localization
	const { t } = useTranslation();

	// Stores
	const habits = useHabitsStore((s) => s.habits);
	const sharedHabits = useSharedHabitsStore((s) => s.sharedHabits);
	const sharedHabitsDispatch = useSharedHabitsStore((s) => s.sharedHabitsDispatch);
	const dialogId = useDialogStore((s) => s.dialogId);
	const openIfCurrent = useDialogStore((s) => s.openIfCurrent);
	const closeDialog = useDialogStore((s) => s.close);

	// Form state
	const [code, setCode] = useState('');
	const [isLoading, setIsLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	// Load the shared habit and replace the dialog on success
	const handleSubmit: SubmitEventHandler = async (e) => {
		e.preventDefault();
		setError(null);

		// Reject own and already added shares before loading
		const credentials = parseShareCode(code);

		if (credentials) {
			const isOwnShare = habits.some((h) => h.share?.shareId === credentials.shareId);
			if (isOwnShare) {
				setError(t('habits.addByCode.errors.ownShare'));
				return;
			}

			const isAlreadyAdded = sharedHabits.some((h) => h.shareId === credentials.shareId);
			if (isAlreadyAdded) {
				setError(t('habits.addByCode.errors.alreadyAdded'));
				return;
			}
		}

		setIsLoading(true);

		const res = await loadSharedHabit(code);

		if (res.status === 'ok') {
			sharedHabitsDispatch({
				type: 'addSharedHabit',
				payload: {
					sharedHabit: {
						shareId: res.shareId,
						shareKey: res.shareKey,
						revision: res.revision,
						snapshot: res.snapshot,
						title: res.snapshot.title,
						iconTitle: res.snapshot.iconTitle,
						colorIndex: res.snapshot.colorIndex,
						addedAt: Date.now()
					}
				}
			});

			openIfCurrent(dialogId, {
				title: t('habits.addByCode.successTitle'),
				text: t('habits.addByCode.successDescription'),
				actions: [
					{
						label: t('common.close'),
						variant: 'secondary'
					}
				]
			}, { replace: true });

			return;
		}

		setError(t(ERROR_MESSAGE_KEYS[res.status]));
		setIsLoading(false);
	};

	// Render code form
	return (
		<form
			className={styles.form}
			onSubmit={(e) => void handleSubmit(e)}
		>
			<input
				type='text'
				name='share-code'
				autoComplete='off'
				autoCapitalize='off'
				spellCheck={false}
				className={styles.input}
				value={code}
				onChange={(e) => {
					setCode(e.target.value);
					setError(null);
				}}
				placeholder={t('habits.addByCode.placeholder')}
				disabled={isLoading}
			/>

			{error && <div className={styles.error}>{error}</div>}

			<div className={styles.actions}>
				<Button
					variant='secondary'
					className={styles.actionButton}
					disabled={isLoading}
					onClick={closeDialog}
				>
					{t('common.close')}
				</Button>

				<Button
					type='submit'
					className={styles.actionButton}
					disabled={isLoading || !code.trim()}
					icon={isLoading ? <FaSpinner className='spinner' /> : undefined}
				>
					{isLoading
						? t('habits.addByCode.loading')
						: t('habits.addByCode.load')}
				</Button>
			</div>
		</form>
	);
}

export { AddSharedHabitDialogContent };

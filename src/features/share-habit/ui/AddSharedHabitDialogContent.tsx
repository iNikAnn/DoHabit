import styles from './AddSharedHabitDialogContent.module.css';
import { useState, type SubmitEventHandler } from 'react';
import { useTranslation } from 'react-i18next';
import { FaSpinner } from 'react-icons/fa';
import { Button, useDialogStore } from '@shared/ui';
import { loadSharedHabit } from '../model/loadSharedHabit';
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
	const { t } = useTranslation();
	const dialogId = useDialogStore((s) => s.dialogId);
	const openIfCurrent = useDialogStore((s) => s.openIfCurrent);
	const closeDialog = useDialogStore((s) => s.close);
	const [code, setCode] = useState('');
	const [isLoading, setIsLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	// Load the shared habit and replace the dialog on success
	const handleSubmit: SubmitEventHandler = async (e) => {
		e.preventDefault();
		setIsLoading(true);
		setError(null);

		const res = await loadSharedHabit(code);

		if (res.status === 'ok') {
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

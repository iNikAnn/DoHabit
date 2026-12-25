import styles from './EditSharedHabitByDialogContent.module.css';
import { useState, type SubmitEventHandler } from 'react';
import { useTranslation } from 'react-i18next';
import { useSharedHabitsStore } from '@entities/shared-habit';
import { Button, useDialogStore } from '@shared/ui';

interface EditSharedHabitByDialogContentProps {
	shareId: string;
	by?: string;
}

/**
 * Dialog form that changes the optional local author label.
 */
function EditSharedHabitByDialogContent(props: EditSharedHabitByDialogContentProps) {
	const {
		shareId,
		by: currentBy
	} = props;

	// UI localization
	const { t } = useTranslation();

	// Stores
	const sharedHabitsDispatch = useSharedHabitsStore((s) => s.sharedHabitsDispatch);
	const closeDialog = useDialogStore((s) => s.close);

	// Form state
	const [by, setBy] = useState(currentBy ?? '');

	const handleSubmit: SubmitEventHandler = (e) => {
		e.preventDefault();

		sharedHabitsDispatch({
			type: 'setSharedHabitBy',
			payload: { shareId, by }
		});

		closeDialog();
	};

	return (
		<form
			className={styles.form}
			onSubmit={(e) => void handleSubmit(e)}
		>
			<input
				type='text'
				name='shared-habit-by'
				autoComplete='off'
				autoCapitalize='off'
				spellCheck={false}
				className={styles.input}
				value={by}
				onChange={(e) => setBy(e.target.value)}
				placeholder={t('habits.shared.byPlaceholder')}
			/>

			<div className={styles.actions}>
				<Button
					variant='secondary'
					className={styles.actionButton}
					onClick={closeDialog}
				>
					{t('common.cancel')}
				</Button>

				<Button
					type='submit'
					className={styles.actionButton}
				>
					{t('habits.shared.save')}
				</Button>
			</div>
		</form>
	);
}

export { EditSharedHabitByDialogContent };

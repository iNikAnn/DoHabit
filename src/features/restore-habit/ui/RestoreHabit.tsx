import { useTranslation } from 'react-i18next';
import { MdOutlineSettingsBackupRestore } from 'react-icons/md';
import { useHabitsStore } from '@entities/habit';
import { Button, confirmDialog } from '@shared/ui';

interface RestoreHabitProps {
	habitId: string;
}

/**
 * Restores a habit from the archive.
 * Includes a confirmation dialog before dispatching.
 */
function RestoreHabit({ habitId }: RestoreHabitProps) {
	const { t } = useTranslation();
	const habitsDispatch = useHabitsStore((s) => s.habitsDispatch);

	const handleRestoreHabit = async () => {
		const confirmed = await confirmDialog({
			status: 'info',
			align: 'center',
			title: t('habits.dialogs.restoreTitle'),
			subTitle: t('habits.dialogs.restoreDescription'),
			confirmLabel: t('common.confirm')
		});

		if (confirmed) {
			habitsDispatch({
				type: 'setHabitArchiveStatus',
				payload: {
					habitId,
					isArchived: false
				}
			});
		}
	};

	return (
		<Button onClick={() => void handleRestoreHabit()}>
			<MdOutlineSettingsBackupRestore />
		</Button>
	);
}

export { RestoreHabit };

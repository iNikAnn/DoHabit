import styles from './HabitEditorPage.module.css';
import { HabitForm } from '@widgets/habit-form';
import { useRouteState } from '@shared/lib/router';

/**
 * Entry point for creating or modifying habits.
 */
function HabitEditorPage() {
	const { habitId } = useRouteState<'HABIT_EDITOR'>();

	return (
		<div className={styles.wrapper}>
			<HabitForm habitId={habitId} />
		</div>
	);
}

export { HabitEditorPage };
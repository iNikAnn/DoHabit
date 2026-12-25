import styles from './HabitList.module.css';
import clsx from 'clsx';
import { AnimatePresence } from 'framer-motion';
import HabitListEmpty from '../habit-list-empty/HabitListEmpty';
import HabitListItem from '../habit-list-item/HabitListItem';
import SharedHabitListItem from '../shared-habit-list-item/SharedHabitListItem';
import { useHabitsStore } from '@entities/habit';
import { useSharedHabitsStore } from '@entities/shared-habit';
import { getPaletteStyle } from '@shared/lib/theme';

interface HabitListProps {
	isArchive?: boolean;
	isShared?: boolean;
}

/**
 * Habit list widget.
 * Supports active, archived, and shared habits.
 */
function HabitList(props: HabitListProps) {
	const {
		isArchive = false,
		isShared = false
	} = props;

	const habits = useHabitsStore((s) => s.habits);
	const isHabitsReady = useHabitsStore((s) => s._hasHydrated);
	const sharedHabits = useSharedHabitsStore((s) => s.sharedHabits);
	const isSharedHabitsReady = useSharedHabitsStore((s) => s._hasHydrated);

	if (isShared) {
		// 1. Wait until storage initialization completes
		if (!isSharedHabitsReady) {
			return null;
		}

		// 2. Do not render shared list until there is anything to show
		if (sharedHabits.length === 0) {
			return null;
		}

		// 3. Render shared list
		return (
			<ul className={styles.habitList}>
				<AnimatePresence>
					{sharedHabits.map((sharedHabit, index) => (
						<SharedHabitListItem
							key={sharedHabit.shareId}
							sharedHabit={sharedHabit}
							index={index}
							paletteStyle={getPaletteStyle(sharedHabit.snapshot.colorIndex)}
						/>
					))}
				</AnimatePresence>
			</ul>
		);
	}

	// Filter habits based on mode
	const filteredHabits = habits.filter((h) => isArchive ? h.isArchived : !h.isArchived);

	// 1. Wait until storage initialization completes
	if (!isHabitsReady) {
		return null;
	}

	// 2. Handle empty state
	if (filteredHabits.length === 0) {
		return <HabitListEmpty isArchive={isArchive} />;
	}

	// 3. Render list
	return (
		<ul className={clsx(styles.habitList, isArchive && styles.isArchive)}>
			<AnimatePresence>
				{filteredHabits.map((habit, index) => (
					<HabitListItem
						key={habit.id}
						habit={habit}
						index={index}
						paletteStyle={getPaletteStyle(habit.colorIndex)}
						isArchive={isArchive}
					/>
				))}
			</AnimatePresence>
		</ul>
	);
}

export { HabitList };
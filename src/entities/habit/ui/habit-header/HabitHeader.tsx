import styles from './HabitHeader.module.css';
import { type ReactNode } from 'react';
import { FaExclamationCircle, FaFire, FaSpinner } from 'react-icons/fa';
import { type Habit, type SharedHabitSyncStatus, HABIT_ICONS_MAP } from '@entities/habit';

interface HabitHeaderProps {
	habit: Habit;
	action?: ReactNode;
	currentStreak?: number;
	syncStatus?: SharedHabitSyncStatus;
}

function HabitHeader(props: HabitHeaderProps) {
	const {
		habit,
		action,
		currentStreak,
		syncStatus = 'idle',
	} = props;

	// Get icon by title or use default fallback
	const Icon = HABIT_ICONS_MAP[habit.iconTitle]?.icon
		?? HABIT_ICONS_MAP['default']?.icon;

	return (
		<div className={styles.header}>
			<div className={styles.iconWrapper}>
				{Icon && <Icon />}
			</div>

			<div className={styles.titleWrapper}>
				<h4 className={styles.title}>
					{habit.title}
				</h4>

				{(currentStreak !== undefined || syncStatus !== 'idle') && (
					<div className={styles.description}>
						{currentStreak !== undefined && (
							<div
								style={{
									backgroundColor: 'var(--darkened-color)',
									color: 'var(--base-color)'
								}}
								className={styles.badge}
							>
								<FaFire size={14} />

								<small>
									{currentStreak}
								</small>
							</div>
						)}

						{syncStatus !== 'idle' && (
							<span className={styles.syncStatus}>
								{syncStatus === 'error'
									? <FaExclamationCircle size={14} />
									: <FaSpinner size={14} className='spinner' />}
							</span>
						)}
					</div>
				)}
			</div>

			<div
				className={styles.actionWrapper}
				onClick={(e) => e.stopPropagation()}
				onPointerDownCapture={((e) => e.stopPropagation())}
			>
				{action}
			</div>
		</div>
	);
}

export default HabitHeader;
import styles from './HabitHeader.module.css';
import { type ReactNode } from 'react';
import { FaExclamationCircle, FaFire, FaLink, FaSpinner } from 'react-icons/fa';
import { type Habit, type SharedHabitSyncStatus, HABIT_ICONS_MAP } from '@entities/habit';

interface HabitHeaderProps {
	habit: Pick<Habit, 'title' | 'iconTitle' | 'share'>;
	action?: ReactNode;
	currentStreak?: number;
	syncStatus?: SharedHabitSyncStatus;
	isShared?: boolean;
}

function HabitHeader(props: HabitHeaderProps) {
	const {
		habit,
		action,
		currentStreak,
		syncStatus = 'idle',
		isShared = false,
	} = props;

	// Get icon by title or use default fallback
	const Icon = HABIT_ICONS_MAP[habit.iconTitle]?.icon
		?? HABIT_ICONS_MAP['default']?.icon;

	const isSyncing = syncStatus === 'pending' || syncStatus === 'syncing';
	const hasShareStatus = isShared || Boolean(habit.share) || syncStatus !== 'idle';

	return (
		<div className={styles.header}>
			<div className={styles.iconWrapper}>
				{Icon && <Icon />}
			</div>

			<div className={styles.titleWrapper}>
				<h4 className={styles.title}>
					{habit.title}
				</h4>

				{(currentStreak !== undefined || hasShareStatus) && (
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

						{hasShareStatus && (
							<span className={styles.statusIcon}>
								{syncStatus === 'error'
									? <FaExclamationCircle size={14} />
									: isSyncing
										? <FaSpinner size={14} className='spinner' />
										: <FaLink size={14} />}
							</span>
						)}
					</div>
				)}
			</div>

			{action && (
				<div
					className={styles.actionWrapper}
					onClick={(e) => e.stopPropagation()}
					onPointerDownCapture={((e) => e.stopPropagation())}
				>
					{action}
				</div>
			)}
		</div>
	);
}

export default HabitHeader;
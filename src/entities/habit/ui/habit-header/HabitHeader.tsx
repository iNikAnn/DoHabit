import styles from './HabitHeader.module.css';
import { type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { FaExclamationCircle, FaFire, FaLink, FaSpinner } from 'react-icons/fa';
import { type Habit, type SharedHabitSyncStatus, HABIT_ICONS_MAP } from '@entities/habit';

interface HabitHeaderProps {
	habit: Pick<Habit, 'title' | 'iconTitle' | 'share'>;
	action?: ReactNode;
	currentStreak?: number;
	syncStatus?: SharedHabitSyncStatus;
	isShared?: boolean;
	by?: string;
}

function HabitHeader(props: HabitHeaderProps) {
	const {
		habit,
		action,
		currentStreak,
		syncStatus = 'idle',
		isShared = false,
		by
	} = props;

	// UI localization
	const { t } = useTranslation();

	// Get icon by title or use default fallback
	const Icon = HABIT_ICONS_MAP[habit.iconTitle]?.icon
		?? HABIT_ICONS_MAP['default']?.icon;

	const isSyncing = syncStatus === 'pending' || syncStatus === 'syncing';
	const hasShareStatus = isShared || Boolean(habit.share) || syncStatus !== 'idle';
	const badgeStyle = {
		backgroundColor: 'var(--darkened-color)',
		color: 'var(--base-color)'
	};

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
								style={badgeStyle}
								className={styles.badge}
							>
								<FaFire size={14} />

								<small>
									{currentStreak}
								</small>
							</div>
						)}

						{hasShareStatus && (
							<div
								style={badgeStyle}
								className={styles.badge}
							>
								{syncStatus === 'error'
									? <FaExclamationCircle size={14} />
									: isSyncing
										? <FaSpinner size={14} className='spinner' />
										: <FaLink size={14} />}

								{isShared && by && (
									<small>
										{t('habits.shared.by', { name: by })}
									</small>
								)}
							</div>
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
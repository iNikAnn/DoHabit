import styles from './StreakHistory.module.css';
import { useMemo, useState } from 'react';
import { FaBinoculars } from 'react-icons/fa';
import { useTranslation } from 'react-i18next';
import StreakItem from './streak-item/StreakItem';
import { type Streak } from '@shared/model';
import { type DrawerAction, Button, Card, Placeholder, useDrawerStore } from '@shared/ui';

interface StreakHistoryProps {
	streaks: Streak[];
}

const BG = '#99ffc720';
const STREAK_THRESHOLDS = [2, 3, 5, 7, 14, 30];
const DEFAULT_THRESHOLD = 2;

/**
 * Renders a list of habit streaks recorded over a specific period.
 */
function StreakHistory({ streaks }: StreakHistoryProps) {
	const { t } = useTranslation();
	const openDrawer = useDrawerStore((s) => s.open);
	const [minStreak, setMinStreak] = useState(DEFAULT_THRESHOLD);
	const [listLength, setListLength] = useState(5);

	const hasAnyStreaks = useMemo(
		() => streaks.some((s) => s.length >= DEFAULT_THRESHOLD),
		[streaks]
	);

	const filteredStreaks = useMemo(
		() => streaks.filter((s) => s.length >= minStreak),
		[streaks, minStreak]
	);

	const streakList = filteredStreaks.slice(0, listLength);

	const handleOpenFilter = () => {
		const actions: DrawerAction[] = STREAK_THRESHOLDS.map((threshold) => ({
			label: `${threshold}+`,
			indicator: threshold === minStreak ? { type: 'checkmark' } : undefined,
			onClick: () => {
				setMinStreak(threshold);
				setListLength(5);
			}
		}));

		openDrawer({
			title: t('habits.stats.streakFilterTitle'),
			actions
		});
	};

	// 1. Handle empty state
	if (!hasAnyStreaks) {
		return null;
	}

	// 2. Render list
	return (
		<Card
			title={t('habits.stats.streakHistoryTitle')}
			description={t('habits.stats.streakHistoryDesc', { min: minStreak })}
			extra={(
				<Button
					variant='secondary'
					aria-label={`${t('habits.stats.streakFilterTitle')}: ${minStreak}+`}
					style={{ width: 'var(--badge-target-size)', padding: 0 }}
					onClick={handleOpenFilter}
				>
					{minStreak}+
				</Button>
			)}
			badgeIcon={<FaBinoculars />}
			badgeColors={{
				bg: BG,
				color: '#3cb371',
			}}
			style={{ backgroundColor: BG }}
		>
			<div className={styles.history}>
				{streakList.length > 0 ? (
					<ul className={styles.list}>
						{streakList.map((s) => (
							<li key={s.length + s.start + s.end}>
								<StreakItem streak={s} />
							</li>
						))}
					</ul>
				) : (
					<Placeholder
						content={{
							title: t('habits.stats.streakFilterEmptyTitle'),
							description: t('habits.stats.streakFilterEmpty', { min: minStreak })
						}}
					/>
				)}

				{listLength < filteredStreaks.length && (
					<div className={styles.buttonWrapper}>
						<Button
							variant='text'
							onClick={() => setListLength((curr) => curr + 5)}
						>
							{t('common.showMore')}
						</Button>
					</div>
				)}
			</div>
		</Card>
	);
}

export { StreakHistory };

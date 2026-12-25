import { memo, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { useTranslation } from 'react-i18next';
import { getCardMotionProps } from '../../model/animations';
import { useSharedHabitActions } from '../../model/useSharedHabitActions';
import {
	getCompletedDatesSet,
	getStreaks,
	HabitCard
} from '@entities/habit';
import { type SharedHabit, useSharedHabitsStore } from '@entities/shared-habit';
import { useSettingsStore } from '@entities/settings';
import { createShareCode, loadSharedHabit } from '@features/share-habit';
import { type PaletteStyle } from '@shared/lib/theme';
import { Calendar, CompactCalendar } from '@shared/ui';

interface SharedHabitListItemProps {
	sharedHabit: SharedHabit;
	index: number;
	paletteStyle: PaletteStyle;
}

const SharedHabitListItem = memo((props: SharedHabitListItemProps) => {
	const {
		sharedHabit,
		index,
		paletteStyle
	} = props;

	// UI localization
	const { t } = useTranslation();

	// Stores
	const settings = useSettingsStore((s) => s.settings);
	const sharedHabitsDispatch = useSharedHabitsStore((s) => s.sharedHabitsDispatch);

	// Shared menu
	const { openSharedHabitMenu } = useSharedHabitActions();

	// Refresh state
	const [isRefreshing, setIsRefreshing] = useState(false);

	// Snapshot dates as habit completed days
	const completedDays = useMemo(
		() => sharedHabit.snapshot.completedDays.map((date) => ({ date })),
		[sharedHabit.snapshot.completedDays]
	);

	const currentStreak = useMemo(
		() => getStreaks(completedDays).currentStreak,
		[completedDays]
	);

	const refreshSharedHabit = async () => {
		if (isRefreshing) return;

		setIsRefreshing(true);

		try {
			const res = await loadSharedHabit(
				createShareCode(sharedHabit.shareId, sharedHabit.shareKey)
			);

			if (res.status !== 'ok') {
				toast.error(t('habits.shared.refreshError'));
				return;
			}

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
						addedAt: sharedHabit.addedAt
					}
				}
			});
		} finally {
			setIsRefreshing(false);
		}
	};

	const calendarProps = {
		highlightToday: settings.calendarHighlightToday,
		showDayNames: settings.calendarShowDayNames,
		showDayNumbers: settings.calendarShowDayNumbers,
		getCompletedDates: (days: string[]) => (
			getCompletedDatesSet(completedDays, ...days)
		),
		paletteStyle
	};

	const calendar = settings.calendarView === 'compact'
		? <CompactCalendar {...calendarProps} />
		: <Calendar {...calendarProps} />;

	return (
		<motion.li
			key={sharedHabit.shareId}
			whileTap={{
				filter: 'brightness(0.8)',
				scale: 0.98,
				transition: { duration: 0.1 }
			}}
			{...getCardMotionProps(index)}
		>
			<HabitCard
				habit={sharedHabit}
				paletteStyle={paletteStyle}
				currentStreak={currentStreak}
				syncStatus={isRefreshing ? 'syncing' : 'idle'}
				isShared
				content={calendar}
				onClick={() => openSharedHabitMenu({
					sharedHabit,
					paletteStyle,
					onRefresh: () => void refreshSharedHabit()
				})}
			/>
		</motion.li>
	);
});

export default SharedHabitListItem;

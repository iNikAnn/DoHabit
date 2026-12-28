import { memo, useMemo } from 'react';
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
import { useRefreshSharedHabit } from '@features/share-habit';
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
	const isRefreshing = useSharedHabitsStore(
		(s) => s.refreshingShareIds[sharedHabit.shareId] ?? false
	);

	// Shared menu and refresh
	const { openSharedHabitMenu } = useSharedHabitActions();
	const refreshSharedHabit = useRefreshSharedHabit();

	// Snapshot fields exposed to the shared habit card
	const habit = useMemo(
		() => ({
			title: sharedHabit.snapshot.title,
			iconTitle: sharedHabit.snapshot.iconTitle
		}),
		[sharedHabit.snapshot.iconTitle, sharedHabit.snapshot.title]
	);

	// Snapshot dates as habit completed days
	const completedDays = useMemo(
		() => sharedHabit.snapshot.completedDays.map((date) => ({ date })),
		[sharedHabit.snapshot.completedDays]
	);

	const currentStreak = useMemo(
		() => getStreaks(completedDays).currentStreak,
		[completedDays]
	);

	const handleRefresh = async () => {
		const res = await refreshSharedHabit(sharedHabit);

		// A revoked share is removed automatically without a retry toast
		if (res?.status === 'not-found') {
			toast.info(t('habits.shared.revokedInfo'));
			return;
		}

		if (res && res.status !== 'ok') {
			toast.error(t('habits.shared.refreshError'));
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
				habit={habit}
				by={sharedHabit.by}
				paletteStyle={paletteStyle}
				currentStreak={currentStreak}
				syncStatus={isRefreshing ? 'syncing' : 'idle'}
				isShared
				content={calendar}
				onClick={() => openSharedHabitMenu({
					sharedHabit,
					paletteStyle,
					onRefresh: () => void handleRefresh()
				})}
			/>
		</motion.li>
	);
});

export default SharedHabitListItem;

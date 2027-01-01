import styles from './HabitStatisticsPage.module.css';
import { useMemo, useState } from 'react';
import clsx from 'clsx';
import { useTranslation } from 'react-i18next';
import { type ChartOptions } from 'chart.js';
import { MonthlyChart } from '@widgets/habit-stats/monthly-chart';
import { StreakHistory } from '@widgets/habit-stats/streak-history';
import { StreakOverview } from '@widgets/habit-stats/streak-overview';
import { TotalCompletedMetric } from '@widgets/habit-stats/total-completed-metric';
import { WeekdayChart } from '@widgets/habit-stats/weekday-chart';
import {
	getCompletedDatesSet,
	getCurrentStreak,
	getYearStreaks,
	useHabitsStore
} from '@entities/habit';
import { getPaletteStyle } from '@shared/lib/theme';
import { Calendar, useDialogStore, YearPicker } from '@shared/ui';
import { useRouteState } from '@shared/lib/router';

function HabitStatisticsPage() {
	// Localization, navigation, and stores
	const { t } = useTranslation();
	const { habitId } = useRouteState<'STATISTICS'>();
	const habits = useHabitsStore((s) => s.habits);
	const openDialog = useDialogStore((s) => s.open);

	// Habit and palette
	const habit = useMemo(
		() => habits.find((h) => h.id === habitId),
		[habits, habitId]
	);
	const paletteStyle = getPaletteStyle(habit?.colorIndex ?? 0);
	const completedDays = useMemo(
		() => habit?.completedDays ?? [],
		[habit]
	);

	// Selected year and its days
	const currYear = new Date().getFullYear();
	const earliestYear = new Date(
		completedDays.at(-1)?.date ?? String(currYear)
	).getFullYear();
	const [selectedYear, setSelectedYear] = useState(currYear);
	const selectedDays = useMemo(
		() => completedDays.filter(
			(day) => new Date(day.date).getFullYear() === selectedYear
		),
		[completedDays, selectedYear]
	);

	// Streaks
	const currentStreak = useMemo(
		() => getCurrentStreak(completedDays),
		[completedDays]
	);
	const { allStreaks, longestStreak } = useMemo(
		() => getYearStreaks(completedDays, selectedYear),
		[completedDays, selectedYear]
	);
	const filteredStreaks = useMemo(
		() => allStreaks.filter((s) => s.length > 1),
		[allStreaks]
	);

	// Chart options and palette color for canvas
	const chartOptions: ChartOptions<'bar' | 'line'> = {
		scales: {
			x: {
				border: { display: false },
				grid: { color: 'transparent', lineWidth: 0.4 },
			},

			y: {
				border: { display: false },
				grid: { color: 'transparent', lineWidth: 0.4 },
			}
		}
	};

	// FIXME: Canvas API doesn't support CSS color functions, so resolve them manually here.
	const tempDiv = document.createElement('div');
	tempDiv.className = clsx('paletteItem', styles.statistics);
	tempDiv.style.setProperty('--hue', paletteStyle['--hue']);
	tempDiv.style.color = 'var(--base-color)';
	document.querySelector('.App')?.append(tempDiv);
	const computedColor = getComputedStyle(tempDiv).color;
	tempDiv.remove();

	// Actions
	const handleOpenYearCalendar = () => {
		openDialog({
			title: t('habits.stats.yearCalendarTitle', { year: selectedYear }),
			children: (
				<Calendar
					startMonth={new Date(selectedYear, 0, 1)}
					monthsCount={12}
					columns={3}
					paletteStyle={paletteStyle}
					highlightToday={true}
					showMonthNames={true}
					getCompletedDates={(days) => getCompletedDatesSet(completedDays, ...days)}
				/>
			)
		});
	};

	return (
		<div
			style={paletteStyle}
			className={clsx('paletteItem', styles.statistics)}
		>
			<YearPicker
				value={selectedYear}
				min={earliestYear}
				max={currYear}
				onChange={setSelectedYear}
				onYearClick={handleOpenYearCalendar}
				yearButtonLabel={t('habits.stats.yearCalendarButton', { year: selectedYear })}
			/>

			<StreakOverview
				currentStreak={selectedYear === currYear ? currentStreak : undefined}
				longestStreak={longestStreak}
			/>

			<WeekdayChart
				days={selectedDays}
				options={chartOptions as ChartOptions<'bar'>}
				color={computedColor}
			/>

			<TotalCompletedMetric
				days={selectedDays}
				year={selectedYear}
			/>

			<MonthlyChart
				days={selectedDays}
				options={chartOptions as ChartOptions<'line'>}
				color={computedColor}
			/>

			<StreakHistory
				streaks={filteredStreaks}
			/>
		</div>
	);
}

export { HabitStatisticsPage };
import styles from './HabitStatisticsPage.module.css';
import { useState } from 'react';
import clsx from 'clsx';
import { useTranslation } from 'react-i18next';
import { type ChartOptions } from 'chart.js';
import { MonthlyChart } from '@widgets/habit-stats/monthly-chart';
import { StreakHistory } from '@widgets/habit-stats/streak-history';
import { StreakOverview } from '@widgets/habit-stats/streak-overview';
import { TotalCompletedMetric } from '@widgets/habit-stats/total-completed-metric';
import { WeekdayChart } from '@widgets/habit-stats/weekday-chart';
import { getCompletedDatesSet, getStreaks, useHabitsStore } from '@entities/habit';
import { getPaletteStyle } from '@shared/lib/theme';
import { Calendar, useDialogStore, YearPicker } from '@shared/ui';
import { useInitialRouteState } from '@shared/lib/router';

function HabitStatisticsPage() {
	const { t } = useTranslation();
	const { habitId } = useInitialRouteState<'STATISTICS'>();
	const habits = useHabitsStore((s) => s.habits);
	const habit = habits.find((h) => h.id === habitId);
	const openDialog = useDialogStore((s) => s.open);
	const closeDialog = useDialogStore((s) => s.close);

	const paletteStyle = getPaletteStyle(habit?.colorIndex ?? 0);

	const completedDays = habit ? habit.completedDays : [];

	// --- Selected Year:START ---
	const currYear = new Date().getFullYear();
	const earliestYear = new Date(
		completedDays.at(-1)?.date ?? String(currYear)
	).getFullYear();

	const [selectedYear, setSelectedYear] = useState(currYear);
	// --- Selected Year:END ---

	const selectedDays = completedDays.filter(
		(day) => new Date(day.date).getFullYear() === selectedYear
	);

	// --- Streaks:START ---
	const { currentStreak } = getStreaks(completedDays);
	const { allStreaks, longestStreak } = getStreaks(selectedDays);
	const filteredStreaks = allStreaks.filter((s) => s.length > 1);
	// --- Streaks:END ---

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
			),
			actions: [{
				label: t('common.close'),
				variant: 'secondary',
				onClick: closeDialog
			}]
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
				currentStreak={currentStreak}
				longestStreak={longestStreak}
			/>

			<WeekdayChart
				days={selectedDays}
				options={chartOptions as ChartOptions<'bar'>}
				color={computedColor}
			/>

			<TotalCompletedMetric
				days={selectedDays}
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
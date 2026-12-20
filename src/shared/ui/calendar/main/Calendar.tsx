import styles from './Calendar.module.css';
import { useMemo } from 'react';
import clsx from 'clsx';
import Month from '../month/Month';
import { getCalendarRange } from '../lib/getCalendarRange';
import { type PaletteStyle } from '@shared/lib/theme';

interface CalendarProps {
	/** First month of the range. Defaults to a trailing range ending at the current month. */
	startMonth?: Date;
	/** Number of rendered months. Defaults to two trailing months. */
	monthsCount?: number;
	columns?: number;
	paletteStyle: PaletteStyle;

	highlightToday?: boolean;
	showMonthNames?: boolean;
	showDayNames?: boolean;
	showDayNumbers?: boolean;

	getCompletedDates: (days: string[]) => Set<string>;
}

const DEFAULT_MONTHS_COUNT = 2;
const DEFAULT_COLUMNS = 2;

/**
 * Main calendar component.
 */
function Calendar(props: CalendarProps) {
	const {
		startMonth,
		monthsCount = DEFAULT_MONTHS_COUNT,
		columns = DEFAULT_COLUMNS,
		paletteStyle,
		highlightToday,
		showMonthNames,
		showDayNames,
		showDayNumbers,
		getCompletedDates,
	} = props;

	const now = useMemo(() => new Date(), []);
	const startYear = startMonth?.getFullYear();
	const startMonthIndex = startMonth?.getMonth();

	const { months, datesRange } = useMemo(
		() => getCalendarRange({
			monthsCount,
			now,
			start: startYear === undefined || startMonthIndex === undefined
				? undefined
				: { year: startYear, month: startMonthIndex }
		}),
		[monthsCount, now, startMonthIndex, startYear]
	);

	const completedSet = getCompletedDates(datesRange);

	return (
		<div
			style={{
				gridTemplateColumns: `repeat(${columns}, 1fr)`,
				...paletteStyle
			}}
			className={clsx('paletteItem', styles.calendar)}
		>
			{months.map((monthDate) => (
				<Month
					key={monthDate.toISOString()}
					today={now}
					monthDate={monthDate}
					completedSet={completedSet}
					highlightToday={highlightToday}
					showMonthNames={showMonthNames}
					showDayNames={showDayNames}
					showDayNumbers={showDayNumbers}
				/>
			))}
		</div>
	);
}

export { Calendar };
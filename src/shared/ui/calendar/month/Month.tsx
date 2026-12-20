import styles from './Month.module.css';
import { useEffect, useMemo, useRef } from 'react';
import { startCase } from 'es-toolkit';
import { useTranslation } from 'react-i18next';
import {
	formatDate,
	getDaysInMonth,
	getMonthLabels,
	getMonthStartOffset,
	getWeekdayLabels
} from '@shared/lib/date-time';

interface Props {
	today: Date;
	monthDate: Date;
	completedSet: Set<string>;
	highlightToday?: boolean;
	showDayNames?: boolean;
	showDayNumbers?: boolean;
	showMonthNames?: boolean;
}

const DPR = window.devicePixelRatio ?? 1;
const COLS = 7;
const GAP = 3;
const RADIUS = 5;

/**
 * Displays a single month grid with daily status.
 */
function Month(props: Props) {
	const {
		today,
		monthDate,
		completedSet,
		highlightToday,
		showDayNames,
		showDayNumbers,
		showMonthNames
	} = props;

	// UI localization
	const { i18n } = useTranslation();
	const lang = i18n.language;

	const year = monthDate.getFullYear();
	const month = monthDate.getMonth();
	const monthStr = String(month + 1).padStart(2, '0');
	const weekdayLables = getWeekdayLabels(lang, { length: lang === 'zh' ? 'narrow' : 'short' });

	const monthTitle = useMemo(() => {
		const label = getMonthLabels(lang)[month] ?? '';
		return startCase(label);
	}, [lang, month]);

	// Get total days and empty cells before first day
	const daysInMonth = getDaysInMonth(monthDate);
	const startOffset = getMonthStartOffset(monthDate);
	const totalCells = startOffset + daysInMonth;
	const rows = Math.ceil(totalCells / COLS) + (showDayNames ? 1 : 0);

	const canvasRef = useRef<HTMLCanvasElement>(null);

	/**
	 * Renders the habit calendar grid onto the canvas.
	 */
	useEffect(() => {
		const canvas = canvasRef.current;
		if (!canvas) return;

		const ctx = canvas.getContext('2d');
		if (!ctx) return;

		const logicalWidth = canvas.clientWidth;
		const cellSize = (logicalWidth - GAP * (COLS - 1)) / COLS;
		const logicalHeight = rows * (cellSize + GAP) - GAP;
		const radius = Math.min(RADIUS, cellSize * 0.2);
		const todayStroke = Math.max(1, Math.min(2, cellSize * 0.12));
		const todayInset = todayStroke / 2;

		canvas.width = logicalWidth * DPR;
		canvas.height = logicalHeight * DPR;

		canvas.style.borderColor = 'var(--color-primary)';
		canvas.style.color = 'var(--base-color)';
		canvas.style.backgroundColor = 'var(--darkened-color)';
		canvas.style.accentColor = 'var(--softened-color)';

		const {
			borderColor: strokeColor,
			color: baseColor,
			backgroundColor: darkColor,
			accentColor: softColor
		} = getComputedStyle(canvas);

		canvas.style.borderColor = '';
		canvas.style.color = '';
		canvas.style.backgroundColor = '';

		ctx.setTransform(1, 0, 0, 1, 0, 0);
		ctx.scale(DPR, DPR);
		ctx.clearRect(0, 0, logicalWidth, logicalHeight);

		const fontSize = cellSize * 0.55;
		const fontOffset = fontSize * 0.08;

		ctx.textAlign = 'center';
		ctx.textBaseline = 'middle';
		ctx.font = `bold ${fontSize}px monospace`;

		let shiftY = 0;

		if (showDayNames) {
			for (let i = 0; i < 7; i++) {
				const x = i * (cellSize + GAP);
				const isToday = ((i + 1) % COLS) === today.getDay();
				const isCurrentMonth = today.getMonth() === month;

				const label = startCase(weekdayLables[i].slice(0, 2));

				ctx.fillStyle = (isToday && isCurrentMonth) ? strokeColor : softColor;
				ctx.fillText(label, x + cellSize / 2, shiftY + cellSize / 2);
			}

			shiftY += cellSize + GAP;
		}

		for (let i = 0; i < totalCells; i++) {
			if (i < startOffset) continue;

			const col = i % COLS;
			const row = Math.floor(i / COLS);
			const x = col * (cellSize + GAP);
			const y = shiftY + row * (cellSize + GAP);

			const dayNum = i - startOffset + 1;
			const dayStr = `${year}-${monthStr}-${String(dayNum).padStart(2, '0')}`;

			const isToday = dayStr === formatDate(today);
			const isCompleted = completedSet.has(dayStr);

			ctx.fillStyle = isCompleted ? baseColor : darkColor;

			ctx.beginPath();
			ctx.roundRect(x, y, cellSize, cellSize, radius);
			ctx.fill();

			if (isToday && highlightToday) {
				ctx.strokeStyle = strokeColor;
				ctx.lineWidth = todayStroke;
				ctx.beginPath();
				ctx.roundRect(
					x + todayInset,
					y + todayInset,
					cellSize - todayStroke,
					cellSize - todayStroke,
					Math.max(0, radius - todayInset)
				);
				ctx.stroke();
			}

			if (showDayNumbers) {
				ctx.fillStyle = isCompleted ? strokeColor : softColor;
				ctx.fillText(String(dayNum), x + cellSize / 2, y + cellSize / 2 + fontOffset);
			}
		}
	}, [completedSet, highlightToday, month, monthStr, rows, startOffset, showDayNames, showDayNumbers, today, totalCells, weekdayLables, year]);

	return (
		<div className={styles.month}>
			{showMonthNames && (
				<div className={styles.monthTitle}>
					{monthTitle}
				</div>
			)}

			<canvas
				ref={canvasRef}
				style={{
					display: 'block',
					width: '100%',
					height: 'auto'
				}}
			/>
		</div>
	);

	// TODO: Remove this legacy DOM-based rendering after verifying canvas stability and performance
	// const days = Array.from({ length: totalCells }, (_, i) => {
	// 	// Render empty slots for correct weekday alignment
	// 	if (i < startOffset) return <div key={`empty-${i}`} className={styles.day} />;

	// 	const dayNum = i - startOffset + 1;
	// 	const dayStr = `${year}-${monthStr}-${String(dayNum).padStart(2, '0')}`;

	// 	const isToday = dayStr === formatDate(today);
	// 	const isCompleted = completedSet.has(dayStr);

	// 	return (
	// 		<div
	// 			key={dayNum}
	// 			style={{
	// 				color: isCompleted
	// 					? 'inherit'
	// 					: 'var(--softened-color)',
	// 				backgroundColor: isCompleted
	// 					? 'var(--base-color)'
	// 					: 'var(--darkened-color)',
	// 				outline: (isToday && highlightToday) ? '2px solid var(--color-primary)' : '',
	// 				outlineOffset: '-2px',
	// 			}}
	// 			className={styles.day}
	// 		>
	// 			{showDayNumbers && dayNum}
	// 		</div>
	// 	);
	// });

	// const weekdays = showDayNames
	// 	? weekdayLables.map((weekday, index) => {
	// 		const isToday = ((index + 1) % 7) === today.getDay();
	// 		const isCurrentMonth = today.getMonth() === monthDate.getMonth();

	// 		return (
	// 			<div
	// 				key={weekday}
	// 				style={{
	// 					color: (isToday && isCurrentMonth)
	// 						? 'inherit'
	// 						: 'var(--softened-color)',
	// 				}}
	// 				className={styles.weekday}
	// 			>
	// 				{startCase(weekday.slice(0, 2))}
	// 			</div>
	// 		);
	// 	})
	// 	: null;

	// return (
	// 	<div className={styles.month}>
	// 		{showDayNames && (
	// 			<div className={styles.weekdaysGrid}>
	// 				{weekdays}
	// 			</div>
	// 		)}

	// 		<div className={styles.daysGrid}>
	// 			{days}
	// 		</div>
	// 	</div>
	// );
}

export default Month;
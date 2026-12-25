import styles from './HabitCard.module.css';
import { type CSSProperties, type ReactNode } from 'react';
import clsx from 'clsx';
import type { Habit, SharedHabitSyncStatus } from '../../model/types';
import HabitHeader from '../habit-header/HabitHeader';
import { type PaletteStyle } from '@shared/lib/theme';
import { Card } from '@shared/ui';

interface HabitCardProps {
	habit: Pick<Habit, 'title' | 'iconTitle' | 'share'>;
	headerAction?: ReactNode;
	paletteStyle: PaletteStyle;
	currentStreak?: number;
	syncStatus?: SharedHabitSyncStatus;
	isShared?: boolean;
	by?: string;
	content?: ReactNode;
	onClick: (e: React.MouseEvent<HTMLDivElement>) => void;
}

function HabitCard(props: HabitCardProps) {
	const {
		habit,
		headerAction,
		paletteStyle,
		currentStreak,
		syncStatus,
		isShared,
		by,
		content,
		onClick
	} = props;

	const style = {
		padding: 0,
		...paletteStyle
	} as CSSProperties;

	return (
		<Card
			style={style}
			className={clsx('paletteItem', styles.habit)}
			onClick={onClick}
		>
			<HabitHeader
				habit={habit}
				action={headerAction}
				currentStreak={currentStreak}
				syncStatus={syncStatus}
				isShared={isShared}
				by={by}
			/>

			{content && (
				<div className={styles.contentWrapper}>
					{content}
				</div>
			)}
		</Card>
	);
}

export { HabitCard };
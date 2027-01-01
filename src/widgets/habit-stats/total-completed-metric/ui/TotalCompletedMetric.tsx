import styles from './TotalCompletedMetric.module.css';
import { useTranslation } from 'react-i18next';
import { FaHashtag } from 'react-icons/fa';
import { type CompletedDay, getYearCompletionRate } from '@entities/habit';
import { Card } from '@shared/ui';

interface Props {
	days: CompletedDay[];
	year: number;
}

const BG = '#99d3ff20';
const PROGRESS_TRACK_BG = '#99d3ff40';
const PROGRESS_FILL_BG = '#3d97dc';

/**
 * Displays the total number of completions and the completion rate for a selected year.
 */
function TotalCompletedMetric({ days, year }: Props) {
	const { t } = useTranslation();
	const { percent } = getYearCompletionRate(days.length, year);

	return (
		<Card
			title={t('habits.stats.totalCompletedTitle')}
			description={t('habits.stats.totalCompletedDesc', { year })}
			badgeIcon={<FaHashtag />}
			badgeColors={{
				bg: BG,
				color: PROGRESS_FILL_BG
			}}
			style={{ backgroundColor: BG }}
		>
			<div className={styles.content}>
				<div className={styles.stats}>
					<span className={styles.count}>{days.length}</span>
					<span className={styles.percent}>{percent}%</span>
				</div>

				<div
					className={styles.progress}
					style={{ backgroundColor: PROGRESS_TRACK_BG }}
					aria-hidden
				>
					<div
						className={styles.progressFill}
						style={{
							width: `${percent}%`,
							backgroundColor: PROGRESS_FILL_BG
						}}
					/>
				</div>
			</div>
		</Card>
	);
}

export { TotalCompletedMetric };

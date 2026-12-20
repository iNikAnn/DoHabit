import styles from './YearPicker.module.css';
import clsx from 'clsx';
import { FaCalendarAlt, FaMinus, FaPlus } from 'react-icons/fa';
import { Button, Card } from '@shared/ui';

interface YearPickerProps {
	value: number;
	min: number;
	max: number;
	onChange: (v: number) => void;
	onYearClick?: () => void;
	yearButtonLabel?: string;
}

/**
 * A controlled picker component for cycling through a range of years
 * using increment and decrement buttons.
 */
function YearPicker(props: YearPickerProps) {
	const {
		value,
		min,
		max,
		onChange,
		onYearClick,
		yearButtonLabel
	} = props;

	const handleDecrease = () => {
		onChange(Math.max(min, value - 1));
	};

	const handleIncrease = () => {
		onChange(Math.min(max, value + 1))
	};

	return (
		<Card
			className={styles.card}
			childrenClassName={styles.yearPicker}
		>
			<Button
				className={styles.button}
				variant='secondary'
				disabled={value <= min}
			>
				<FaMinus onClick={handleDecrease} />
			</Button>

			<h2>
				{onYearClick ? (
					<Button
						className={clsx(styles.button, styles.yearButton)}
						variant='secondary'
						aria-label={yearButtonLabel}
						onClick={onYearClick}
					>
						{value}
						<FaCalendarAlt aria-hidden />
					</Button>
				) : value}
			</h2>

			<Button
				className={styles.button}
				variant='secondary'
				disabled={value >= max}
			>
				<FaPlus onClick={handleIncrease} />
			</Button>
		</Card>
	);
}

export { YearPicker };
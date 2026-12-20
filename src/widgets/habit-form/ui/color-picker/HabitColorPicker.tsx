import styles from './HabitColorPicker.module.css';
import { useTranslation } from 'react-i18next';
import { type Habit } from '@entities/habit';
import { getPaletteHues, getPaletteStyle } from '@shared/lib/theme';
import { SectionHeader } from '@shared/ui';

interface Props {
	habits: Habit[];
	initialColorIndex?: number;
}

function HabitColorPicker({ habits, initialColorIndex = 0 }: Props) {
	const { t } = useTranslation();
	const hues = getPaletteHues();
	const usedColors = new Set(habits.map((h) => h.colorIndex));

	const colorList = hues.map((hue, index) => {
		const isUsed = usedColors.has(index);

		return (
			<label
				key={hue}
				style={{
					backgroundColor: 'var(--base-color)',
					...getPaletteStyle(index)
				}}
				className={`paletteItem ${styles.label}`}
			>
				<input
					type='radio'
					name='colorIndex'
					id={`color-${index}`}
					value={index}
					defaultChecked={index === initialColorIndex || !index}
				/>

				<div className={styles.checkmark} />

				{isUsed && (
					<div className={styles.usedIndicator} />
				)}
			</label>
		);
	});

	return (
		<section>
			<SectionHeader
				title={t('habits.form.colorTitle')}
				description={habits.length > 0
					? t('habits.form.colorDesc')
					: undefined}
			/>

			<div className={styles.colorList}>
				{colorList}
			</div>
		</section>
	);
}

export default HabitColorPicker;
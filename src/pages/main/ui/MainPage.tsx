import styles from './MainPage.module.css';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { pageMotionProps } from '../model/page.animations';
import { AppHeader } from '@widgets/app-header';
import { HabitList } from '@widgets/habit-list';
import { WelcomeView } from '@widgets/welcome-view';
import { useSettingsStore } from '@entities/settings';
import { useSharedHabitsStore } from '@entities/shared-habit';
import { SegmentedControl } from '@shared/ui';

type MainTab = 'my' | 'shared';

function MainPage() {
	const { t } = useTranslation();
	const { hasSeenWelcome } = useSettingsStore((s) => s.settings);
	const sharedHabits = useSharedHabitsStore((s) => s.sharedHabits);
	const [activeTab, setActiveTab] = useState<MainTab>('my');

	// 1. Render onboarding screen for first-time users
	if (!hasSeenWelcome) {
		return <WelcomeView />;
	}

	const hasSharedHabits = sharedHabits.length > 0;
	const currentTab = hasSharedHabits ? activeTab : 'my';

	// 2. Render main application interface
	return (
		<motion.div
			className={styles.mainPage}
			{...pageMotionProps}
		>
			<AppHeader />

			<div className={styles.content}>
				{hasSharedHabits && (
					<div className={styles.tabs}>
						<SegmentedControl
							options={[
								{ value: 'my', label: t('habits.tabs.my') },
								{ value: 'shared', label: t('habits.tabs.shared') }
							]}
							value={currentTab}
							onChange={setActiveTab}
						/>
					</div>
				)}

				{currentTab === 'my' && <HabitList />}
				{currentTab === 'shared' && <HabitList isShared />}
			</div>
		</motion.div>
	);
}

export { MainPage };
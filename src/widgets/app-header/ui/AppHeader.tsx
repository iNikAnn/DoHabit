import styles from './AppHeader.module.css';
import clsx from 'clsx';
import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { FaLink, FaPlus } from 'react-icons/fa';
import { getNavItems } from '../model/navigation';
import { openAddSharedHabitDialog } from '@features/share-habit';
import { getNavigationTarget } from '@shared/lib/router';
import { Button, useDrawerStore } from '@shared/ui';

/**
 * Main application header with navigation.
 *
 * Uses {@link getNavItems} to render links.
 */
function AppHeader() {
	const { t } = useTranslation();
	const navigate = useNavigate();
	const openDrawer = useDrawerStore((s) => s.open);
	const navItems = getNavItems();

	const openAddHabitDrawer = () => {
		openDrawer({
			title: t('habits.addMenu.title'),
			actions: [
				{
					icon: FaPlus,
					label: t('habits.addMenu.new'),
					onClick: () => {
						const target = getNavigationTarget('HABIT_EDITOR', {});
						navigate(target.to, { state: target.state });
					}
				},
				{
					icon: FaLink,
					label: t('habits.addMenu.byCode'),
					onClick: openAddSharedHabitDialog
				}
			]
		});
	};

	return (
		<div className='header-wrapper'>
			<header className={styles.header}>
				<div className={styles.logoWrapper}>
					<span className={styles.logo} />
					<h1>DoHabit</h1> {/* eslint-disable-line */}
				</div>

				<nav className={clsx('bg-surface-bordered', styles.nav)}>
					<ul className={styles.navList}>
						<li>
							<Button
								className={styles.navItem}
								onClick={openAddHabitDrawer}
							>
								<FaPlus />
							</Button>
						</li>

						{navItems.map((item) => {
							const { to, state, icon: Icon } = item;

							return (
								<li key={item.to}>
									<Button
										to={to}
										state={state}
										className={styles.navItem}
									>
										<Icon />
									</Button>
								</li>
							);
						})}
					</ul>
				</nav>
			</header>
		</div>
	);
}

export { AppHeader };
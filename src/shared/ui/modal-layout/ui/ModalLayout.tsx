import styles from './ModalLayout.module.css';
import { useContext } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import ModalHeader from './ModalHeader';
import { modalMotionProps } from '../model/modal.animations';
import {
	DirectionContext,
	ROUTES,
	getRouteKeyByPathname,
	useInitialRouteState
} from '@shared/lib/router';

/**
 * Shared layout for all modal routes.
 */
function ModalLayout() {
	// Localization
	const { t } = useTranslation();

	// Router navigation
	const location = useLocation();
	const navigate = useNavigate();
	const routeKey = getRouteKeyByPathname(location.pathname);

	// Transition direction
	const direction = useContext(DirectionContext);

	// Navigation state title overrides the route default
	const { modalTitle } = useInitialRouteState();
	const defaultTitle = routeKey ? t(ROUTES[routeKey].titleKey) : undefined;
	const title = modalTitle ?? defaultTitle ?? 'DoHabit'; // eslint-disable-line

	// Navigate one level up to close the modal view
	const handleClose = () => {
		// Direct URL opens have no previous in-app screen, so fall back to home
		if (location.key === 'default') {
			navigate('/', { replace: true });
			return;
		}

		navigate(-1);
	};

	return (
		<motion.div
			className={styles.modal}
			custom={direction}
			{...modalMotionProps}
		>
			<ModalHeader
				title={title}
				onClose={handleClose}
			/>

			<div
				id='modalChildrenWrapper'
				className={styles.content}
			>
				<Outlet />
			</div>
		</motion.div>
	);
}

export { ModalLayout };
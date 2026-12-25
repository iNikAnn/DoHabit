import { useTranslation } from 'react-i18next';
import { FaSyncAlt } from 'react-icons/fa';
import type { SharedHabit } from '@entities/shared-habit';
import type { PaletteStyle } from '@shared/lib/theme';
import { type DrawerAction, useDrawerStore } from '@shared/ui';
import type { CSSProperties } from 'react';

interface OpenSharedHabitMenuParams {
	sharedHabit: SharedHabit;
	paletteStyle: PaletteStyle;
	onRefresh: () => void;
}

/**
 * Hook to manage shared habit drawer menu logic.
 */
function useSharedHabitActions() {
	const { t } = useTranslation();
	const openDrawer = useDrawerStore((s) => s.open);

	const getActions = (params: OpenSharedHabitMenuParams): DrawerAction[] => {
		const {
			paletteStyle,
			onRefresh
		} = params;

		const buttonStyle: CSSProperties = {
			backgroundColor: 'var(--darkened-color)',
			...paletteStyle
		};

		return [
			// Refresh snapshot from the owner
			{
				icon: FaSyncAlt,
				label: t('habits.shared.refresh'),
				onClick: onRefresh,
				style: buttonStyle,
				className: 'paletteItem'
			}
		];
	};

	return {
		openSharedHabitMenu: (params: OpenSharedHabitMenuParams) => {
			openDrawer({
				title: params.sharedHabit.title,
				actions: getActions(params)
			});
		}
	};
}

export { useSharedHabitActions };

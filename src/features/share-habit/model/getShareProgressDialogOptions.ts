import { t } from 'i18next';
import type { Habit } from '@entities/habit';
import type { DialogContent } from '@shared/ui';

/**
 * Builds the shared dialog metadata for the share progress flow.
 */
function getShareProgressDialogOptions(habit: Habit): Omit<DialogContent, 'children'> {
	const share = habit.share;

	return {
		status: share ? 'success' : 'info',
		align: 'center',
		title: share
			? t('habits.shareProgress.readyTitle')
			: t('habits.actions.shareProgress'),
		subTitle: share
			? t('habits.shareProgress.readyDescription')
			: undefined,
		text: share
			? undefined
			: t('habits.shareProgress.description'),
		hideCloseAction: !share
	};
}

export { getShareProgressDialogOptions };

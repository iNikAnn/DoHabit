import { t } from 'i18next';
import type { Habit } from '@entities/habit/model/types';
import { dialogStore } from '@shared/ui';
import { ShareProgressDialogContent } from '../ui/ShareProgressDialogContent';

/**
 * Opens the share progress description dialog.
 */
function openShareProgressDialog(habit: Habit) {
	const share = habit.share;

	dialogStore.getState().open({
		title: share
			? t('habits.shareProgress.readyTitle')
			: t('habits.actions.shareProgress'),
		subTitle: share
			? t('habits.shareProgress.readyDescription')
			: undefined,
		text: share
			? undefined
			: t('habits.shareProgress.description'),
		children: <ShareProgressDialogContent habit={habit} />,
		hideCloseAction: !share
	});
}

export { openShareProgressDialog };

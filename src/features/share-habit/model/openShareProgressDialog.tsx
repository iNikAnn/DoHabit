import { t } from 'i18next';
import type { Habit } from '@entities/habit/model/types';
import { dialogStore } from '@shared/ui';
import { ShareProgressDialogContent } from '../ui/ShareProgressDialogContent';

/**
 * Opens the share progress description dialog.
 */
function openShareProgressDialog(habit: Habit) {
	dialogStore.getState().open({
		title: t('habits.actions.shareProgress'),
		text: t('habits.shareProgress.description'),
		children: <ShareProgressDialogContent habit={habit} />
	});
}

export { openShareProgressDialog };

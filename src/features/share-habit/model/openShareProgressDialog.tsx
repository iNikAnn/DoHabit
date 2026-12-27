import type { Habit } from '@entities/habit';
import { dialogStore } from '@shared/ui';
import { ShareProgressDialogContent } from '../ui/ShareProgressDialogContent';
import { getShareProgressDialogOptions } from './getShareProgressDialogOptions';

/**
 * Opens the share progress description dialog.
 */
function openShareProgressDialog(habit: Habit) {
	dialogStore.getState().open({
		...getShareProgressDialogOptions(habit),
		children: <ShareProgressDialogContent habit={habit} />
	});
}

export { openShareProgressDialog };

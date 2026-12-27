import { t } from 'i18next';
import type { ButtonVariant } from '../../button/types';
import { dialogStore } from './store';
import type { DialogAlign, DialogStatus, OpenDialogOptions } from './types';

export interface ConfirmDialogOptions {
	title: string;
	text?: string;
	subTitle?: string;
	status?: DialogStatus;
	align?: DialogAlign;
	confirmLabel?: string;
	cancelLabel?: string;
	confirmVariant?: ButtonVariant;
}

/**
 * Opens a confirmation dialog and resolves with the user's choice.
 * Resolves false when the dialog is dismissed without an action.
 */
function confirmDialog(
	options: ConfirmDialogOptions,
	openOptions?: OpenDialogOptions
): Promise<boolean> {
	const {
		title,
		text,
		subTitle,
		status,
		align,
		confirmLabel = t('common.confirm'),
		cancelLabel = t('common.cancel'),
		confirmVariant = 'primary'
	} = options;

	return new Promise((resolve) => {
		let settled = false;

		const settle = (value: boolean) => {
			if (settled) return;

			settled = true;
			resolve(value);
		};

		dialogStore.getState().open({
			title,
			text,
			subTitle,
			status,
			align,
			hideCloseAction: true,
			actions: [
				{
					label: cancelLabel,
					variant: 'secondary',
					onClick: () => settle(false)
				},
				{
					label: confirmLabel,
					variant: confirmVariant,
					onClick: () => settle(true)
				}
			],
			onClose: () => settle(false)
		}, openOptions);
	});
}

export { confirmDialog };

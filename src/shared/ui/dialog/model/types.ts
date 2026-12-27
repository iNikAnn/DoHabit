import type { CSSProperties, ReactNode } from 'react';
import type { ButtonProps } from '@shared/ui';

export interface DialogAction extends ButtonProps {
	label: string;
	flex?: CSSProperties['flex'];
}

export type DialogStatus = 'success' | 'error' | 'info' | 'warning';
export type DialogAlign = 'start' | 'center';

export interface DialogContent {
	title?: string;
	subTitle?: string;
	imgSrc?: string;

	/** Renders a centered status icon. */
	status?: DialogStatus;

	align?: DialogAlign;
	text?: string;
	children?: ReactNode;
	actions?: DialogAction[];
	hideCloseAction?: boolean;

	/** Called when the dialog is closed or replaced. */
	onClose?: () => void;
}

export interface OpenDialogOptions {
	replace?: boolean;
}

export interface DialogState {
	content?: DialogContent | null;
	dialogId: number;
	queue: DialogContent[];
	open: (
		content: DialogContent,
		options?: OpenDialogOptions
	) => void;
	openIfCurrent: (
		dialogId: number,
		content: DialogContent,
		options?: OpenDialogOptions
	) => void;
	close: () => void;
}
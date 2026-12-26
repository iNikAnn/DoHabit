import type { CSSProperties, ReactNode } from 'react';
import type { ButtonProps } from '@shared/ui';

export interface DialogAction extends ButtonProps {
	label: string;
	flex?: CSSProperties['flex'];
}

export interface DialogContent {
	title?: string;
	subTitle?: string;
	imgSrc?: string;
	text?: string;
	children?: ReactNode;
	actions?: DialogAction[];
	hideCloseAction?: boolean;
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
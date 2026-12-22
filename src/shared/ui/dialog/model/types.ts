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
}

export interface DialogState {
	content?: DialogContent | null;
	dialogId: number;
	open: (content: DialogContent) => void;
	close: () => void;
}
import {
	FaCheckCircle,
	FaExclamationCircle,
	FaExclamationTriangle,
	FaInfoCircle
} from 'react-icons/fa';
import type { IconType } from 'react-icons';
import type { DialogStatus } from './types';

export const DIALOG_STATUS_ICONS: Record<DialogStatus, IconType> = {
	success: FaCheckCircle,
	error: FaExclamationCircle,
	info: FaInfoCircle,
	warning: FaExclamationTriangle
};

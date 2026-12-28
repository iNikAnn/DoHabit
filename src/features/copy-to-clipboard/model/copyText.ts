import { t } from 'i18next';
import { toast } from 'sonner';
import { copyToClipboard } from '@shared/lib/dom';

interface CopyTextOptions {
	successMessage?: string;
	errorMessage?: string;
}

/**
 * Copies text to the clipboard and shows default toast feedback.
 * Custom toast messages can be passed through options.
 */
async function copyText(text: string, options: CopyTextOptions = {}): Promise<boolean> {
	const success = await copyToClipboard({ text });

	if (success) {
		toast.success(options.successMessage ?? t('common.notifications.copySuccess'));
	} else {
		toast.error(options.errorMessage ?? t('common.notifications.copyError'));
	}

	return success;
}

export { copyText };
export type { CopyTextOptions };

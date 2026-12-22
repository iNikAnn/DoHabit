import type { BackupReminderInterval } from '@entities/settings';

const BACKUP_REMINDER_INTERVAL_MS: Record<BackupReminderInterval, number> = {
	daily: 24 * 60 * 60 * 1000,
	weekly: 7 * 24 * 60 * 60 * 1000,
	monthly: 30 * 24 * 60 * 60 * 1000
};

interface IsBackupReminderDueParams {
	enabled: boolean;
	interval: BackupReminderInterval;
	lastReminderShownAt?: number;
	now: number;
}

/**
 * Checks whether the backup reminder interval has elapsed.
 */
function isBackupReminderDue({
	enabled,
	interval,
	lastReminderShownAt,
	now
}: IsBackupReminderDueParams): boolean {
	if (!enabled || lastReminderShownAt === undefined) return false;

	return now - lastReminderShownAt >= BACKUP_REMINDER_INTERVAL_MS[interval];
}

export { isBackupReminderDue };

import type { AchievementId } from '@entities/achievement';
import type { Habit } from '@entities/habit';
import type { Note } from '@entities/note';
import type { UserProfile } from '@entities/user';

const BACKUP_FORMAT = 'dohabit-backup';
const BACKUP_VERSION = 1;

const STATUS_VALID = 'valid';
const STATUS_INVALID = 'invalid';
const STATUS_UNSUPPORTED_VERSION = 'unsupported-version';

interface BackupSnapshot {
	user: UserProfile;
	habits: Habit[];
	notes: Note[];
	unlockedAt: Partial<Record<AchievementId, number>>;
}

interface BackupFileV1 {
	format: typeof BACKUP_FORMAT;
	version: typeof BACKUP_VERSION;
	exportedAt: string;
	data: BackupSnapshot;
}

type BackupParseResult =
	| { status: typeof STATUS_VALID; backup: BackupFileV1 }
	| { status: typeof STATUS_UNSUPPORTED_VERSION; version: number }
	| { status: typeof STATUS_INVALID };

function isPlainObject(value: unknown): value is Record<string, unknown> {
	return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isBackupData(value: unknown): boolean {
	if (!isPlainObject(value) || !isPlainObject(value.user)) return false;

	return typeof value.user.clientId === 'string'
		&& value.user.clientId.trim().length > 0
		&& Array.isArray(value.habits)
		&& Array.isArray(value.notes)
		&& isPlainObject(value.unlockedAt);
}

/**
 * Builds a versioned backup payload from a store snapshot.
 */
function createBackupFile(snapshot: BackupSnapshot): BackupFileV1 {
	return {
		format: BACKUP_FORMAT,
		version: BACKUP_VERSION,
		exportedAt: new Date().toISOString(),
		data: {
			user: snapshot.user,
			habits: snapshot.habits,
			notes: snapshot.notes,
			unlockedAt: snapshot.unlockedAt
		}
	};
}

/**
 * Validates and recognizes a decrypted backup payload.
 */
function parseBackupFile(value: unknown): BackupParseResult {
	if (!isPlainObject(value)) {
		return { status: STATUS_INVALID };
	}

	if (
		value.format === BACKUP_FORMAT
		&& typeof value.version === 'number'
		&& value.version > BACKUP_VERSION
	) {
		return { status: STATUS_UNSUPPORTED_VERSION, version: value.version };
	}

	if (
		value.format !== BACKUP_FORMAT
		|| value.version !== BACKUP_VERSION
		|| typeof value.exportedAt !== 'string'
		|| !isBackupData(value.data)
	) {
		return { status: STATUS_INVALID };
	}

	return { status: STATUS_VALID, backup: value as unknown as BackupFileV1 };
}

export {
	BACKUP_FORMAT,
	BACKUP_VERSION,
	createBackupFile,
	parseBackupFile
};
export type { BackupFileV1, BackupParseResult, BackupSnapshot };

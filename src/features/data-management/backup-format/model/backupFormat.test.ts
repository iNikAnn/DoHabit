import type { Habit } from '@entities/habit';
import type { Note } from '@entities/note';
import { afterEach, describe, expect, test, vi } from 'vitest';
import {
	BACKUP_FORMAT,
	BACKUP_VERSION,
	createBackupFile,
	parseBackupFile,
	type BackupSnapshot
} from './backupFormat';

const habit: Habit = {
	id: 'habit-1',
	title: 'Read',
	colorIndex: 1,
	iconTitle: 'book',
	frequency: 1,
	currentProgress: 0,
	lastActivityDate: '2026-08-03',
	completedDays: [{ date: '2026-08-03' }],
	createdAt: 1
};

const note: Note = {
	id: 'note-1',
	text: 'Finished a chapter',
	createdAt: 1
};

const snapshot: BackupSnapshot = {
	user: { clientId: 'client-1', createdAt: 1 },
	habits: [habit],
	notes: [note],
	unlockedAt: { 'fresh-start': 123 }
};

describe('backupFormat', () => {
	afterEach(() => {
		vi.useRealTimers();
	});

	test('creates a versioned backup file', () => {
		vi.useFakeTimers();
		vi.setSystemTime(new Date('2026-08-03T14:05:00.000Z'));

		expect(createBackupFile(snapshot)).toEqual({
			format: BACKUP_FORMAT,
			version: BACKUP_VERSION,
			exportedAt: '2026-08-03T14:05:00.000Z',
			data: {
				user: snapshot.user,
				habits: [habit],
				notes: [note],
				unlockedAt: snapshot.unlockedAt
			}
		});
	});

	test('parses a valid backup after JSON round-trip', () => {
		const backup = createBackupFile(snapshot);

		expect(parseBackupFile(JSON.parse(JSON.stringify(backup)))).toEqual({
			status: 'valid',
			backup
		});
	});

	test('rejects malformed backups', () => {
		expect(parseBackupFile(null)).toEqual({ status: 'invalid' });
		expect(parseBackupFile({ format: 'other', version: 1 })).toEqual({ status: 'invalid' });

		const backup = createBackupFile(snapshot);

		expect(parseBackupFile({
			...backup,
			data: { ...backup.data, user: { ...backup.data.user, clientId: ' ' } }
		})).toEqual({ status: 'invalid' });
		expect(parseBackupFile({
			...backup,
			data: { ...backup.data, habits: 'habits' }
		})).toEqual({ status: 'invalid' });
	});

	test('reports backups from a newer app version', () => {
		const backup = createBackupFile(snapshot);

		expect(parseBackupFile({
			...backup,
			version: BACKUP_VERSION + 1
		})).toEqual({
			status: 'unsupported-version',
			version: BACKUP_VERSION + 1
		});
	});
});

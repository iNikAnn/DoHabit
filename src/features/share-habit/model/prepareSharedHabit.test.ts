import type { Habit } from '@entities/habit/model/types';
import { decryptJsonWithPassword, isEncryptedBackup } from '@shared/lib/crypto';
import { describe, expect, test } from 'vitest';
import { prepareSharedHabit } from './prepareSharedHabit';

const habit: Habit = {
	id: 'habit-1',
	title: 'Quit smoking',
	colorIndex: 2,
	iconTitle: 'smokingBan',
	frequency: 1,
	currentProgress: 0,
	lastActivityDate: '2026-08-03',
	completedDays: [
		{ date: '2026-08-03' },
		{ date: '2026-08-02', isCompYdayBtnUsed: true }
	],
	createdAt: 1
};

describe('prepareSharedHabit', () => {
	test('encrypts the shared snapshot with the existing backup crypto', async () => {
		const prepared = await prepareSharedHabit(habit);
		const envelope = JSON.parse(prepared.encryptedSnapshot);

		expect(isEncryptedBackup(envelope)).toBe(true);
		expect(prepared.encryptedSnapshot).not.toContain('Quit smoking');
		expect(JSON.parse(await decryptJsonWithPassword(envelope, prepared.shareKey))).toEqual({
			schemaVersion: 1,
			title: 'Quit smoking',
			iconTitle: 'smokingBan',
			colorIndex: 2,
			completedDays: ['2026-08-03', '2026-08-02']
		});
	});

	test('builds a share code without the owner secret', async () => {
		const prepared = await prepareSharedHabit(habit);

		expect(prepared.code).toBe(`DH1.${prepared.shareId}.${prepared.shareKey}`);
		expect(prepared.ownerSecret).not.toBe(prepared.shareKey);
		expect(prepared.code).not.toContain(prepared.ownerSecret);
	});

	test('creates distinct shares', async () => {
		const first = await prepareSharedHabit(habit);
		const second = await prepareSharedHabit(habit);

		expect(first.shareId).not.toBe(second.shareId);
		expect(first.shareKey).not.toBe(second.shareKey);
		expect(first.ownerSecret).not.toBe(second.ownerSecret);
		expect(first.code).not.toBe(second.code);
		expect(first.encryptedSnapshot).not.toBe(second.encryptedSnapshot);
	});
});

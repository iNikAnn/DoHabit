import type { SharedHabit } from '../types';
import { describe, expect, test } from 'vitest';
import deleteSharedHabit from './deleteSharedHabit';

const sharedHabit: SharedHabit = {
	shareId: 'share-1',
	shareKey: 'key-1',
	snapshot: {
		schemaVersion: 1,
		title: 'Read',
		iconTitle: 'book',
		colorIndex: 1,
		completedDays: ['2026-01-01']
	}
};

describe('deleteSharedHabit', () => {
	test('removes the matching shared habit and keeps others', () => {
		const otherHabit: SharedHabit = {
			...sharedHabit,
			shareId: 'share-2'
		};

		expect(deleteSharedHabit({
			sharedHabits: [sharedHabit, otherHabit],
			payload: { shareId: 'share-1' }
		})).toEqual([otherHabit]);
	});

	test('keeps the list unchanged when the shared habit is missing', () => {
		expect(deleteSharedHabit({
			sharedHabits: [sharedHabit],
			payload: { shareId: 'missing' }
		})).toEqual([sharedHabit]);
	});
});

import type { SharedHabit } from '../types';
import { describe, expect, test } from 'vitest';
import addSharedHabit from './addSharedHabit';

const sharedHabit: SharedHabit = {
	shareId: 'share-1',
	shareKey: 'key-1',
	revision: 1,
	snapshot: {
		schemaVersion: 1,
		title: 'Read',
		iconTitle: 'book',
		colorIndex: 1,
		completedDays: ['2026-01-01']
	},
	title: 'Read',
	iconTitle: 'book',
	colorIndex: 1,
	addedAt: 100
};

describe('addSharedHabit', () => {
	test('adds a new shared habit', () => {
		expect(addSharedHabit({
			sharedHabits: [],
			payload: { sharedHabit }
		})).toEqual([sharedHabit]);
	});

	test('updates the snapshot and preserves local values when already present', () => {
		const existing: SharedHabit = {
			...sharedHabit,
			title: 'My local title',
			addedAt: 50
		};
		const updated: SharedHabit = {
			...sharedHabit,
			shareKey: 'key-2',
			revision: 2,
			snapshot: {
				...sharedHabit.snapshot,
				title: 'Updated',
				completedDays: ['2026-01-02', '2026-01-01']
			}
		};

		expect(addSharedHabit({
			sharedHabits: [existing],
			payload: { sharedHabit: updated }
		})).toEqual([{
			...existing,
			shareKey: 'key-2',
			revision: 2,
			snapshot: updated.snapshot
		}]);
	});
});

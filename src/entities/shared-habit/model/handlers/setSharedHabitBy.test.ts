import type { SharedHabit } from '../types';
import { describe, expect, test } from 'vitest';
import setSharedHabitBy from './setSharedHabitBy';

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

describe('setSharedHabitBy', () => {
	test('sets a trimmed local label', () => {
		expect(setSharedHabitBy({
			sharedHabits: [sharedHabit],
			payload: { shareId: 'share-1', by: '  Alice  ' }
		})).toEqual([{
			...sharedHabit,
			by: 'Alice'
		}]);
	});

	test('removes an empty local label', () => {
		const labeledHabit: SharedHabit = {
			...sharedHabit,
			by: 'Alice'
		};

		expect(setSharedHabitBy({
			sharedHabits: [labeledHabit],
			payload: { shareId: 'share-1', by: '   ' }
		})).toEqual([sharedHabit]);
	});

	test('keeps other shared habits untouched', () => {
		const otherHabit: SharedHabit = {
			...sharedHabit,
			shareId: 'share-2',
			by: 'Bob'
		};
		const result = setSharedHabitBy({
			sharedHabits: [sharedHabit, otherHabit],
			payload: { shareId: 'share-1', by: 'Alice' }
		});

		expect(result).toEqual([{ ...sharedHabit, by: 'Alice' }, otherHabit]);
		expect(result[1]).toBe(otherHabit);
	});

	test('keeps shared habits unchanged when the label is empty', () => {
		const sharedHabits = [sharedHabit];

		expect(setSharedHabitBy({
			sharedHabits,
			payload: { shareId: 'share-1', by: undefined }
		})).toEqual(sharedHabits);
	});
});

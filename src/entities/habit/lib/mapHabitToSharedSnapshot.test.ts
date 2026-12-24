import type { Habit } from '../model/types';
import { describe, expect, test } from 'vitest';
import { mapHabitToSharedSnapshot } from './mapHabitToSharedSnapshot';

function createHabit(overrides: Partial<Habit> = {}): Habit {
	return {
		id: 'habit-1',
		title: 'Read',
		colorIndex: 1,
		iconTitle: 'book',
		frequency: 1,
		currentProgress: 0,
		lastActivityDate: '2026-01-03',
		completedDays: [
			{ date: '2026-01-03' },
			{ date: '2026-01-02', isCompYdayBtnUsed: true }
		],
		createdAt: 1,
		...overrides
	};
}

function createDate(dayOffset: number): string {
	return new Date(Date.UTC(2000, 0, 1 + dayOffset)).toISOString().slice(0, 10);
}

describe('mapHabitToSharedSnapshot', () => {
	test('keeps only shared fields and preserves completed dates', () => {
		const habit = createHabit({ title: '  Read  ' });

		expect(mapHabitToSharedSnapshot(habit)).toEqual({
			schemaVersion: 1,
			title: '  Read  ',
			iconTitle: 'book',
			colorIndex: 1,
			completedDays: ['2026-01-03', '2026-01-02']
		});
	});

	test('takes only the first 150 completed days', () => {
		const completedDays = Array.from(
			{ length: 151 },
			(_, index) => ({ date: createDate(150 - index) })
		);

		const snapshot = mapHabitToSharedSnapshot(createHabit({ completedDays }));

		expect(snapshot.completedDays).toHaveLength(150);
		expect(snapshot.completedDays[0]).toBe(createDate(150));
		expect(snapshot.completedDays[149]).toBe(createDate(1));
	});
});

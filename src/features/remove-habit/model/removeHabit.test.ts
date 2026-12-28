import { beforeEach, describe, expect, test, vi } from 'vitest';
import type { Habit } from '@entities/habit';
import { removeHabit } from './removeHabit';

const mocks = vi.hoisted(() => ({
	confirmDialog: vi.fn(),
	habitsDispatch: vi.fn(),
	notesDispatch: vi.fn(),
	openDialog: vi.fn(),
	revokeSharedHabit: vi.fn(),
	getHabitsState: vi.fn()
}));

vi.mock('i18next', () => ({
	t: (key: string) => key
}));

vi.mock('@entities/habit', () => ({
	habitsStore: {
		getState: mocks.getHabitsState
	}
}));

vi.mock('@entities/note', () => ({
	notesStore: {
		getState: () => ({
			notesDispatch: mocks.notesDispatch
		})
	}
}));

vi.mock('@features/share-habit', () => ({
	revokeSharedHabit: mocks.revokeSharedHabit
}));

vi.mock('@shared/ui', () => ({
	confirmDialog: mocks.confirmDialog,
	dialogStore: {
		getState: () => ({
			open: mocks.openDialog
		})
	}
}));

function createHabit(overrides: Partial<Habit> = {}): Habit {
	return {
		id: 'habit-1',
		title: 'Read',
		colorIndex: 1,
		iconTitle: 'book',
		frequency: 1,
		currentProgress: 0,
		lastActivityDate: '2026-01-01',
		completedDays: [],
		createdAt: 1,
		...overrides
	};
}

describe('removeHabit', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		mocks.confirmDialog.mockResolvedValue(true);
		mocks.revokeSharedHabit.mockResolvedValue(undefined);
	});

	test('revokes an active share before deleting the habit', async () => {
		const habit = createHabit({
			share: {
				shareId: 'share-1',
				shareKey: 'share-key',
				ownerSecret: 'owner-secret'
			}
		});
		mocks.getHabitsState.mockReturnValue({
			habits: [habit],
			habitsDispatch: mocks.habitsDispatch
		});
		const onSuccess = vi.fn();

		await removeHabit(habit.id, onSuccess);

		expect(mocks.revokeSharedHabit).toHaveBeenCalledWith('share-1', 'owner-secret');
		expect(mocks.habitsDispatch).toHaveBeenCalledWith({
			type: 'deleteHabit',
			payload: { habitId: habit.id }
		});
		expect(mocks.notesDispatch).toHaveBeenCalledWith({
			type: 'deleteHabitNotes',
			payload: { habitId: habit.id }
		});
		expect(onSuccess).toHaveBeenCalledTimes(1);
	});

	test('keeps the habit when share revocation fails', async () => {
		const habit = createHabit({
			share: {
				shareId: 'share-1',
				shareKey: 'share-key',
				ownerSecret: 'owner-secret'
			}
		});
		mocks.getHabitsState.mockReturnValue({
			habits: [habit],
			habitsDispatch: mocks.habitsDispatch
		});
		mocks.revokeSharedHabit.mockRejectedValue(new Error('offline'));
		const errorLog = vi.spyOn(console, 'error').mockImplementation(() => {});
		const onSuccess = vi.fn();

		await removeHabit(habit.id, onSuccess);

		expect(mocks.habitsDispatch).not.toHaveBeenCalled();
		expect(mocks.notesDispatch).not.toHaveBeenCalled();
		expect(mocks.openDialog).toHaveBeenCalledWith({
			status: 'error',
			align: 'center',
			title: 'habits.shareProgress.revokeErrorTitle',
			subTitle: 'habits.shareProgress.revokeErrorDescription'
		});
		expect(onSuccess).not.toHaveBeenCalled();
		errorLog.mockRestore();
	});

	test('deletes an unshared habit without revoking', async () => {
		const habit = createHabit();
		mocks.getHabitsState.mockReturnValue({
			habits: [habit],
			habitsDispatch: mocks.habitsDispatch
		});

		await removeHabit(habit.id);

		expect(mocks.revokeSharedHabit).not.toHaveBeenCalled();
		expect(mocks.habitsDispatch).toHaveBeenCalledWith({
			type: 'deleteHabit',
			payload: { habitId: habit.id }
		});
	});
});

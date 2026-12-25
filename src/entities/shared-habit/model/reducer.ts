import type { SharedHabit, SharedHabitAction } from './types';
import addSharedHabit from './handlers/addSharedHabit';

/**
 * Main shared habit reducer.
 * Routes actions to specific handler functions.
 */
function sharedHabitsReducer(
	sharedHabits: SharedHabit[],
	{ type, payload }: SharedHabitAction
): SharedHabit[] {
	switch (type) {
		case 'addSharedHabit':
			return addSharedHabit({ sharedHabits, payload });

		default: {
			const _exhaustiveCheck: never = type;
			console.error('Unknown action type.');
			return _exhaustiveCheck;
		}
	}
}

export default sharedHabitsReducer;

import { describe, expect, test } from 'vitest';
import { countRemovedSharedHabits } from './countRemovedSharedHabits';

describe('countRemovedSharedHabits', () => {
	test('returns zero for empty, successful, and error results', () => {
		expect(countRemovedSharedHabits([])).toBe(0);
		expect(countRemovedSharedHabits([
			null,
			{ status: 'ok', shareId: 'share-1', shareKey: 'key', snapshot: {
				schemaVersion: 1,
				title: 'Read',
				iconTitle: 'book',
				colorIndex: 1,
				completedDays: []
			} },
			{ status: 'network-error' },
			{ status: 'decrypt-error' },
			{ status: 'invalid-snapshot' },
			{ status: 'invalid-code' }
		])).toBe(0);
	});

	test('counts only not-found results', () => {
		expect(countRemovedSharedHabits([
			{ status: 'not-found' },
			{ status: 'network-error' },
			{ status: 'not-found' },
			null
		])).toBe(2);
	});
});

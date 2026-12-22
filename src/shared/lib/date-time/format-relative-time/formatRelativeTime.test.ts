import { describe, expect, test } from 'vitest';
import { formatRelativeTime } from './formatRelativeTime';

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;
const NOW = new Date('2026-08-10T12:00:00.000Z').getTime();

describe('formatRelativeTime', () => {
	test('formats recent timestamps as now', () => {
		expect(formatRelativeTime(NOW - 30 * 1000, 'en', NOW)).toBe('now');
	});

	test('formats elapsed days', () => {
		expect(formatRelativeTime(NOW - 3 * DAY_MS, 'en', NOW)).toBe('3 days ago');
	});

	test('formats elapsed hours', () => {
		expect(formatRelativeTime(NOW - 5 * HOUR_MS, 'en', NOW)).toBe('5 hours ago');
	});

	test('formats elapsed months', () => {
		expect(formatRelativeTime(NOW - 60 * DAY_MS, 'en', NOW)).toBe('2 months ago');
	});
});

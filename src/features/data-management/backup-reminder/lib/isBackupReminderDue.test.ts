import { describe, expect, test } from 'vitest';
import { isBackupReminderDue } from './isBackupReminderDue';

const DAY_MS = 24 * 60 * 60 * 1000;
const NOW = 1_800_000_000_000;

describe('isBackupReminderDue', () => {
	test('is never due when disabled', () => {
		expect(isBackupReminderDue({
			enabled: false,
			interval: 'daily',
			lastReminderShownAt: NOW - 2 * DAY_MS,
			now: NOW
		})).toBe(false);
	});

	test('is not due without a previous reminder timestamp', () => {
		expect(isBackupReminderDue({
			enabled: true,
			interval: 'daily',
			now: NOW
		})).toBe(false);
	});

	test('checks daily interval', () => {
		expect(isBackupReminderDue({
			enabled: true,
			interval: 'daily',
			lastReminderShownAt: NOW - DAY_MS + 1,
			now: NOW
		})).toBe(false);

		expect(isBackupReminderDue({
			enabled: true,
			interval: 'daily',
			lastReminderShownAt: NOW - DAY_MS,
			now: NOW
		})).toBe(true);
	});

	test('checks weekly and monthly intervals', () => {
		expect(isBackupReminderDue({
			enabled: true,
			interval: 'weekly',
			lastReminderShownAt: NOW - 7 * DAY_MS,
			now: NOW
		})).toBe(true);

		expect(isBackupReminderDue({
			enabled: true,
			interval: 'monthly',
			lastReminderShownAt: NOW - 29 * DAY_MS,
			now: NOW
		})).toBe(false);

		expect(isBackupReminderDue({
			enabled: true,
			interval: 'monthly',
			lastReminderShownAt: NOW - 30 * DAY_MS,
			now: NOW
		})).toBe(true);
	});
});

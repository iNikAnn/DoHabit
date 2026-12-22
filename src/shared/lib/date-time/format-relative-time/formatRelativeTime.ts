const DEFAULT_UNIT: Intl.RelativeTimeFormatUnit = 'second';

const TIME_UNITS: { unit: Intl.RelativeTimeFormatUnit; seconds: number }[] = [
	{ unit: 'year', seconds: 365 * 24 * 60 * 60 },
	{ unit: 'month', seconds: 30 * 24 * 60 * 60 },
	{ unit: 'week', seconds: 7 * 24 * 60 * 60 },
	{ unit: 'day', seconds: 24 * 60 * 60 },
	{ unit: 'hour', seconds: 60 * 60 },
	{ unit: 'minute', seconds: 60 }
];

/**
 * Formats the time elapsed since a timestamp in the current locale.
 */
function formatRelativeTime(timestamp: number, locale: string, now = Date.now()): string {
	const diffSeconds = Math.round((timestamp - now) / 1000);
	const formatter = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
	const matchedUnit = TIME_UNITS.find(({ seconds }) => Math.abs(diffSeconds) >= seconds);

	if (!matchedUnit) {
		return formatter.format(0, DEFAULT_UNIT);
	}

	return formatter.format(
		Math.round(diffSeconds / matchedUnit.seconds),
		matchedUnit.unit
	);
}

export { formatRelativeTime };

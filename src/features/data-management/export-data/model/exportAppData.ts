import { useAchievementsStore } from '@entities/achievement';
import { useHabitsStore } from '@entities/habit';
import { useNotesStore } from '@entities/note';
import { useUserStore } from '@entities/user';
import { STORAGE_KEYS } from '@shared/const';
import { encryptJsonWithPassword } from '@shared/lib/crypto';
import { formatDate } from '@shared/lib/date-time';
import { waitForStoresHydration } from '@shared/lib/zustand';

/**
 * Downloads a JSON file containing app data,
 * optionally encrypted with a user-provided password.
 */
async function exportAppData(password?: string) {
	await waitForStoresHydration([
		useUserStore,
		useHabitsStore,
		useNotesStore,
		useAchievementsStore
	]);

	// Take a snapshot from store memory
	const user = useUserStore.getState().user;
	const habits = useHabitsStore.getState().habits;
	const notes = useNotesStore.getState().notes;
	const unlockedAt = useAchievementsStore.getState().unlockedAt;

	const dataToExport = {
		[STORAGE_KEYS.USER]: {
			state: { user },
			version: useUserStore.persist.getOptions().version ?? 0
		},
		[STORAGE_KEYS.HABITS]: {
			state: { habits },
			version: useHabitsStore.persist.getOptions().version ?? 0
		},
		[STORAGE_KEYS.NOTES]: {
			state: { notes },
			version: useNotesStore.persist.getOptions().version ?? 0
		},
		[STORAGE_KEYS.ACHIEVEMENTS]: {
			state: { unlockedAt },
			version: useAchievementsStore.persist.getOptions().version ?? 0
		}
	};

	// Keep the plain JSON format when no password was provided
	const jsonStr = password
		? await encryptJsonWithPassword(JSON.stringify(dataToExport), password)
		: JSON.stringify(dataToExport);

	const blob = new Blob([jsonStr], { type: 'application/json' });
	const url = URL.createObjectURL(blob);

	// Create a unique filename with a timestamp (e.g., DoHabit_backup_2008-10-31_14-10)
	const dateStr = formatDate(new Date(), { includeTime: true }).replace(/(\s)|(:)/g, (m) => m === ':' ? '-' : '_');
	const fileName = `DoHabit_backup_${dateStr}.json`;

	// Temporary link to trigger the browser's download manager
	const link = document.createElement('a');
	link.href = url;
	link.download = fileName;
	link.click();

	// Cleanup the memory-held URL object
	URL.revokeObjectURL(url);
}

export { exportAppData };

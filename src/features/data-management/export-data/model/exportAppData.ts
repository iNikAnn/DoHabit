import { useAchievementsStore } from '@entities/achievement';
import { useHabitsStore } from '@entities/habit';
import { useNotesStore } from '@entities/note';
import { settingsStore } from '@entities/settings';
import { useUserStore } from '@entities/user';
import { createBackupFile } from '@features/data-management/backup-format';
import { encryptJsonWithPassword } from '@shared/lib/crypto';
import { formatDate } from '@shared/lib/date-time';
import { waitForStoresHydration } from '@shared/lib/zustand';

/**
 * Downloads an encrypted JSON backup file,
 * protected by the user password or the built-in key.
 */
async function exportAppData(password?: string) {
	await waitForStoresHydration([
		useUserStore,
		useHabitsStore,
		useNotesStore,
		useAchievementsStore
	]);

	// Take a snapshot from store memory
	const backup = createBackupFile({
		user: useUserStore.getState().user,
		habits: useHabitsStore.getState().habits,
		notes: useNotesStore.getState().notes,
		unlockedAt: useAchievementsStore.getState().unlockedAt
	});

	const jsonStr = await encryptJsonWithPassword(JSON.stringify(backup), password);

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

	// Store export time for the last-backup label, only after download starts.
	settingsStore.getState().settingsDispatch({
		type: 'updateSettings',
		payload: { lastBackupAt: Date.now() }
	});
}

export { exportAppData };

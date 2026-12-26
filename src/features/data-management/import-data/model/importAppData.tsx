import { t } from 'i18next';
import { set } from 'idb-keyval';
import { useAchievementsStore } from '@entities/achievement';
import { useHabitsStore } from '@entities/habit';
import { useNotesStore } from '@entities/note';
import { useUserStore } from '@entities/user';
import { uploadJson } from '../lib/uploadJson';
import { parseBackupFile } from '@features/data-management/backup-format';
import { clearAppData } from '@features/data-management/clear-data';
import { STORAGE_KEYS } from '@shared/const';
import { decryptJsonWithPassword, isEncryptedBackup } from '@shared/lib/crypto';
import { dialogStore, PasswordForm } from '@shared/ui';

/**
 * Safely imports application backup data from an encrypted backup file.
 * Password-protected backups prompt for their password;
 * built-in encrypted backups are decrypted automatically.
 */
async function importAppData() {
	const parsedData = await uploadJson();

	if (!parsedData) {
		window.alert(t('menu.dataManagement.backup.import.notifications.error'));
		return;
	}

	if (!isEncryptedBackup(parsedData)) {
		window.alert(t('menu.dataManagement.backup.import.notifications.unsupportedFormat'));
		return;
	}

	let decryptedJson: string;

	try {
		decryptedJson = await decryptJsonWithPassword(parsedData);
	} catch {
		const enteredPassword = await new Promise<string | null>((resolve) => {
			dialogStore.getState().open({
				title: t('menu.dataManagement.backup.import.dialogs.passwordPrompt.title'),
				subTitle: t('menu.dataManagement.backup.import.dialogs.passwordPrompt.desc'),
				children: (
					<PasswordForm
						onSubmit={(pwd) => resolve(pwd || null)}
						onClose={() => resolve(null)}
					/>
				),
				hideCloseAction: true
			});
		});

		if (!enteredPassword) return;

		try {
			decryptedJson = await decryptJsonWithPassword(parsedData, enteredPassword);
		} catch {
			window.alert(t('menu.dataManagement.backup.import.notifications.wrongPassword'));
			return;
		}
	}

	let backupJson: unknown;

	try {
		backupJson = JSON.parse(decryptedJson);
	} catch {
		window.alert(t('menu.dataManagement.backup.import.notifications.corrupted'));
		return;
	}

	const parseResult = parseBackupFile(backupJson);

	if (parseResult.status === 'unsupported-version') {
		window.alert(t('menu.dataManagement.backup.import.notifications.newerVersion'));
		return;
	}

	if (parseResult.status !== 'valid') {
		window.alert(t('menu.dataManagement.backup.import.notifications.corrupted'));
		return;
	}

	const { data } = parseResult.backup;

	const storageEntries = {
		[STORAGE_KEYS.USER]: {
			state: { user: data.user },
			version: useUserStore.persist.getOptions().version ?? 0
		},
		[STORAGE_KEYS.HABITS]: {
			state: { habits: data.habits },
			version: useHabitsStore.persist.getOptions().version ?? 0
		},
		[STORAGE_KEYS.NOTES]: {
			state: { notes: data.notes },
			version: useNotesStore.persist.getOptions().version ?? 0
		},
		[STORAGE_KEYS.ACHIEVEMENTS]: {
			state: { unlockedAt: data.unlockedAt },
			version: useAchievementsStore.persist.getOptions().version ?? 0
		}
	};

	// Clear only after the backup is decrypted and validated
	try {
		await clearAppData({ skipConfirmation: true, skipRedirect: true });
		await Promise.all(
			Object.entries(storageEntries).map(([key, value]) => set(key, value))
		);
	} catch (error) {
		console.error('Failed to import backup data:', error);
		window.alert(t('menu.dataManagement.backup.import.notifications.error'));
		return;
	}

	// Notify user and force a reload to apply changes across the app
	window.alert(t('menu.dataManagement.backup.import.notifications.success'));
	window.location.href = import.meta.env.BASE_URL;
}

export { importAppData };

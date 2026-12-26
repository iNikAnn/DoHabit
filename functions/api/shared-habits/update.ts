import { requireOwnerTokenHash } from './_lib/auth';
import { handleSharedHabitRoute, jsonResponse } from './_lib/http';
import { readSnapshotRequest } from './_lib/validation';
import type { SharedHabitRow } from './types';

/**
 * Updates an existing shared habit record.
 */
export const onRequestPut = handleSharedHabitRoute('update', async ({ request, env }) => {
	const ownerTokenHash = await requireOwnerTokenHash(request);
	const { shareId, encryptedSnapshot } = await readSnapshotRequest(request);

	const row = await env.DB.prepare(`--sql
		UPDATE shared_habits
		   SET encrypted_snapshot = ?,
		       revision = revision + 1,
		       updated_at = unixepoch()
		 WHERE id = ?
		   AND owner_token_hash = ?
		RETURNING revision
	`)
		.bind(encryptedSnapshot, shareId, ownerTokenHash)
		.first<Pick<SharedHabitRow, 'revision'>>();

	// No row: wrong id or wrong secret
	if (!row) {
		return jsonResponse({ error: 'Not Found' }, 404);
	}

	return jsonResponse({ shareId, revision: row.revision }, 200);
});

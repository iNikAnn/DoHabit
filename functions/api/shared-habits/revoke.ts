import { requireOwnerTokenHash } from './_lib/auth';
import { handleSharedHabitRoute, jsonResponse } from './_lib/http';
import { readShareIdRequest } from './_lib/validation';
import type { SharedHabitRow } from './types';

/**
 * Revokes an existing shared habit record.
 */
export const onRequestDelete = handleSharedHabitRoute('revoke', async ({ request, env }) => {
	const ownerTokenHash = await requireOwnerTokenHash(request);
	const { shareId } = await readShareIdRequest(request);

	const row = await env.DB.prepare(`--sql
		DELETE FROM shared_habits
		 WHERE id = ?
		   AND owner_token_hash = ?
		RETURNING id
	`)
		.bind(shareId, ownerTokenHash)
		.first<Pick<SharedHabitRow, 'id'>>();

	// No row: wrong id or wrong secret
	if (!row) {
		return jsonResponse({ error: 'Not Found' }, 404);
	}

	return jsonResponse({ shareId }, 200);
});

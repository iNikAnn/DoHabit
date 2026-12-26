import { handleSharedHabitRoute, HttpError, jsonResponse } from './_lib/http';
import type { GetSharedHabitResponse, SharedHabitRow } from './types';

type SharedHabitSnapshotRow = Pick<SharedHabitRow, 'id' | 'encrypted_snapshot' | 'revision'>;

/**
 * Returns an encrypted shared habit snapshot by share id.
 */
export const onRequestGet = handleSharedHabitRoute('get', async ({ request, env }) => {
	const shareId = new URL(request.url).searchParams.get('shareId');

	if (!shareId) {
		throw new HttpError(400, 'Invalid payload');
	}

	const row = await env.DB.prepare(`--sql
		SELECT id,
		       encrypted_snapshot,
		       revision
		  FROM shared_habits
		 WHERE id = ?
	`)
		.bind(shareId)
		.first<SharedHabitSnapshotRow>();

	if (!row) {
		return jsonResponse({ error: 'Not Found' }, 404);
	}

	const response: GetSharedHabitResponse = {
		shareId: row.id,
		encryptedSnapshot: row.encrypted_snapshot,
		revision: row.revision
	};

	return jsonResponse(response, 200);
});

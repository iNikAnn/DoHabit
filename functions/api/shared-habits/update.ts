import { getBearerToken, sha256Hex } from './_lib/auth';
import type { UpdateSharedHabitRequest } from './types';

interface Env {
	DB: D1Database;
}

const NO_STORE_HEADERS = { 'Cache-Control': 'no-store' };

function jsonResponse(body: unknown, status: number): Response {
	return Response.json(body, { status, headers: NO_STORE_HEADERS });
}

/**
 * Updates an existing shared habit record.
 */
export const onRequestPut: PagesFunction<Env> = async ({ request, env }) => {
	const ownerSecret = getBearerToken(request);

	if (!ownerSecret) {
		return jsonResponse({ error: 'Unauthorized' }, 401);
	}

	try {
		let body: Partial<UpdateSharedHabitRequest>;

		try {
			body = await request.json();
		} catch {
			return jsonResponse({ error: 'Invalid payload' }, 400);
		}

		const { shareId, encryptedSnapshot } = body;

		if (
			typeof shareId !== 'string'
			|| !shareId
			|| typeof encryptedSnapshot !== 'string'
			|| !encryptedSnapshot
		) {
			return jsonResponse({ error: 'Invalid payload' }, 400);
		}

		const ownerTokenHash = await sha256Hex(ownerSecret);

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
			.first<{ revision: number }>();

		// No row: wrong id or wrong secret
		if (!row) {
			return jsonResponse({ error: 'Not Found' }, 404);
		}

		return jsonResponse({ shareId, revision: row.revision }, 200);
	} catch (error) {
		console.error(
			'Failed to update shared habit:',
			error instanceof Error ? error.message : 'Unknown error'
		);
		return jsonResponse({ error: 'Internal Server Error' }, 500);
	}
};

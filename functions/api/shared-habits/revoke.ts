import { getBearerToken, sha256Hex } from './_lib/auth';
import type { RevokeSharedHabitRequest } from './types';

interface Env {
	DB: D1Database;
}

const NO_STORE_HEADERS = { 'Cache-Control': 'no-store' };

function jsonResponse(body: unknown, status: number): Response {
	return Response.json(body, { status, headers: NO_STORE_HEADERS });
}

/**
 * Revokes an existing shared habit record.
 */
export const onRequestDelete: PagesFunction<Env> = async ({ request, env }) => {
	const ownerSecret = getBearerToken(request);

	if (!ownerSecret) {
		return jsonResponse({ error: 'Unauthorized' }, 401);
	}

	try {
		let body: Partial<RevokeSharedHabitRequest>;

		try {
			body = await request.json();
		} catch {
			return jsonResponse({ error: 'Invalid payload' }, 400);
		}

		const { shareId } = body;

		if (typeof shareId !== 'string' || !shareId) {
			return jsonResponse({ error: 'Invalid payload' }, 400);
		}

		const ownerTokenHash = await sha256Hex(ownerSecret);

		const row = await env.DB.prepare(`--sql
			DELETE FROM shared_habits
			 WHERE id = ?
			   AND owner_token_hash = ?
			RETURNING id
		`)
			.bind(shareId, ownerTokenHash)
			.first<{ id: string }>();

		// No row: wrong id or wrong secret
		if (!row) {
			return jsonResponse({ error: 'Not Found' }, 404);
		}

		return jsonResponse({ shareId }, 200);
	} catch (error) {
		console.error(
			'Failed to revoke shared habit:',
			error instanceof Error ? error.message : 'Unknown error'
		);
		return jsonResponse({ error: 'Internal Server Error' }, 500);
	}
};

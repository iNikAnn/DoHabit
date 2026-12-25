/* eslint-disable i18next/no-literal-string */

import type { GetSharedHabitResponse } from './types';

interface Env {
	DB: D1Database;
}

const NO_STORE_HEADERS = { 'Cache-Control': 'no-store' };

function jsonResponse(body: unknown, status: number): Response {
	return Response.json(body, { status, headers: NO_STORE_HEADERS });
}

/**
 * Returns an encrypted shared habit snapshot by share id.
 */
export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
	const shareId = new URL(request.url).searchParams.get('shareId');

	if (!shareId) {
		return jsonResponse({ error: 'Invalid payload' }, 400);
	}

	try {
		const row = await env.DB.prepare(`--sql
			SELECT id,
			       encrypted_snapshot,
			       revision
			  FROM shared_habits
			 WHERE id = ?
		`)
			.bind(shareId)
			.first<{ id: string; encrypted_snapshot: string; revision: number }>();

		if (!row) {
			return jsonResponse({ error: 'Not Found' }, 404);
		}

		const response: GetSharedHabitResponse = {
			shareId: row.id,
			encryptedSnapshot: row.encrypted_snapshot,
			revision: row.revision
		};

		return jsonResponse(response, 200);
	} catch (error) {
		console.error(
			'Failed to get shared habit:',
			error instanceof Error ? error.message : 'Unknown error'
		);
		return jsonResponse({ error: 'Internal Server Error' }, 500);
	}
};

import { getBearerToken, sha256Hex } from './_lib/auth';
import type { CreateSharedHabitRequest } from './types';

interface Env {
	DB: D1Database;
}

const NO_STORE_HEADERS = { 'Cache-Control': 'no-store' };

function jsonResponse(body: unknown, status: number): Response {
	return Response.json(body, { status, headers: NO_STORE_HEADERS });
}

/**
 * Creates a shared habit record.
 */
export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
	const ownerSecret = getBearerToken(request);

	if (!ownerSecret) {
		return jsonResponse({ error: 'Unauthorized' }, 401);
	}

	try {
		let body: Partial<CreateSharedHabitRequest>;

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

		await env.DB.prepare(`--sql
			INSERT INTO shared_habits (
				   id,
				   owner_token_hash,
				   encrypted_snapshot,
				   revision
			)
			VALUES (?, ?, ?, 1)
			    ON CONFLICT(id) DO NOTHING
		`)
			.bind(
				shareId,
				ownerTokenHash,
				encryptedSnapshot
			)
			.run();

		return jsonResponse({ shareId, revision: 1 }, 201);
	} catch (error) {
		console.error(
			'Failed to create shared habit:',
			error instanceof Error ? error.message : 'Unknown error'
		);
		return jsonResponse({ error: 'Internal Server Error' }, 500);
	}
};

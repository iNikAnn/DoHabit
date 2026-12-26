import { requireOwnerTokenHash } from './_lib/auth';
import { handleSharedHabitRoute, jsonResponse } from './_lib/http';
import { readSnapshotRequest } from './_lib/validation';

/**
 * Creates a shared habit record.
 */
export const onRequestPost = handleSharedHabitRoute('create', async ({ request, env }) => {
	const ownerTokenHash = await requireOwnerTokenHash(request);
	const { shareId, encryptedSnapshot } = await readSnapshotRequest(request);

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
});

/**
 * Revokes a shared habit snapshot on the backend.
 */
async function revokeSharedHabit(
	shareId: string,
	ownerSecret: string
): Promise<void> {
	const res = await fetch('/api/shared-habits/revoke', {
		method: 'DELETE',
		headers: {
			'Authorization': `Bearer ${ownerSecret}`,
			'Content-Type': 'application/json'
		},
		body: JSON.stringify({ shareId })
	});

	if (!res.ok) {
		throw new Error('Failed to revoke shared habit');
	}
}

export { revokeSharedHabit };

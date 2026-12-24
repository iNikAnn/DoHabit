interface UpdateSharedHabitPayload {
	shareId: string;
	encryptedSnapshot: string;
}

interface UpdateSharedHabitResponse {
	shareId: string;
	revision: number;
}

/**
 * Updates an existing shared habit snapshot on the backend.
 */
async function updateSharedHabit(
	payload: UpdateSharedHabitPayload,
	ownerSecret: string
): Promise<UpdateSharedHabitResponse> {
	const res = await fetch('/api/shared-habits/update', {
		method: 'PUT',
		headers: {
			'Authorization': `Bearer ${ownerSecret}`,
			'Content-Type': 'application/json'
		},
		body: JSON.stringify(payload)
	});

	if (!res.ok) {
		throw new Error('Failed to update shared habit');
	}

	return await res.json() as UpdateSharedHabitResponse;
}

export { updateSharedHabit };

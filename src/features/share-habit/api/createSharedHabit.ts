interface CreateSharedHabitPayload {
	shareId: string;
	encryptedSnapshot: string;
}

interface CreateSharedHabitResponse {
	shareId: string;
	revision: number;
}

/**
 * Creates a shared habit snapshot on the backend.
 */
async function createSharedHabit(
	payload: CreateSharedHabitPayload,
	ownerSecret: string
): Promise<CreateSharedHabitResponse> {
	const res = await fetch('/api/shared-habits/create', {
		method: 'POST',
		headers: {
			'Authorization': `Bearer ${ownerSecret}`,
			'Content-Type': 'application/json'
		},
		body: JSON.stringify(payload)
	});

	if (!res.ok) {
		throw new Error('Failed to create shared habit');
	}

	return await res.json() as CreateSharedHabitResponse;
}

export { createSharedHabit };

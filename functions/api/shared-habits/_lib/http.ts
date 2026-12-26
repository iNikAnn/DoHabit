const NO_STORE_HEADERS = { 'Cache-Control': 'no-store' };

export function jsonResponse(body: unknown, status: number): Response {
	return Response.json(body, { status, headers: NO_STORE_HEADERS });
}

/**
 * Expected client error mapped to an HTTP status without server error logging.
 */
export class HttpError extends Error {
	readonly status: number;

	constructor(status: number, message: string) {
		super(message);
		this.name = 'HttpError';
		this.status = status;
	}
}

export type RouteContext = Parameters<PagesFunction<Env>>[0];

/**
 * Wraps a shared habit route with JSON error handling and no-store responses.
 */
export function handleSharedHabitRoute(
	label: string,
	handler: (context: RouteContext) => Promise<Response>
): PagesFunction<Env> {
	return async (context) => {
		try {
			return await handler(context);
		} catch (error) {
			if (error instanceof HttpError) {
				return jsonResponse({ error: error.message }, error.status);
			}

			console.error(
				`Failed to ${label} shared habit:`,
				error instanceof Error ? error.message : 'Unknown error'
			);

			return jsonResponse({ error: 'Internal Server Error' }, 500);
		}
	};
}

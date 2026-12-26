import { afterEach, describe, expect, test, vi } from 'vitest';
import { handleSharedHabitRoute, HttpError, jsonResponse } from './http';
import type { RouteContext } from './http';

function callRoute(
	route: PagesFunction<Env>,
	request: Request,
	env = {} as Env
): Promise<Response> {
	const context = { request, env } as RouteContext;

	return Promise.resolve(route(context));
}

afterEach(() => {
	vi.restoreAllMocks();
});

describe('jsonResponse', () => {
	test('returns JSON body with no-store header', async () => {
		const response = jsonResponse({ shareId: 'abc' }, 201);

		expect(response.status).toBe(201);
		expect(response.headers.get('Cache-Control')).toBe('no-store');
		expect(await response.json()).toEqual({ shareId: 'abc' });
	});
});

describe('handleSharedHabitRoute', () => {
	test('passes successful response through', async () => {
		const route = handleSharedHabitRoute('get', async () => jsonResponse({ ok: true }, 200));

		const response = await callRoute(route, new Request('https://example.com'));

		expect(response.status).toBe(200);
		expect(await response.json()).toEqual({ ok: true });
	});

	test('maps HttpError to status without server error log', async () => {
		const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);
		const route = handleSharedHabitRoute('get', async () => {
			throw new HttpError(400, 'Invalid payload');
		});

		const response = await callRoute(route, new Request('https://example.com'));

		expect(response.status).toBe(400);
		expect(response.headers.get('Cache-Control')).toBe('no-store');
		expect(await response.json()).toEqual({ error: 'Invalid payload' });
		expect(consoleError).not.toHaveBeenCalled();
	});

	test('logs unexpected errors and returns 500', async () => {
		const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);
		const route = handleSharedHabitRoute('create', async () => {
			throw new Error('DB down');
		});

		const response = await callRoute(route, new Request('https://example.com'));

		expect(response.status).toBe(500);
		expect(response.headers.get('Cache-Control')).toBe('no-store');
		expect(await response.json()).toEqual({ error: 'Internal Server Error' });
		expect(consoleError).toHaveBeenCalledWith('Failed to create shared habit:', 'DB down');
	});
});

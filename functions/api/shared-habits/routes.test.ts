import { afterEach, describe, expect, test, vi } from 'vitest';
import { onRequestPost } from './create';
import { onRequestGet } from './get';
import { onRequestPut } from './update';
import { onRequestDelete } from './revoke';
import type { RouteContext } from './_lib/http';

const OWNER_HASH = '930bbdc51b6aed5c2a5678fd6e28dee7a05e8a4b643cfc0b4427c3efb86c0d94';

type DbMethod = (bindings: unknown[]) => Promise<unknown>;

interface DbStub {
	first?: DbMethod;
	run?: DbMethod;
}

function createContext(request: Request, db: DbStub = {}): RouteContext {
	const env = {
		DB: {
			prepare: () => ({
				bind: (...bindings: unknown[]) => ({
					first: () => db.first?.(bindings) ?? Promise.resolve(null),
					run: () => db.run?.(bindings) ?? Promise.resolve({ success: true })
				})
			})
		}
	} as unknown as Env;

	return { request, env } as RouteContext;
}

function jsonRequest(body: unknown, authorized = true): Request {
	return new Request('https://example.com/api/shared-habits', {
		method: 'POST',
		headers: authorized
			? { Authorization: 'Bearer secret-token', 'Content-Type': 'application/json' }
			: { 'Content-Type': 'application/json' },
		body: JSON.stringify(body)
	});
}

afterEach(() => {
	vi.restoreAllMocks();
});

describe('shared habits API', () => {
	test('create inserts snapshot and returns 201', async () => {
		const run = vi.fn<DbMethod>().mockResolvedValue({ success: true });
		const body = { shareId: 'share-1', encryptedSnapshot: 'cipher' };

		const response = await onRequestPost(createContext(jsonRequest(body), { run }));

		expect(response.status).toBe(201);
		expect(response.headers.get('Cache-Control')).toBe('no-store');
		expect(await response.json()).toEqual({ shareId: 'share-1', revision: 1 });
		expect(run).toHaveBeenCalledWith(['share-1', OWNER_HASH, 'cipher']);
	});

	test('get returns snapshot by shareId', async () => {
		const first = vi.fn<DbMethod>().mockResolvedValue({
			id: 'share-1',
			encrypted_snapshot: 'cipher',
			revision: 3
		});

		const response = await onRequestGet(
			createContext(new Request('https://example.com/api/shared-habits/get?shareId=share-1'), { first })
		);

		expect(response.status).toBe(200);
		expect(response.headers.get('Cache-Control')).toBe('no-store');
		expect(await response.json()).toEqual({
			shareId: 'share-1',
			encryptedSnapshot: 'cipher',
			revision: 3
		});
		expect(first).toHaveBeenCalledWith(['share-1']);
	});

	test('get rejects missing shareId with 400', async () => {
		const response = await onRequestGet(
			createContext(new Request('https://example.com/api/shared-habits/get'))
		);

		expect(response.status).toBe(400);
		expect(await response.json()).toEqual({ error: 'Invalid payload' });
	});

	test('get returns 404 for unknown shareId', async () => {
		const response = await onRequestGet(
			createContext(new Request('https://example.com/api/shared-habits/get?shareId=missing'))
		);

		expect(response.status).toBe(404);
		expect(await response.json()).toEqual({ error: 'Not Found' });
	});

	test('update increments revision for owner', async () => {
		const first = vi.fn<DbMethod>().mockResolvedValue({ revision: 2 });
		const body = { shareId: 'share-1', encryptedSnapshot: 'cipher-v2' };

		const response = await onRequestPut(createContext(jsonRequest(body), { first }));

		expect(response.status).toBe(200);
		expect(await response.json()).toEqual({ shareId: 'share-1', revision: 2 });
		expect(first).toHaveBeenCalledWith(['cipher-v2', 'share-1', OWNER_HASH]);
	});

	test('revoke deletes owner record', async () => {
		const first = vi.fn<DbMethod>().mockResolvedValue({ id: 'share-1' });

		const response = await onRequestDelete(
			createContext(jsonRequest({ shareId: 'share-1' }, true), { first })
		);

		expect(response.status).toBe(200);
		expect(await response.json()).toEqual({ shareId: 'share-1' });
		expect(first).toHaveBeenCalledWith(['share-1', OWNER_HASH]);
	});

	test.each([
		['create', onRequestPost, { shareId: 'share-1', encryptedSnapshot: 'cipher' }],
		['update', onRequestPut, { shareId: 'share-1', encryptedSnapshot: 'cipher' }],
		['revoke', onRequestDelete, { shareId: 'share-1' }]
	])('%s rejects unauthorized request with 401', async (_label, route, body) => {
		const response = await route(createContext(jsonRequest(body, false)));

		expect(response.status).toBe(401);
		expect(response.headers.get('Cache-Control')).toBe('no-store');
		expect(await response.json()).toEqual({ error: 'Unauthorized' });
	});

	test.each([
		['create', onRequestPost],
		['update', onRequestPut]
	])('%s rejects oversized encryptedSnapshot with 413', async (_label, route) => {
		const first = vi.fn<DbMethod>().mockResolvedValue({ revision: 2 });
		const run = vi.fn<DbMethod>().mockResolvedValue({ success: true });
		const body = {
			shareId: 'share-1',
			encryptedSnapshot: 'a'.repeat(128 * 1024 + 1)
		};

		const response = await route(createContext(jsonRequest(body), { first, run }));

		expect(response.status).toBe(413);
		expect(response.headers.get('Cache-Control')).toBe('no-store');
		expect(await response.json()).toEqual({ error: 'Payload Too Large' });
		expect(first).not.toHaveBeenCalled();
		expect(run).not.toHaveBeenCalled();
	});

	test.each([
		['create', onRequestPost, { shareId: '', encryptedSnapshot: 'cipher' }],
		['update', onRequestPut, { shareId: 'share-1' }],
		['revoke', onRequestDelete, null]
	])('%s rejects invalid payload with 400', async (_label, route, body) => {
		const response = await route(createContext(jsonRequest(body)));

		expect(response.status).toBe(400);
		expect(await response.json()).toEqual({ error: 'Invalid payload' });
	});

	test.each([
		['update', onRequestPut, { shareId: 'share-1', encryptedSnapshot: 'cipher' }],
		['revoke', onRequestDelete, { shareId: 'share-1' }]
	])('%s returns 404 when no row matches', async (_label, route, body) => {
		const response = await route(createContext(jsonRequest(body)));

		expect(response.status).toBe(404);
		expect(await response.json()).toEqual({ error: 'Not Found' });
	});

	test('returns 500 on unexpected DB error and logs it', async () => {
		const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);
		const first = vi.fn<DbMethod>().mockRejectedValue(new Error('DB down'));

		const response = await onRequestGet(
			createContext(new Request('https://example.com/api/shared-habits/get?shareId=share-1'), { first })
		);

		expect(response.status).toBe(500);
		expect(response.headers.get('Cache-Control')).toBe('no-store');
		expect(await response.json()).toEqual({ error: 'Internal Server Error' });
		expect(consoleError).toHaveBeenCalledWith('Failed to get shared habit:', 'DB down');
	});
});

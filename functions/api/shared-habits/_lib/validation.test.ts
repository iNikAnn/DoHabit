import { describe, expect, test } from 'vitest';
import { HttpError } from './http';
import { readShareIdRequest, readSnapshotRequest } from './validation';

const MAX_REQUEST_BODY_BYTES = 160 * 1024;

function jsonRequest(body: unknown, headers: Record<string, string> = {}): Request {
	return new Request('https://example.com', {
		method: 'POST',
		headers: { 'Content-Type': 'application/json', ...headers },
		body: typeof body === 'string' ? body : JSON.stringify(body)
	});
}

function createBodyOfSize(size: number): string {
	const base = JSON.stringify({ shareId: 'share-1', encryptedSnapshot: 'cipher', padding: '' });
	const padding = 'a'.repeat(size - base.length);

	return JSON.stringify({ shareId: 'share-1', encryptedSnapshot: 'cipher', padding });
}

describe('readSnapshotRequest', () => {
	test('returns validated snapshot payload', async () => {
		const body = { shareId: 'share-1', encryptedSnapshot: 'cipher', extra: 'ignored' };

		await expect(readSnapshotRequest(jsonRequest(body))).resolves.toEqual({
			shareId: 'share-1',
			encryptedSnapshot: 'cipher'
		});
	});

	test.each([
		['null', 'null'],
		['array', '[]'],
		['number', '123'],
		['string', '""'],
		['missing encryptedSnapshot', { encryptedSnapshot: 'cipher' }],
		['missing shareId', { shareId: 'share-1' }],
		['empty shareId', { shareId: '', encryptedSnapshot: 'cipher' }],
		['blank shareId', { shareId: '   ', encryptedSnapshot: 'cipher' }],
		['non-string encryptedSnapshot', { shareId: 'share-1', encryptedSnapshot: 42 }]
	])('throws 400 for %s payload', async (_label, body) => {
		await expect(readSnapshotRequest(jsonRequest(body))).rejects.toMatchObject({
			status: 400,
			message: 'Invalid payload'
		});
	});

	test('throws HttpError for malformed JSON', async () => {
		await expect(readSnapshotRequest(jsonRequest('{invalid'))).rejects.toBeInstanceOf(HttpError);
	});

	test('accepts encryptedSnapshot at 128 KiB UTF-8', async () => {
		const body = { shareId: 'share-1', encryptedSnapshot: 'a'.repeat(128 * 1024) };

		await expect(readSnapshotRequest(jsonRequest(body))).resolves.toEqual(body);
	});

	test('accepts multibyte encryptedSnapshot within 128 KiB UTF-8 bytes', async () => {
		const encryptedSnapshot = 'д'.repeat(64 * 1024);
		const body = { shareId: 'share-1', encryptedSnapshot };

		await expect(readSnapshotRequest(jsonRequest(body))).resolves.toEqual(body);
	});

	test.each([
		['one byte over 128 KiB', 'a'.repeat(128 * 1024 + 1)],
		['multibyte string over 128 KiB UTF-8 bytes', 'д'.repeat(64 * 1024 + 1)]
	])('rejects encryptedSnapshot with %s', async (_label, encryptedSnapshot) => {
		await expect(readSnapshotRequest(jsonRequest({ shareId: 'share-1', encryptedSnapshot }))).rejects.toMatchObject({
			status: 413,
			message: 'Payload Too Large'
		});
	});

	test('accepts request body at 160 KiB', async () => {
		await expect(readShareIdRequest(jsonRequest(createBodyOfSize(MAX_REQUEST_BODY_BYTES)))).resolves.toEqual({
			shareId: 'share-1'
		});
	});

	test('rejects request body one byte over 160 KiB', async () => {
		await expect(
			readShareIdRequest(jsonRequest(createBodyOfSize(MAX_REQUEST_BODY_BYTES + 1)))
		).rejects.toMatchObject({
			status: 413,
			message: 'Payload Too Large'
		});
	});

	test('rejects Content-Length over 160 KiB', async () => {
		const request = jsonRequest({ shareId: 'share-1' }, {
			'Content-Length': String(MAX_REQUEST_BODY_BYTES + 1)
		});

		await expect(readShareIdRequest(request)).rejects.toMatchObject({
			status: 413,
			message: 'Payload Too Large'
		});
	});

	test('does not trust a small Content-Length header', async () => {
		const request = jsonRequest(createBodyOfSize(MAX_REQUEST_BODY_BYTES + 1), {
			'Content-Length': '1'
		});

		await expect(readShareIdRequest(request)).rejects.toMatchObject({
			status: 413,
			message: 'Payload Too Large'
		});
	});
});

describe('readShareIdRequest', () => {
	test('returns validated shareId', async () => {
		await expect(readShareIdRequest(jsonRequest({ shareId: 'share-1' }))).resolves.toEqual({
			shareId: 'share-1'
		});
	});

	test.each([
		['null', 'null'],
		['empty object', {}],
		['empty shareId', { shareId: '' }],
		['blank shareId', { shareId: '  ' }],
		['non-string shareId', { shareId: 1 }]
	])('throws 400 for %s payload', async (_label, body) => {
		await expect(readShareIdRequest(jsonRequest(body))).rejects.toMatchObject({
			status: 400,
			message: 'Invalid payload'
		});
	});

	test('throws HttpError for malformed JSON', async () => {
		await expect(readShareIdRequest(jsonRequest('{invalid'))).rejects.toBeInstanceOf(HttpError);
	});
});

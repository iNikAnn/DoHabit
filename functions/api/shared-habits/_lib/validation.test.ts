import { describe, expect, test } from 'vitest';
import { HttpError } from './http';
import { readShareIdRequest, readSnapshotRequest } from './validation';

function jsonRequest(body: unknown): Request {
	return new Request('https://example.com', {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: typeof body === 'string' ? body : JSON.stringify(body)
	});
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

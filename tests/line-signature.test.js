import { createHmac } from 'crypto';
import validateSignature from '../utils/validate-signature.js';

const secret = 'test-only-secret';
const body = Buffer.from('{"events":[{"text":"你好"}]}');
const signature = createHmac('sha256', secret).update(body).digest('base64');

test('accepts the valid signature over the original body bytes', () => {
  expect(validateSignature(body, secret, signature)).toBe(true);
});

test('rejects missing input or invalid signatures without throwing', () => {
  expect(validateSignature(undefined, secret, signature)).toBe(false);
  expect(validateSignature(body, '', signature)).toBe(false);
  expect(validateSignature(body, secret, undefined)).toBe(false);
  expect(validateSignature(body, secret, 'invalid')).toBe(false);
  expect(validateSignature(Buffer.from('{}'), secret, signature)).toBe(false);
});

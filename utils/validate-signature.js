import {
  createHmac,
  timingSafeEqual,
} from 'crypto';

const s2b = (str, encoding) => Buffer.from(str, encoding);

const safeCompare = (a, b) => {
  if (a.length !== b.length) {
    return false;
  }
  return timingSafeEqual(a, b);
};

const validateSignature = (
  body,
  secret,
  signature,
) => {
  if ((!Buffer.isBuffer(body) && typeof body !== 'string')
    || typeof secret !== 'string' || !secret.trim()
    || typeof signature !== 'string' || !/^[A-Za-z0-9+/]{43}=$/.test(signature)) {
    return false;
  }
  return safeCompare(
    createHmac('SHA256', secret).update(body).digest(),
    s2b(signature, 'base64'),
  );
};

export default validateSignature;

import { Aes256Gcm, CipherSuite, HkdfSha256 } from '@hpke/core';
import { XWing } from '@hpke/hybridkem-x-wing';

declare const Buffer: {
  from(
    value: string | ArrayBuffer | ArrayLike<number> | Uint8Array,
    encoding?: string,
  ): Uint8Array & { toString(encoding?: string): string };
};

const TOKEN_VERSION = 'ct-hybrid-v1';
const INFO = Buffer.from(TOKEN_VERSION, 'utf8');
const suite = new CipherSuite({
  kem: new XWing(),
  kdf: new HkdfSha256(),
  aead: new Aes256Gcm(),
});

/**
 * A serialized X-Wing recipient key pair. Keep the private key secret.
 */
export type HybridKeyPair = {
  publicKey: string;
  privateKey: string;
};

function decodeBase64Url(
  value: string,
  label: string,
): Uint8Array & { toString(encoding?: string): string } {
  if (typeof value !== 'string' || !/^[A-Za-z0-9_-]+$/.test(value)) {
    throw new Error(`Invalid ${label}`);
  }
  const decoded = Buffer.from(value, 'base64url');
  if (decoded.toString('base64url') !== value) {
    throw new Error(`Invalid ${label}`);
  }
  return decoded;
}

/**
 * Generate a recipient key pair, encoded as unpadded base64url strings.
 */
export async function generateHybridKeyPair(): Promise<HybridKeyPair> {
  const keys = await suite.kem.generateKeyPair();
  return {
    publicKey: Buffer.from(
      await suite.kem.serializePublicKey(keys.publicKey),
    ).toString('base64url'),
    privateKey: Buffer.from(
      await suite.kem.serializePrivateKey(keys.privateKey),
    ).toString('base64url'),
  };
}

/**
 * Encrypt a string for the recipient identified by its public key.
 */
export async function hybridTokenize(
  data: string,
  publicKey: string,
): Promise<string> {
  const key = await suite.kem.deserializePublicKey(
    decodeBase64Url(publicKey, 'public key'),
  );
  const sender = await suite.createSenderContext({
    recipientPublicKey: key,
    info: INFO,
  });
  const ciphertext = await sender.seal(Buffer.from(data, 'utf8'));
  return [
    TOKEN_VERSION,
    Buffer.from(sender.enc).toString('base64url'),
    Buffer.from(ciphertext).toString('base64url'),
  ].join('.');
}

/**
 * Decrypt a hybrid token with the recipient's private key.
 */
export async function hybridUntokenize(
  token: string,
  privateKey: string,
): Promise<string> {
  if (typeof token !== 'string') {
    throw new Error('Invalid hybrid token');
  }
  const parts = token.split('.');
  if (parts.length !== 3 || parts[0] !== TOKEN_VERSION) {
    throw new Error('Invalid hybrid token');
  }
  const enc = decodeBase64Url(parts[1], 'hybrid token');
  const ciphertext = decodeBase64Url(parts[2], 'hybrid token');
  if (enc.length !== suite.kem.encSize || ciphertext.length < 16) {
    throw new Error('Invalid hybrid token');
  }
  const key = await suite.kem.deserializePrivateKey(
    decodeBase64Url(privateKey, 'private key'),
  );
  const recipient = await suite.createRecipientContext({
    recipientKey: key,
    enc,
    info: INFO,
  });
  const plaintext = await recipient.open(ciphertext);
  return Buffer.from(plaintext).toString('utf8');
}

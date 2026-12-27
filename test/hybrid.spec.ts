import { describe, expect, it } from '@jest/globals';
import {
  generateHybridKeyPair,
  hybridTokenize,
  hybridUntokenize,
} from '../src/hybrid';

describe('hybrid tokens', () => {
  it('encrypts and decrypts UTF-8 and empty strings using serialized keys', async () => {
    const keys = await generateHybridKeyPair();
    for (const text of ['hello 🌍', '']) {
      const token = await hybridTokenize(text, keys.publicKey);
      expect(await hybridUntokenize(token, keys.privateKey)).toBe(text);
    }
    const first = await hybridTokenize('hello', keys.publicKey);
    const second = await hybridTokenize('hello', keys.publicKey);
    expect(first).not.toBe(second);
  });

  it('rejects a wrong private key and modified ciphertext or encapsulation', async () => {
    const keys = await generateHybridKeyPair();
    const other = await generateHybridKeyPair();
    const token = await hybridTokenize('secret', keys.publicKey);
    await expect(hybridUntokenize(token, other.privateKey)).rejects.toThrow();

    for (const index of [1, 2]) {
      const parts = token.split('.');
      const bytes = Buffer.from(parts[index], 'base64url');
      bytes[0] ^= 1;
      parts[index] = bytes.toString('base64url');
      await expect(
        hybridUntokenize(parts.join('.'), keys.privateKey),
      ).rejects.toThrow();
    }
  });

  it('rejects malformed or unsupported tokens and keys', async () => {
    const keys = await generateHybridKeyPair();
    const token = await hybridTokenize('secret', keys.publicKey);
    for (const invalid of [
      '',
      'ct-hybrid-v2.a.b',
      'ct-hybrid-v1.a.b',
      `${token}.extra`,
      token + '=',
    ]) {
      await expect(
        hybridUntokenize(invalid, keys.privateKey),
      ).rejects.toThrow();
    }
    await expect(hybridTokenize('secret', 'not a key')).rejects.toThrow();
    await expect(hybridUntokenize(token, 'not a key')).rejects.toThrow();
  });

  it('rejects noncanonical encodings and truncated authenticated ciphertext', async () => {
    const keys = await generateHybridKeyPair();
    const parts = (await hybridTokenize('secret', keys.publicKey)).split('.');
    const alphabet =
      'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
    const lastCharacter = parts[1].slice(-1);
    const noncanonical =
      parts[1].slice(0, -1) + alphabet[alphabet.indexOf(lastCharacter) ^ 1];
    expect(Buffer.from(noncanonical, 'base64url')).toEqual(
      Buffer.from(parts[1], 'base64url'),
    );
    await expect(
      hybridUntokenize(
        [parts[0], noncanonical, parts[2]].join('.'),
        keys.privateKey,
      ),
    ).rejects.toThrow('Invalid hybrid token');
    await expect(
      hybridUntokenize(
        [parts[0], parts[1], Buffer.alloc(15).toString('base64url')].join('.'),
        keys.privateKey,
      ),
    ).rejects.toThrow('Invalid hybrid token');
  });
});

import { CipherTokenConfig } from '..';

export const cipherTokenConfigFlags: Record<string, unknown> = {
  cipherAlgorithm: {
    type: String,
    description: 'Cipher Algorithm',
    alias: 'a',
  },
  hashAlgorithm: {
    type: String,
    description: 'Hash Algorithm',
    alias: 'y',
  },
  encryptionEncoding: {
    type: String,
    description: 'Encryption Encoding',
    alias: 'e',
  },
  saltEncoding: {
    type: String,
    description: 'Salt Encoding',
    alias: 's',
  },
  tagEncoding: {
    type: String,
    description: 'Tag Encoding',
    alias: 't',
  },
  textEncoding: {
    type: String,
    description: 'Text Encoding',
    alias: 'x',
  },
  tokenEncoding: {
    type: String,
    description: 'Token Encoding',
    alias: 'z',
  },
  keyLength: {
    type: Number,
    description: 'Key Length',
    alias: 'k',
  },
  saltByteSize: {
    type: Number,
    description: 'Salt Byte Size',
    alias: 'b',
  },
};

export const configCipherTokenKeys = Object.keys(cipherTokenConfigFlags);

export function createCipherTokenConfigObject(
  flags: Record<string, unknown>,
): CipherTokenConfig {
  const config = {} as Record<string, unknown>;
  configCipherTokenKeys.forEach((key) => {
    if (flags[key]) {
      config[key] = flags[key];
    }
  });

  return config as unknown as CipherTokenConfig;
}

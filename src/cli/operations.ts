import { readFile, writeFile } from 'fs/promises';
import { resolve } from 'path';
import {
  generateHybridKeyPair,
  generateRandomString,
  getCipherToken,
  getDecipherToken,
  hybridTokenize,
  hybridUntokenize,
} from '..';
import { configCipherTokenKeys, createCipherTokenConfigObject } from './config';

export type CliFlags = Record<string, unknown> & {
  mode?: string;
  key?: string;
  publicKey?: string;
  privateKey?: string;
  byteSize?: number;
};

export type CliOperation = 'generate' | 'tokenize' | 'untokenize';

export function getMode(flags: CliFlags): 'hybrid' | 'symmetric' {
  if (flags.mode === undefined || flags.mode === 'hybrid') return 'hybrid';
  if (flags.mode === 'symmetric') return 'symmetric';
  throw new Error('Invalid mode: use hybrid or symmetric');
}

function requireFlag(value: string | undefined, flag: string): string {
  if (!value) throw new Error(`The --${flag} flag is required`);
  return value;
}

export async function runOperation(
  operation: CliOperation,
  flags: CliFlags,
  value?: string,
): Promise<string> {
  const mode = getMode(flags);
  if (mode === 'symmetric') {
    if (flags.publicKey !== undefined || flags.privateKey !== undefined) {
      throw new Error('Key files are only supported in hybrid mode');
    }

    if (operation === 'generate') {
      if (
        flags.key !== undefined ||
        configCipherTokenKeys.some((key) => flags[key] !== undefined)
      ) {
        throw new Error(
          'Key and cipher options are not used when generating a symmetric key',
        );
      }
      return generateRandomString(flags.byteSize);
    }

    if (flags.byteSize !== undefined) {
      throw new Error(
        '--byte-size is only used when generating a symmetric key',
      );
    }

    const key = requireFlag(flags.key, 'key');
    if (value === undefined) {
      throw new Error('A value is required');
    }

    if (operation === 'tokenize') {
      const cipher = getCipherToken(createCipherTokenConfigObject(flags));
      cipher.keyFromString(key);

      return cipher.tokenize(value);
    }

    const decipher = getDecipherToken(createCipherTokenConfigObject(flags));
    decipher.keyFromString(key);

    return decipher.untokenize(value);
  }

  if (
    flags.key !== undefined ||
    flags.byteSize !== undefined ||
    configCipherTokenKeys.some((key) => flags[key] !== undefined)
  ) {
    throw new Error(
      'Symmetric key and cipher options require --mode symmetric',
    );
  }

  if (operation === 'generate') {
    const publicPath = requireFlag(flags.publicKey, 'public-key');
    const privatePath = requireFlag(flags.privateKey, 'private-key');

    if (resolve(publicPath) === resolve(privatePath)) {
      throw new Error('Public and private key paths must be different');
    }

    const keys = await generateHybridKeyPair();

    await writeFile(privatePath, keys.privateKey + '\n', {
      flag: 'wx',
      mode: 0o600,
    });

    try {
      await writeFile(publicPath, keys.publicKey + '\n', {
        flag: 'wx',
        mode: 0o644,
      });
    } catch (cause) {
      throw new Error(
        `Could not write public key: ${cause instanceof Error ? cause.message : String(cause)}; the private key was written to ${privatePath}`,
        { cause },
      );
    }

    return `Public key written to ${publicPath}\nPrivate key written to ${privatePath}`;
  }

  if (value === undefined) {
    throw new Error('A value is required');
  }

  if (operation === 'tokenize') {
    if (flags.privateKey !== undefined) {
      throw new Error('--private-key is not used when tokenizing');
    }

    const path = requireFlag(flags.publicKey, 'public-key');

    return hybridTokenize(value, (await readFile(path, 'utf8')).trim());
  }

  if (flags.publicKey !== undefined) {
    throw new Error('--public-key is not used when untokenizing');
  }

  const path = requireFlag(flags.privateKey, 'private-key');

  return hybridUntokenize(value, (await readFile(path, 'utf8')).trim());
}

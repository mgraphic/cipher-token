import { spawnSync } from 'child_process';
import { mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { runOperation } from '../src/cli/operations';

describe('hybrid CLI', () => {
  let directory: string;
  let publicKey: string;
  let privateKey: string;

  function run(...args: string[]) {
    return spawnSync(
      process.execPath,
      [require.resolve('tsx/cli'), 'src/cli/cli.ts', ...args],
      { encoding: 'utf8' },
    );
  }

  beforeEach(() => {
    directory = mkdtempSync(join(tmpdir(), 'cipher-token-cli-'));
    publicKey = join(directory, 'public.key');
    privateKey = join(directory, 'private.key');
  });

  afterEach(() => {
    rmSync(directory, { recursive: true, force: true });
  });

  it('defaults to file-based hybrid key generation and token round trips', () => {
    const generated = run(
      'generate',
      '--public-key',
      publicKey,
      '--private-key',
      privateKey,
    );
    expect(generated.status).toBe(0);
    expect(generated.stdout).not.toContain(
      readFileSync(privateKey, 'utf8').trim(),
    );
    if (process.platform !== 'win32') {
      expect(statSync(privateKey).mode & 0o077).toBe(0);
    }

    const encrypted = run('tokenize', '--public-key', publicKey, 'hello world');
    expect(encrypted.status).toBe(0);
    expect(encrypted.stdout).toMatch(/^ct-hybrid-v1\./);
    const decrypted = run(
      'untokenize',
      '--private-key',
      privateKey,
      encrypted.stdout.trim(),
    );
    expect(decrypted.status).toBe(0);
    expect(decrypted.stdout.trim()).toBe('hello world');
    const parts = encrypted.stdout.trim().split('.');
    const ciphertext = Buffer.from(parts[2], 'base64url');
    ciphertext[0] ^= 1;
    parts[2] = ciphertext.toString('base64url');
    const tampered = run(
      'untokenize',
      '--private-key',
      privateKey,
      parts.join('.'),
    );
    expect(tampered.status).not.toBe(0);
    expect(tampered.stderr).not.toBe('');
    const wrongMode = run(
      'untokenize',
      '--mode',
      'symmetric',
      '--key',
      'secret',
      encrypted.stdout.trim(),
    );
    expect(wrongMode.status).not.toBe(0);
  });

  it('preserves symmetric mode explicitly and rejects mode or flag mistakes', () => {
    const encrypted = run(
      'tokenize',
      '--mode',
      'symmetric',
      '--key',
      'secret',
      'legacy',
    );
    expect(encrypted.status).toBe(0);
    const decrypted = run(
      'untokenize',
      '--mode',
      'symmetric',
      '--key',
      'secret',
      encrypted.stdout.trim(),
    );
    expect(decrypted.status).toBe(0);
    expect(decrypted.stdout.trim()).toBe('legacy');

    for (const args of [
      ['tokenize', '--key', 'secret', 'value'],
      ['tokenize', '--mode', 'unknown', '--public-key', publicKey, 'value'],
      [
        'generate',
        '--mode',
        'hybrid',
        '--byte-size',
        '8',
        '--public-key',
        publicKey,
        '--private-key',
        privateKey,
      ],
      [
        'tokenize',
        '--cipher-algorithm',
        'aes-256-gcm',
        '--public-key',
        publicKey,
        'value',
      ],
    ]) {
      const result = run(...args);
      expect(result.status).not.toBe(0);
      expect(result.stderr).not.toBe('');
    }
  });

  it('does not overwrite existing key files and reports partial generation', () => {
    writeFileSync(publicKey, 'existing public key');
    const result = run(
      'generate',
      '--public-key',
      publicKey,
      '--private-key',
      privateKey,
    );
    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain('private key was written');
    expect(readFileSync(publicKey, 'utf8')).toBe('existing public key');
    const savedPrivate = readFileSync(privateKey, 'utf8');
    const retry = run(
      'generate',
      '--public-key',
      publicKey,
      '--private-key',
      privateKey,
    );
    expect(retry.status).not.toBe(0);
    expect(readFileSync(privateKey, 'utf8')).toBe(savedPrivate);
  });

  it('handles hybrid key files through the shared command and prompt operations', async () => {
    await runOperation('generate', { publicKey, privateKey });
    const token = await runOperation('tokenize', { publicKey }, 'hello');
    await expect(
      runOperation('untokenize', { privateKey }, token),
    ).resolves.toBe('hello');
    await expect(
      runOperation('tokenize', { publicKey, privateKey }, 'hello'),
    ).rejects.toThrow('--private-key');
    await expect(
      runOperation('untokenize', { publicKey, privateKey }, token),
    ).rejects.toThrow('--public-key');
    await expect(runOperation('tokenize', {}, 'hello')).rejects.toThrow(
      '--public-key',
    );
    await expect(runOperation('untokenize', {}, token)).rejects.toThrow(
      '--private-key',
    );
  });

  it('rejects invalid mode combinations and unsafe key paths', async () => {
    await expect(runOperation('generate', { mode: 'other' })).rejects.toThrow(
      'Invalid mode',
    );
    await expect(
      runOperation('generate', { publicKey, privateKey: publicKey }),
    ).rejects.toThrow('must be different');
    await expect(
      runOperation('generate', { mode: 'symmetric', publicKey }),
    ).rejects.toThrow('only supported in hybrid');
    await expect(
      runOperation('generate', { mode: 'symmetric', key: 'secret' }),
    ).rejects.toThrow('not used when generating');
    await expect(
      runOperation(
        'tokenize',
        { mode: 'symmetric', key: 'secret', byteSize: 8 },
        'hello',
      ),
    ).rejects.toThrow('--byte-size');
    await expect(
      runOperation('tokenize', { key: 'secret' }, 'hello'),
    ).rejects.toThrow('--mode symmetric');
  });

  it('reports the retained private key if public key creation fails', async () => {
    writeFileSync(publicKey, 'existing');
    await expect(
      runOperation('generate', { publicKey, privateKey }),
    ).rejects.toThrow('private key was written');
    expect(readFileSync(publicKey, 'utf8')).toBe('existing');
    expect(readFileSync(privateKey, 'utf8').trim()).not.toBe('');
  });
});

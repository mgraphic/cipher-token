import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';

const mockInquirerInput = jest.fn();
const mockInquirerPassword = jest.fn();
const mockInquirerSelect = jest.fn();

jest.mock('@inquirer/prompts', () => ({
  input: mockInquirerInput,
  password: mockInquirerPassword,
  select: mockInquirerSelect,
}));

import { runPrompt } from '../src/cli/prompt';
import { generateHybridKeyPair } from '../src/hybrid';

describe('@mgraphic/cipher-token CLI', () => {
  describe('prompt.ts', () => {
    describe('runPrompt()', () => {
      afterEach(() => {
        jest.clearAllMocks();
      });

      it('generates hybrid key files by default', async () => {
        const directory = mkdtempSync(join(tmpdir(), 'cipher-token-prompt-'));
        const publicKey = join(directory, 'public.key');
        const privateKey = join(directory, 'private.key');
        try {
          mockInquirerSelect.mockImplementation(async () => 'generate');
          mockInquirerInput
            .mockImplementationOnce(async () => publicKey)
            .mockImplementationOnce(async () => privateKey);
          const spy = jest
            .spyOn(console, 'log')
            .mockImplementationOnce(jest.fn());
          await runPrompt({});
          expect(readFileSync(publicKey, 'utf8').trim()).not.toBe('');
          expect(readFileSync(privateKey, 'utf8').trim()).not.toBe('');
          expect(spy.mock.calls[0][0]).toContain(publicKey);
        } finally {
          rmSync(directory, { recursive: true, force: true });
        }
      });

      it('encrypts and decrypts with hybrid key files in the prompt', async () => {
        const directory = mkdtempSync(join(tmpdir(), 'cipher-token-prompt-'));
        const publicKey = join(directory, 'public.key');
        const privateKey = join(directory, 'private.key');
        try {
          const keys = await generateHybridKeyPair();
          writeFileSync(publicKey, keys.publicKey);
          writeFileSync(privateKey, keys.privateKey);
          const log = jest.spyOn(console, 'log').mockImplementation(() => {});
          try {
            mockInquirerSelect.mockImplementationOnce(async () => 'tokenize');
            mockInquirerInput
              .mockImplementationOnce(async () => publicKey)
              .mockImplementationOnce(async () => 'prompt secret');
            await runPrompt({});
            const token = log.mock.calls[0][0] as string;
            expect(token).toMatch(/^ct-hybrid-v1\./);

            mockInquirerSelect.mockImplementationOnce(async () => 'untokenize');
            mockInquirerInput
              .mockImplementationOnce(async () => privateKey)
              .mockImplementationOnce(async () => token);
            await runPrompt({});
            expect(log.mock.calls[1][0]).toBe('prompt secret');
          } finally {
            log.mockRestore();
          }
        } finally {
          rmSync(directory, { recursive: true, force: true });
        }
      });

      it('should generate a random 32 bit string', async () => {
        mockInquirerSelect.mockImplementation(async () => 'generate');

        const spy = jest
          .spyOn(console, 'log')
          .mockImplementationOnce(jest.fn());

        await runPrompt({ mode: 'symmetric' });

        expect(mockInquirerSelect).toHaveBeenCalledTimes(1);
        expect(spy).toHaveBeenCalledWith(expect.any(String));
        expect(spy.mock.calls[0][0]).toMatch(/^[a-z0-9]{64}$/);
      });

      it('should generate a random 8 bit string', async () => {
        mockInquirerSelect.mockImplementation(async () => 'generate');

        const spy = jest
          .spyOn(console, 'log')
          .mockImplementationOnce(jest.fn());

        await runPrompt({ mode: 'symmetric', byteSize: 8 });

        expect(mockInquirerSelect).toHaveBeenCalledTimes(1);
        expect(spy).toHaveBeenCalledWith(expect.any(String));
        expect(spy.mock.calls[0][0]).toMatch(/^[a-z0-9]{16}$/);
      });

      it('should tokenize a plain text string with default settings', async () => {
        mockInquirerSelect.mockImplementation(async () => 'tokenize');
        mockInquirerPassword.mockImplementation(async () => 'secret key');
        mockInquirerInput.mockImplementation(
          async () => 'This is a deciphered text string',
        );

        const spy = jest
          .spyOn(console, 'log')
          .mockImplementationOnce(jest.fn());

        await runPrompt({ mode: 'symmetric' });

        expect(mockInquirerSelect).toHaveBeenCalledTimes(1);
        expect(mockInquirerPassword).toHaveBeenCalledTimes(1);
        expect(mockInquirerInput).toHaveBeenCalledTimes(1);
        expect(spy).toHaveBeenCalledWith(expect.any(String));
        expect(spy.mock.calls[0][0]).toMatch(/^[A-Za-z0-9+=/]{196}$/);
      });

      it('should decipher a token string with default settings', async () => {
        mockInquirerSelect.mockImplementation(async () => 'untokenize');
        mockInquirerPassword.mockImplementation(async () => 'secret key');
        mockInquirerInput.mockImplementation(
          async () =>
            'eyJlbmNyeXB0ZWQiOiI3MTdiNzY3MWQyZjU3YzAz' +
            'ZDIyYmNjZjYwZTVjMmFmMDMxN2MwMmY5OTY3YjBl' +
            'NzQyZGYxMDNlMDA0ODRiODlkIiwic2FsdCI6IjBi' +
            'MjYzNzUxNThkMzdlNTQiLCJ0YWciOiIwZTdlMDc1' +
            'NDNhZmI2MWY4ZmRkZDc3NTZiYjNjYTNlYyJ9',
        );

        const spy = jest
          .spyOn(console, 'log')
          .mockImplementationOnce(jest.fn());

        await runPrompt({ mode: 'symmetric' });

        expect(mockInquirerSelect).toHaveBeenCalledTimes(1);
        expect(mockInquirerPassword).toHaveBeenCalledTimes(1);
        expect(mockInquirerInput).toHaveBeenCalledTimes(1);
        expect(spy).toHaveBeenCalledWith(expect.any(String));
        expect(spy.mock.calls[0][0]).toEqual(
          'This is a deciphered text string',
        );
      });

      it('should tokenize a plain text string with custom settings', async () => {
        mockInquirerSelect.mockImplementation(async () => 'tokenize');
        // mockInquirerPassword.mockImplementation(async () => 'secret key');
        mockInquirerInput.mockImplementation(
          async () => 'This is a deciphered text string',
        );

        const spy = jest
          .spyOn(console, 'log')
          .mockImplementationOnce(jest.fn());

        await runPrompt({
          mode: 'symmetric',
          key: 'secret key',
          cipherAlgorithm: 'aes-128-gcm',
          hashAlgorithm: 'sha512',
          encryptionEncoding: 'base64',
          saltEncoding: 'base64',
          tagEncoding: 'base64',
          textEncoding: 'utf8',
          tokenEncoding: 'hex',
          keyLength: 16,
          saltByteSize: 16,
        });

        expect(mockInquirerSelect).toHaveBeenCalledTimes(1);
        expect(mockInquirerPassword).toHaveBeenCalledTimes(0);
        expect(mockInquirerInput).toHaveBeenCalledTimes(1);
        expect(spy).toHaveBeenCalledWith(expect.any(String));
        expect(spy.mock.calls[0][0]).toMatch(/^[a-z0-9]{254}$/);
      });

      it('should decipher a token string with custom settings', async () => {
        mockInquirerSelect.mockImplementation(async () => 'untokenize');
        mockInquirerInput.mockImplementation(
          async () =>
            '7b22656e63727970746564223a2241397345352b' +
            '4e2b5668436763365563414a4355674469664e2b' +
            '4f62464c54585433715638772b7a3836593d222c' +
            '2273616c74223a22317a365357497735616d5848' +
            '6e51455847662f6e61773d3d222c22746167223a' +
            '2257456541787955537944784e42414558673942' +
            '2f6e673d3d227d',
        );

        const spy = jest
          .spyOn(console, 'log')
          .mockImplementationOnce(jest.fn());

        await runPrompt({
          mode: 'symmetric',
          key: 'secret key',
          cipherAlgorithm: 'aes-128-gcm',
          hashAlgorithm: 'sha512',
          encryptionEncoding: 'base64',
          saltEncoding: 'base64',
          tagEncoding: 'base64',
          textEncoding: 'utf8',
          tokenEncoding: 'hex',
          keyLength: 16,
          saltByteSize: 16,
        });

        expect(mockInquirerSelect).toHaveBeenCalledTimes(1);
        expect(mockInquirerPassword).toHaveBeenCalledTimes(0);
        expect(mockInquirerInput).toHaveBeenCalledTimes(1);
        expect(spy).toHaveBeenCalledWith(expect.any(String));
        expect(spy.mock.calls[0][0]).toEqual(
          'This is a deciphered text string',
        );
      });
    });
  });
});

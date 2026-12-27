import { cli, command } from 'cleye';
import { runPrompt } from './prompt';
import { cipherTokenConfigFlags } from './config';
import { runOperation } from './operations';

const modeFlag = {
  type: String,
  description: 'Encryption mode: hybrid (default) or symmetric',
};
const keyFlags = {
  mode: modeFlag,
  key: { type: String, description: 'Secret key (symmetric mode only)' },
  publicKey: { type: String, description: 'Public key file (hybrid mode)' },
  privateKey: { type: String, description: 'Private key file (hybrid mode)' },
};
const byteSizeFlag = {
  type: Number,
  description: 'Random key size in bytes (symmetric mode; default: 32)',
  alias: 'b',
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function getArgv(): any {
  return cli({
    commands: [
      command({
        name: 'prompt',
        flags: {
          ...keyFlags,
          byteSize: { type: Number, description: byteSizeFlag.description },
          ...cipherTokenConfigFlags,
        },
      }),
      command({
        name: 'tokenize',
        description: 'Tokenize plain text to a cipher token',
        parameters: ['<plain text>'],
        help: {
          usage: 'tokenize --public-key=<file> <plain text>',
        },
        flags: { ...keyFlags, ...cipherTokenConfigFlags },
      }),
      command({
        name: 'untokenize',
        description: 'Untokenize a cipher token to plain text',
        parameters: ['<token>'],
        help: {
          usage: 'untokenize --private-key=<file> <token>',
        },
        flags: { ...keyFlags, ...cipherTokenConfigFlags },
      }),
      command({
        name: 'generate',
        description: 'Generate hybrid key files or a symmetric secret',
        flags: { ...keyFlags, byteSize: byteSizeFlag },
      }),
    ],
  });
}

export async function main(): Promise<void> {
  const argv = getArgv();
  switch (argv.command) {
    case 'tokenize':
      console.log(await runOperation('tokenize', argv.flags, argv._.plainText));
      break;
    case 'untokenize':
      console.log(await runOperation('untokenize', argv.flags, argv._.token));
      break;
    case 'generate':
      console.log(await runOperation('generate', argv.flags));
      break;
    default:
      await runPrompt(argv.flags);
      break;
  }
}

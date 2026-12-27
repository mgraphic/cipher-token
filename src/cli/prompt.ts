import { input, password, select } from '@inquirer/prompts';
import { lt } from './node-check';
import { CliFlags, CliOperation, getMode, runOperation } from './operations';

export async function runPrompt(flags: CliFlags = {}): Promise<void> {
  if (lt('18')) {
    console.error(
      'Please use Node.js 18.x or higher to run this part of the cli.',
    );
    return process.exit(1);
  }

  const mode = getMode(flags);
  const operation = await select<CliOperation>({
    message: `Select a task to run (${mode} mode)`,
    choices: [
      { name: 'Tokenize a value', value: 'tokenize' },
      { name: 'Untokenize a value', value: 'untokenize' },
      {
        name:
          mode === 'hybrid'
            ? 'Generate a key pair'
            : 'Generate a random string',
        value: 'generate',
      },
    ],
  });
  const operationFlags = { ...flags };
  if (mode === 'hybrid') {
    if (operation !== 'untokenize' && !operationFlags.publicKey) {
      operationFlags.publicKey = await input({
        message: 'Public key file',
        required: true,
      });
    }
    if (operation !== 'tokenize' && !operationFlags.privateKey) {
      operationFlags.privateKey = await input({
        message: 'Private key file',
        required: true,
      });
    }
  } else if (operation !== 'generate' && !operationFlags.key) {
    operationFlags.key = await password({ message: 'Enter the key' });
  }

  const value =
    operation === 'generate'
      ? undefined
      : await input({
          message:
            operation === 'tokenize'
              ? 'Enter the plain text to tokenize'
              : 'Enter the token to decipher',
          required: true,
        });
  console.log(await runOperation(operation, operationFlags, value));
}

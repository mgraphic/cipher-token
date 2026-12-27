import { main } from '../src/cli/main';

jest.mock('../src/cli/main', () => ({ main: jest.fn() }));

describe('CLI entry point', () => {
  it('reports asynchronous errors and sets a failing exit code', async () => {
    const previousExitCode = process.exitCode;
    const error = jest.spyOn(console, 'error').mockImplementation(() => {});
    jest.mocked(main).mockRejectedValueOnce(new Error('operation failed'));

    try {
      await import('../src/cli/cli');
      await new Promise<void>((resolve) => setImmediate(resolve));
      expect(error).toHaveBeenCalledWith('operation failed');
      expect(process.exitCode).toBe(1);
    } finally {
      process.exitCode = previousExitCode;
      error.mockRestore();
    }
  });
});

#! /usr/bin/env node

import { main } from './main';

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  (
    globalThis as typeof globalThis & {
      process: { exitCode: number };
    }
  ).process.exitCode = 1;
});

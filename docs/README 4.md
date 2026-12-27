**@mgraphic/cipher-token**

***

<div align="center">
  <img src="https://raw.githubusercontent.com/mgraphic/cipher-token/main/cipher-token-logo.png" width="75%" />
  <br />
  <br />
  <a href="https://www.npmjs.com/package/@mgraphic/cipher-token"><img src="https://img.shields.io/npm/v/@mgraphic/cipher-token?maxAge=3600" alt="npm version" /></a>
  <a href="https://www.npmjs.com/package/@mgraphic/cipher-token"><img src="https://img.shields.io/npm/dt/@mgraphic/cipher-token?maxAge=3600" alt="npm downloads" /></a>
  <a href="https://github.com/mgraphic/cipher-token/actions/workflows/test.yml"><img src="https://github.com/mgraphic/cipher-token/actions/workflows/test.yml/badge.svg?branch=main" alt="test" /></a>
  <a href="https://github.com/mgraphic/cipher-token/actions/workflows/publish.yml"><img src="https://github.com/mgraphic/cipher-token/actions/workflows/publish.yml/badge.svg?branch=main" alt="publish" /></a>
  <br />
  <a href="https://github.com/mgraphic/cipher-token/blob/main/docs/globals.md" target="_blank">
    <img alt="Documentation" src="https://img.shields.io/badge/documentation-yes-brightgreen.svg" />
  </a>
  <a href="https://github.com/mgraphic/cipher-token/graphs/commit-activity" target="_blank">
    <img alt="Maintenance" src="https://img.shields.io/badge/Maintained%3F-yes-brightgreen.svg" />
  </a>
  <br />
  <br />

**Link to the full [API Documentation](_media/globals.md)**

</div>

<br />

> A package to encrypt and decrypt secrets into storable strings using hybrid public-key encryption or a shared symmetric key.

```bash
npm install @mgraphic/cipher-token
```

## CLI Tool

```bash
npx @mgraphic/cipher-token
```

The CLI defaults to hybrid public-key encryption. Generate a key pair, then use the public key to encrypt and the private key to decrypt:

```bash
npx @mgraphic/cipher-token generate --public-key=public.key --private-key=private.key
npx @mgraphic/cipher-token tokenize --public-key=public.key "Plain text"
npx @mgraphic/cipher-token untokenize --private-key=private.key "<token>"
```

Key files are never overwritten. The private key file is created with permissions `0600` on systems that support them. Store it securely and back it up: losing it makes the tokens unreadable. If writing the public key fails after the private key is created, the CLI reports the private key's path so you can remove it or store it securely.

The interactive prompt also defaults to hybrid mode. Use `npx @mgraphic/cipher-token prompt --mode=symmetric` for symmetric mode.

Existing CLI users must explicitly select symmetric mode for old tokens:

```bash
npx @mgraphic/cipher-token generate --mode=symmetric --byte-size=32
npx @mgraphic/cipher-token tokenize --mode=symmetric --key="<secret>" "Plain text"
npx @mgraphic/cipher-token untokenize --mode=symmetric --key="<secret>" "<token>"
```

The existing cipher, hash, encoding, key length, and salt options apply only to symmetric mode; use `tokenize --help` or `untokenize --help` for details. Their defaults are `aes-256-gcm`, `sha256`, hex encryption/salt/tag encodings, UTF-8 text, base64 tokens, a 32-byte key, and an 8-byte salt. Command-line arguments, including plaintext and symmetric keys, may be visible in shell history and process listings. Use the prompt when appropriate.

**tokenize**

Arguments

| ARGUMENT    | DESCRIPTION            | TYPE   | REQUIRED |
| ----------- | ---------------------- | ------ | -------- |
| `plainText` | Plain text to tokenize | string | yes      |

Options

| FLAG                    | ALIAS | DESCRIPTION                              | TYPE   | DEFAULT       | REQUIRED       |
| ----------------------- | ----- | ---------------------------------------- | ------ | ------------- | -------------- |
| `--mode`                |       | Encryption mode: `hybrid` or `symmetric` | string | `hybrid`      | false          |
| `--public-key`          |       | Public key file for hybrid mode          | string |               | hybrid mode    |
| `--private-key`         |       | Not used; rejected for this command      | string |               | false          |
| `--key`                 |       | Secret key for symmetric mode            | string |               | symmetric mode |
| `--cipher-algorithm`    | `-a`  | Cipher algorithm (symmetric mode)        | string | `aes-256-gcm` | false          |
| `--encryption-encoding` | `-e`  | Encryption encoding (symmetric mode)     | string | `hex`         | false          |
| `--hash-algorithm`      | `-y`  | Hash algorithm (symmetric mode)          | string | `sha256`      | false          |
| `--key-length`          | `-k`  | Key length in bytes (symmetric mode)     | number | 32            | false          |
| `--salt-byte-size`      | `-b`  | Salt size in bytes (symmetric mode)      | number | 8             | false          |
| `--salt-encoding`       | `-s`  | Salt encoding (symmetric mode)           | string | `hex`         | false          |
| `--tag-encoding`        | `-t`  | Tag encoding (symmetric mode)            | string | `hex`         | false          |
| `--text-encoding`       | `-x`  | Text encoding (symmetric mode)           | string | `utf8`        | false          |
| `--token-encoding`      | `-z`  | Token encoding (symmetric mode)          | string | `base64`      | false          |

**untokenize**

Arguments

| ARGUMENT | DESCRIPTION              | TYPE   | REQUIRED |
| -------- | ------------------------ | ------ | -------- |
| `token`  | Token string to decipher | string | yes      |

Options

| FLAG                    | ALIAS | DESCRIPTION                              | TYPE   | DEFAULT       | REQUIRED       |
| ----------------------- | ----- | ---------------------------------------- | ------ | ------------- | -------------- |
| `--mode`                |       | Encryption mode: `hybrid` or `symmetric` | string | `hybrid`      | false          |
| `--private-key`         |       | Private key file for hybrid mode         | string |               | hybrid mode    |
| `--public-key`          |       | Not used; rejected for this command      | string |               | false          |
| `--key`                 |       | Secret key for symmetric mode            | string |               | symmetric mode |
| `--cipher-algorithm`    | `-a`  | Cipher algorithm (symmetric mode)        | string | `aes-256-gcm` | false          |
| `--encryption-encoding` | `-e`  | Encryption encoding (symmetric mode)     | string | `hex`         | false          |
| `--hash-algorithm`      | `-y`  | Hash algorithm (symmetric mode)          | string | `sha256`      | false          |
| `--key-length`          | `-k`  | Key length in bytes (symmetric mode)     | number | 32            | false          |
| `--salt-byte-size`      | `-b`  | Salt size in bytes (symmetric mode)      | number | 8             | false          |
| `--salt-encoding`       | `-s`  | Salt encoding (symmetric mode)           | string | `hex`         | false          |
| `--tag-encoding`        | `-t`  | Tag encoding (symmetric mode)            | string | `hex`         | false          |
| `--text-encoding`       | `-x`  | Text encoding (symmetric mode)           | string | `utf8`        | false          |
| `--token-encoding`      | `-z`  | Token encoding (symmetric mode)          | string | `base64`      | false          |

**generate**

Options

| FLAG            | ALIAS | DESCRIPTION                                  | TYPE   | DEFAULT  | REQUIRED    |
| --------------- | ----- | -------------------------------------------- | ------ | -------- | ----------- |
| `--mode`        |       | Encryption mode: `hybrid` or `symmetric`     | string | `hybrid` | false       |
| `--public-key`  |       | Output public key file for hybrid mode       | string |          | hybrid mode |
| `--private-key` |       | Output private key file for hybrid mode      | string |          | hybrid mode |
| `--key`         |       | Not used; rejected for this command          | string |          | false       |
| `--byte-size`   | `-b`  | Random secret size in bytes (symmetric mode) | number | 32       | false       |

## Code Examples

### Hybrid post-quantum public-key tokens

The optional hybrid API uses HPKE with X-Wing (ML-KEM-768 and X25519),
HKDF-SHA-256, and AES-256-GCM. It uses a versioned token format specific to this package, not the SSH `mlkem768x25519-sha256` or TLS `X25519MLKEM768` protocol formats. X-Wing is based on an IETF draft.

```javascript
const {
  generateHybridKeyPair,
  hybridTokenize,
  hybridUntokenize,
} = require('@mgraphic/cipher-token');

const { publicKey, privateKey } = await generateHybridKeyPair();
const token = await hybridTokenize('Secret text', publicKey);
const plaintext = await hybridUntokenize(token, privateKey);
```

Keys are serialized as unpadded base64url strings. Store the private key securely and retain it to decrypt tokens; the public key can be shared. Anyone with the public key can create tokens, so this API does not authenticate the sender. Compromise of the private key exposes previously created tokens. The existing symmetric API and its token format remain unchanged.

### Key From String

```javascript
const { getCipherToken, getDecipherToken } = require('@mgraphic/cipher-token');

//   Encrypt:
const cipherToken = getCipherToken();
cipherToken.keyFromString('secret_string_key');
const token = cipherToken.tokenize('Secret Text encrypted by a string key');
console.log('Token:', token);

// Decrypt:
const decipherToken = getDecipherToken();
decipherToken.keyFromString('secret_string_key');
const decrypted = decipherToken.untokenize(token);
console.log('Decrypted:', decrypted);
```

### Key From File

```javascript
const { getCipherToken, getDecipherToken } = require('@mgraphic/cipher-token');

//   Encrypt:
const cipherToken = getCipherToken();
await cipherToken.keyFromFile('package.json');
const token = cipherToken.tokenize('Secret Text encrypted by a file key');
console.log('Token', ': ', token);

//   Decrypt:
const decipherToken = getDecipherToken();
await decipherToken.keyFromFile('package.json');
const decrypted = decipherToken.untokenize(token);
console.log('Decrypted', ': ', decrypted);
```

### Key From Buffer

```javascript
const { getCipherToken, getDecipherToken } = require('@mgraphic/cipher-token');

//   Encrypt:
const cipherToken = getCipherToken();
cipherToken.keyFromBuffer(Buffer.from('buffer_key'));
const token = cipherToken.tokenize('Secret Text encrypted by a buffer key');
console.log('Token', ': ', token);

//   Decrypt:
const decipherToken = getDecipherToken();
decipherToken.keyFromBuffer(Buffer.from('buffer_key'));
const decrypted = decipherToken.untokenize(token);
console.log('Decrypted', ': ', decrypted);
```

### Key From Buffer, File, and String

```javascript
const { getCipherToken, getDecipherToken } = require('@mgraphic/cipher-token');

//   Encrypt:
const cipherToken = getCipherToken();
await cipherToken.keyFrom({
  buffer: Buffer.from('buffer_key'),
  text: 'secreat-key-string',
  file: 'package.json',
});
const token = cipherToken.tokenize('Secret Text encrypted by a combo key');
console.log('Token', ': ', token);

//   Decrypt:
const decipherToken = getDecipherToken();
await decipherToken.keyFrom({
  buffer: Buffer.from('buffer_key'),
  text: 'secreat-key-string',
  file: 'package.json',
});
const decrypted = decipherToken.untokenize(token);
console.log('Decrypted', ': ', decrypted);
```

### Key From Random Generated String

```javascript
const {
  getCipherToken,
  getDecipherToken,
  generateRandomString,
} = require('@mgraphic/cipher-token');

//   Encrypt:
const key = generateRandomString();
const cipherToken = getCipherToken();
cipherToken.keyFromString(key);
const token = cipherToken.tokenize(
  'Secret Text encrypted by a random bytes key',
);
console.log('Token', ': ', token);

//   Decrypt:
const decipherToken = getDecipherToken();
decipherToken.keyFromString(key);
const decrypted = decipherToken.untokenize(token);
console.log('Decrypted', ': ', decrypted);
```

---

## Development

Run `npm run lint`, `npm run typecheck`, and `npm run format:check` to check the project. Run `npm run format` to apply formatting. Generated documentation in `docs/` is excluded from formatting.

Run `npm run e2e` to exercise the hybrid and symmetric APIs. To run the demo against the local package, build it first:

```bash
npm run build:raw
npm install --prefix demo
npm start --prefix demo
```

## Author

**Keith Marshall <keith@kmarshall.com>**

- Github: [@mgraphic](https://github.com/mgraphic)
- LinkedIn: [@marshallgraphic](https://linkedin.com/in/marshallgraphic)

## License

Copyright © 2024 [Keith Marshall <keith@kmarshall.com>](https://github.com/mgraphic).<br />
This project is [MIT](https://github.com/mgraphic/cipher-token/blob/master/LICENSE) licensed.

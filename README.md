# Bulk IBAN Checksum Validator

[![Bounty](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9) [![Rank](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/amber-marten-53/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9) [![Reward](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/amber-marten-53/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)

A fast byte-oriented IBAN validator for make.fun's Node.js 22 runtime. It reads `/input/<id>.in` (or `$MAKEFUN_INPUT_DIR`) and writes one answer line per input line to `/output/<id>.out` (or `$MAKEFUN_OUTPUT_DIR`).

## Entrypoint

`main.ts` is a one-line ESM shim that imports `main.mjs`, so Node 22 runs the implementation directly without TypeScript type-stripping overhead:

```ts
import './main.mjs';
```

Run it with:

```sh
node main.ts
```

## Implementation

- Reads the input as bytes and works directly on a `Buffer`; spaces are skipped while scanning and ASCII `a-z` is uppercased in place.
- Precomputes a 256-entry byte token table (digits `0..9`, letters `10..35`) and a `Uint16Array` mod-97 transition table with the remainder pre-shifted by 6 bits, so the hot loop only needs `r = UPD[r | t]`.
- Checks the leading two ASCII letters and check digits first, then folds the first four characters through the same mod-97 table after length and character-set validation.
- Writes fixed byte sequences into a single `allocUnsafe` output buffer with `Buffer.set` and truncates it to the produced length.
- Performs a small fixed warm-up across every branch before scanning the real input, avoiding V8 eager deoptimizations on cold keyed stores.
- Uses no third-party packages or network access; the repository size stays well within the 1 MiB cap.

## License

MIT

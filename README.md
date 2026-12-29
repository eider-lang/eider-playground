# eider-playground

**A web page where you write an [Eider](https://github.com/eider-lang/eider-lang) program, check it, run it, and share it as a link.
Nothing to install for the visitor, and no server behind it.**

> [!WARNING]
> **Alpha.** It follows Eider, which still changes, so a shared program may not compile with a later version. Programs run in the
> compiler's interpreter, which has no files, network, clock, tasks, floating point or `Drop`: see [Limits](#limits).

- **The real compiler.** The page runs the same compiler as the command line, built as WebAssembly, with the same error messages.
- **Private by design.** What a visitor types never leaves their browser. There is no server to keep up.
- **Links that hold the program.** Share puts the text into the link itself, so nothing is stored anywhere else.
- **Easy to host.** It is a static site: plain HTML, CSS and JavaScript modules, with no framework.

## Get started

You need Node 20 or newer, and a checkout of eider-lang (0.9.0 or newer for Run) for the compiler and the standard library.

```sh
git clone https://github.com/eider-lang/eider-lang.git
git clone https://github.com/eider-lang/eider-playground.git
cd eider-playground
node scripts/bundle.mjs ../eider-lang     # writes site/eiderc.wasm and site/toolchain.json
node tests/serve.mjs                      # http://127.0.0.1:8117/
```

To publish, serve the `site/` directory from any static host, with `.wasm` as `application/wasm`.

## Example

The page opens with this program:

```rust
// Press Run (or Ctrl+Enter). Share makes a link that holds this text.

fn main() uses io {
    let name = "world"
    print("Hello, {name}!")

    let mut total = 0
    for n in 1..11 {
        total += n
    }
    print("1 + 2 + ... + 10 = {total}")
}
```

```text
Hello, world!
1 + 2 + ... + 10 = 55
```

The other examples in the menu are in [`site/examples/`](site/examples/): capabilities, errors, sequences, shapes, traits and values.

## How it works

- **The compiler** is `eiderc.wasm`, the same WebAssembly module eider-lang keeps as its seed
  (`eiderc build --wasm-core compiler/main.ei`). Its only imports are the C core's functions,
  `env.ec_*` (eider-lang [`core/ABI.md`](https://github.com/eider-lang/eider-lang/blob/main/core/ABI.md)).
- **`site/host.js`** implements those functions in JavaScript over a file system held in
  memory: the toolchain's `core/` and `std/` sources (`toolchain.json`) under `/eider`, and
  the visitor's program at `/work/main.ei`. There are no real files, no network and no other
  programs; anything the host does not provide stops the run with a message.
- **Run** is `eiderc interpret main.ei`: the compiler checks the program and runs `main` in
  its own interpreter, the one that evaluates comptime constants. No C compiler is involved.
- **Check** is `eiderc check`, **Format** is `eiderc fmt`.
- **Share** puts the program in the link's fragment (`#c=...`: deflate, then base64url). A
  browser never sends the fragment to a server, so a shared program is stored nowhere but in
  the link. `site/share.js`.
- `site/color.js` colors the program: the colored text lies under a textarea whose own text is transparent.
- The compiler works in a Web Worker (`site/worker.js`), so the page stays responsive.

There is no build step beyond copying the compiler in.

## Limits

- `print` works; files, the network, the clock, tasks, floating point and `Drop` do not, and say so.
- Output appears when the program ends.
- A run that takes longer than 15 seconds is stopped.

## Development

```sh
sh scripts/test.sh ../eider-lang          # bundle, then every test
```

`tests/host.test.mjs` runs the compiler module on the host in node (check, format, run, every example against its recorded output in
`tests/examples/`, the share links). `tests/browser.mjs` drives the page in Chromium through Playwright, and is skipped when Playwright
is not installed.

The examples are `site/examples/*.ei`, listed in `site/app.js`. Each must run in the interpreter; record its output with
`eiderc interpret site/examples/<name>.ei > tests/examples/<name>.out`.

## License

Copyright 2026 klxdev. Licensed under the [Apache License, Version 2.0](LICENSE). The fonts in
`site/fonts/` (Outfit, Figtree, JetBrains Mono) are under the SIL Open Font License, which lies beside them.

# Lowland.js

> *Oh no, it's another JS framework!*
> Pretty much just reactive JSX for Web Components. Inspired by [Alpine.js](https://alpinejs.dev/).

Lowland.js brings reactive UI down to sea level. A lightweight, zero-virtual-DOM micro-framework built directly on native Web Components and JavaScript `Proxy` reactivity.

**No `useState` or hooks:** Components are plain functions with a `(props, state)` signature. Mutating `state` automatically triggers a re-render.

**Native Web Components:** Wrap any functional component with `Lowland.create()` and use it anywhere in plain HTML.

**Zero-config JSX & live reload:** Ships with a built-in CLI (`lowland dev`, `lowland build`) and project scaffolder (`create-lowland`).

## Quick Start

Scaffold a new project:

``` bash
npm create lowland@latest my-app
cd my-app
npm run dev
```

## Usage

Write a functional component that takes `(props, state)` and returns JSX:

> You must import `Lowland` to write JSX. Lowland.js's build step uses `@babel/plugin-transform-react-jsx`'s classic mode to stay simple. You don't need to understand this to use Lowland.js, don't worry. Just know that you must import Lowland.js in every file that uses JSX.

``` jsx
import Lowland from "@tiash-and-cats/lowland";

function Counter(props, state) {
  return (
    <button onclick={() => (state.count = (state.count || 0) + 1)}>
      Count: {state.count || 0}
    </button>
  );
}

customElements.define("x-counter", Lowland.create(Counter));
```

Then use your registered custom element in `src/index.html`. Attributes passed to the tag are automatically synced to `props`:

``` html
<!DOCTYPE html>
<html>
  <head>
    <title>Lowland App</title>
  </head>
  <body>
    <x-counter></x-counter>
    <script src="./index.js" type="module"></script>
  </body>
</html>
```

## CLI Commands

`npx lowland dev`
> Start the local dev server with WebSocket live-reload

`npx lowland build`
> Compile JSX and bundle assets into `dist/` for production

## Vite

You can also use Lowland with Vite:

``` js
import { defineConfig } from "vite";
import lowland from "@tiash-and-cats/lowland/vite.js";

export default defineConfig({
  plugins: [lowland()]
});
```

## Versioning

Lowland.js uses **calendar versioning (CalVer)** in `YYYY.MM.MICRO` format (starting at `v2026.12.0`).

`create-lowland` uses **revision-based versioning** in `0.REVISION.0` format (starting at `v0.1.0`).

## License

Lowland.js is licensed under the MIT License.
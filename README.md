# Lowland.js

> *Oh no, it's another JS framework!*
> Pretty much just reactive JSX for Web Components. Inspired by [Alpine.js](https://alpinejs.dev/).

Lowland.js brings reactive UI down to sea level. A lightweight, zero-virtual-DOM micro-framework built directly on native Web Components and JavaScript `Proxy` reactivity.

**No `useState` or hooks:** Components are either plain functions with a `(props, state, ctx)` signature (mutating `state` automatically triggers a re-render) or classes with a constructor with signature `(props, ctx)` and a `render` method.

**Native Web Components:** Wrap any component with `Lowland.create()` and use it anywhere in plain HTML. (Remember to register it in the custom elements registry, however!)

**Zero-config JSX & live reload:** Ships with a built-in CLI (`lowland dev`, `lowland build`) and project scaffolder (`npm init lowland`).

**No virtual DOM:** JSX evaluates to a plain `HTMLElement` or `DocumentFragment` (for fragments).

## Quick Start

Scaffold a new project:

``` bash
npm init lowland@latest my-app
cd my-app
npm run dev
```

Or using Vite:

``` bash
npm init lowland@latest my-app -- --vite
cd my-app
npm run dev
```

## Usage

Write a functional component that takes `(props, state, ctx)` and returns JSX...

> You must import `Lowland` to write JSX. Lowland.js's build step uses `@babel/plugin-transform-react-jsx`'s classic mode to stay simple. You don't need to understand this to use Lowland.js, don't worry. Just know that you must import Lowland.js in every file that uses JSX.

``` jsx
import Lowland from "@tiash-and-cats/lowland";

function Counter(props, state, ctx) {
  // equivalent to React's useEffect(..., [])
  // much cleaner, no?
  ctx.once(() => {
    // equivalent to React's useState
    // very simple!
    state.count = 0;
  });

  return (
    <button onclick={() => state.count++}>
      Count: {state.count}
    </button>
  );
}

customElements.define("x-counter", Lowland.create(Counter));
```

...or a class component. Class components need a constructor that takes `(props, ctx)` and a `render` method returning JSX. They are best for large components where you might accidentally get stuck in a **God Function**, which is not ideal.

``` jsx
import Lowland from "@tiash-and-cats/lowland";

class Counter {
  constructor(props, ctx) {
    // creates a reactive field called count
    // the field is exposed as this.count
    ctx.fields(this, { count: 0 });
  }

  render() {
    return (
      <button onclick={() => this.count++}>
        Count: {this.count}
      </button>
    );
  }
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
    <script src="./index.jsx" type="module"></script>
  </body>
</html>
```

> Unlike React, Lowland.js prioritizes both function and class components when developing features to satisfy both the *Functional Tribe* and the *OOP Clan*. 

## Types package

What types package?

## CLI Commands

`npx lowland dev`
> Start the local dev server with WebSocket live-reload.

`npx lowland build`
> Compile JSX and bundle assets into `dist/` for production.

> **NOTE:** The default build script (`npx lowland build` above) performs **no bundling** and rebuilds **all files** regardless of whether they have changed. The default dev server (`npx lowland dev` above) uses this build script to build all the files on every change. If you are doing something bigger than just a handful of files, consider using the Vite plugin described below to be more efficient.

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
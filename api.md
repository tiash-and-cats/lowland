# Lowland.js API Reference

Lowland.js is a lightweight, zero-virtual-DOM micro-framework for building reactive Web Components using JSX and JavaScript Proxies.

## Core Object (`Lowland`)

Import the default `Lowland` export to interact with core framework utilities or configure global behavior.

### `Lowland.e(tag, attr, ...children)`
The JSX pragma function called automatically by the Babel compilation step.
- **`tag`**: String (`"div"`, `"span"`), custom element tag, or `Lowland.FRAG`.
- **`attr`**: Object containing attributes and event listeners (event listeners must start with `on`, e.g., `onclick`).
- **`...children`**: Child elements, text nodes, or arrays of elements.
- **Returns**: A native `HTMLElement` or `DocumentFragment`.

### `Lowland.FRAG`
A symbol representing a document fragment container, used under the hood for JSX fragments (`<> ... </>`).

### `Lowland.create(component)`
Wraps a function or class component into a native Web Component (`HTMLElement`).
- **`component`**: A function component `(props, state, ctx)` or a class component with a `constructor(props, ctx)` and a `render()` method.
- **Returns**: A custom element class ready to be registered via `customElements.define("tag-name", ...)`

### `Lowland.NO_WARN_USE_WEIRD`
- **Type**: `boolean` (default: `false`)
- **Description**: Set to `true` to suppress console warnings when using function-specific context helpers inside classes (like `ctx.fields`) or class-specific helpers inside functions (like `ctx.once`).

## Component Context (`ctx`)

Passed as the final argument to function components and the second argument to class constructors (`(props, ctx)`).

### `ctx.element`
- **Type**: `HTMLElement`
- **Description**: A direct reference to the host custom element instance in the DOM.

### `ctx.children`
- **Type**: Array of `HTMLElement`
- **Description**: An array capturing the direct child nodes passed into the custom element upon initialization.

### `ctx.once(fn)`
- **Parameters**: `fn` (Function)
- **Description**: Executes the provided function only once during the component's initial connection lifecycle. Useful for setting up initial state in function components (equivalent to `useEffect` with an empty dependency array).
- *Note: Primarily intended for function components.*

### `ctx.cleanup(fn)`
- **Parameters**: `fn` (Function)
- **Description**: Executes the provided function when the element is removed from the DOM.
- *Note: Primarily intended for function components.*

### `ctx.shadow(mode = "open")`
- **Parameters**: `mode` (String: `"open"` or `"closed"`)
- **Description**: Attaches a `ShadowRoot` to the host element and redirects all subsequent render outputs to encapsulate styles and markup.

### `ctx.fields(obj, key, value)`
- **Parameters**: 
  - `obj`: Target object (usually `this` inside a class constructor).
  - `key`: String property name or an object dictionary of multiple key-value pairs.
  - `value`: Initial value for the field.
- **Description**: Defines reactive property getters and setters on the target object. Mutating any field automatically triggers a component re-render.
- *Note: Primarily intended for class components.*

## Reactivity and lifecycle

### Function components
- **Signature**: `(props, state, ctx)`
- **State Management**: The `state` parameter is a reactive `Proxy`. Mutating any property on `state` (e.g., `state.count++`) automatically queues a re-render.
- **Props & Attributes**: `props` is a dictionary of the element's current HTML attributes, automatically updated via `MutationObserver` when attributes change.
- **Lifecycle**: Use `ctx.once` to run a function only once during initialization, and `ctx.cleanup` to register a function as the cleanup function.

### Class components
- **Signature**: Constructor takes `(props, ctx)`. Requires a `render()` method.
- **State Management**: Uses `ctx.fields(this, { ... })` to declare reactive instance properties. Assigning new values to these properties triggers `render()`.
- **Lifecycle Methods**: Native Web Component callbacks (`connectedCallback`, `disconnectedCallback`, `attributeChangedCallback`) are handled automatically by the framework wrapper.
- **Lifecycle**: Write initialization in the constructor instead of `ctx.once`, and the `cleanup` method of the class is automatically registered as the cleanup function if present.
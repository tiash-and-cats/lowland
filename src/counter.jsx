import { Lowland } from "lowland";

function Counter(props, state) {
  return (
    <button onclick={() => state.count = (state.count || 0) + 1}>
      Count: {state.count || 0}
    </button>
  );
}

customElements.define(
  "x-counter",
  Lowland.makeWebComponent(Counter)
);
import Lowland from "@tiash-and-cats/lowland";

function Counter(props, state) {
  return (
    <>
      <p>The count is: {state.count || 0}</p>
      <button onclick={() => state.count = (state.count || 0) + 1}>
        Le count: {state.count || 0}
      </button>
    </>
  );
}

customElements.define("x-counter", Lowland.create(Counter));
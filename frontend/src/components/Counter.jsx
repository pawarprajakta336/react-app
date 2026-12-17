import { useState } from "react";

function Counter() {

  const [count, setCount] = useState(0);

  return (
    <div className="counter-section">

      <h2>Counter Example</h2>

      <div className="counter-value">
        {count}
      </div>

      <div className="counter-actions">

        <button
          className="btn btn-primary"
          onClick={() => setCount(count + 1)}
        >
          + Increment
        </button>

        <button
          className="btn btn-secondary"
          onClick={() => setCount(count - 1)}
        >
          - Decrement
        </button>

        <button
          className="btn btn-outline"
          onClick={() => setCount(0)}
        >
          Reset
        </button>

      </div>

    </div>
  );
}

export default Counter;
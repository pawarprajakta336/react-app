import { useState, useEffect } from "react";

function Timer() {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setSeconds((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  return (
    <div className="timer-card">
      <h2>Timer</h2>
      <h1>{seconds} Seconds</h1>
    </div>
  );
}

export default Timer;
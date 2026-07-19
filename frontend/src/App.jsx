import { useEffect, useState } from "react";
import "./App.css";

function App() {
  const [apiStatus, setApiStatus] = useState("Checking...");
  const [error, setError] = useState("");

  useEffect(() => {
    async function checkApiHealth() {
      try {
        const response = await fetch("http://localhost:5000/api/health");

        if (!response.ok) {
          throw new Error(`API returned status ${response.status}`);
        }

        const data = await response.json();

        setApiStatus(data.status);
      } catch (err) {
        console.error("Health check failed:", err);
        setApiStatus("Unavailable");
        setError("Unable to connect to the TalentLens API.");
      }
    }

    checkApiHealth();
  }, []);

  return (
    <main className="app">
      <section className="hero">
        <p className="eyebrow">AI-assisted candidate screening</p>

        <h1>TalentLens</h1>

        <p className="description">
          Evaluate candidates consistently using configurable hiring criteria,
          resume analysis, and explainable qualification scores.
        </p>

        <div className="status-card">
          <span>Backend status</span>

          <strong
            className={apiStatus === "UP" ? "status-online" : "status-offline"}
          >
            {apiStatus}
          </strong>
        </div>

        {error && <p className="error-message">{error}</p>}
      </section>
    </main>
  );
}

export default App;

import { useState } from "react";
import axios from "axios";
import UploadZone from "./components/UploadZone";
import ResultCard from "./components/ResultCard";
import "./App.css";

function App() {
  const [image, setImage] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleImageSelect = (file) => {
    setImage(file);
    setResult(null);
    setError(null);
  };

  const handleAnalyze = async () => {
    if (!image) return;

    const formData = new FormData();
    formData.append("image", image);

    setLoading(true);
    setError(null);

    try {
      const response = await axios.post(
        "http://localhost:5000/predict",
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );
      setResult(response.data);
    } catch (err) {
      setError("Prediction failed. Make sure the Flask server is running!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">
      <header className="header">
        <div className="logo">🌿 FreshScan</div>
        <h1>Food Freshness Detector</h1>
        <p className="subtitle">Upload a food photo and let AI detect its freshness</p>
      </header>

      <main className="main">
        <UploadZone onImageSelect={handleImageSelect} />

        <button
          className="analyze-btn"
          onClick={handleAnalyze}
          disabled={!image || loading}
        >
          {loading ? "Analyzing..." : "Analyze Freshness"}
        </button>

        {error && <div className="error-box">{error}</div>}

        {loading && (
          <div className="loading">
            <div className="spinner" />
            <p>Running through the model...</p>
          </div>
        )}

        <ResultCard result={result} />
      </main>
    </div>
  );
}

export default App;
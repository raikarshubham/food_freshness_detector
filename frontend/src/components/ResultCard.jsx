function ResultCard({ result }) {
  if (!result) return null;

  const isFresh = result.label.startsWith("fresh");
  const confidence = (result.confidence * 100).toFixed(1);
  const label = result.label.replace(/_/g, " ").toUpperCase();

  const getMeterColor = (conf) => {
    if (conf >= 90) return { color: "#2ecc71", text: "Very High" };
    if (conf >= 75) return { color: "#f1c40f", text: "High" };
    if (conf >= 60) return { color: "#e67e22", text: "Moderate" };
    return { color: "#e74c3c", text: "Low" };
  };

  const meter = getMeterColor(parseFloat(confidence));

  // Get top 3 predictions sorted by confidence
  const top3 = Object.entries(result.all_predictions)
    .map(([name, conf]) => ({ name, conf }))
    .sort((a, b) => b.conf - a.conf)
    .slice(0, 3);

  return (
    <div className={`result-card ${isFresh ? "fresh" : "stale"}`}>

      {/* Header */}
      <div className="result-header">
        <span className="result-icon">{isFresh ? "✅" : "❌"}</span>
        <div>
          <p className="result-status">{isFresh ? "Fresh" : "Stale"}</p>
          <p className="result-label">{label}</p>
        </div>
      </div>

      <div className="result-divider" />

      {/* Confidence Meter */}
      <div className="meter-section">
        <div className="meter-header">
          <span className="meter-title">Confidence</span>
          <span
            className="meter-badge"
            style={{
              background: meter.color + "22",
              color: meter.color,
              border: `1px solid ${meter.color}`
            }}
          >
            {meter.text}
          </span>
        </div>

        <div className="meter-track">
          <div
            className="meter-fill"
            style={{
              width: `${confidence}%`,
              background: `linear-gradient(90deg, ${meter.color}88, ${meter.color})`,
            }}
          />
        </div>

        <div className="meter-labels">
          <span>0%</span>
          <span style={{ color: meter.color, fontWeight: 600 }}>{confidence}%</span>
          <span>100%</span>
        </div>

        <div className="meter-zones">
          <span style={{ color: "#e74c3c" }}>Low</span>
          <span style={{ color: "#e67e22" }}>Moderate</span>
          <span style={{ color: "#f1c40f" }}>High</span>
          <span style={{ color: "#2ecc71" }}>Very High</span>
        </div>
      </div>

      <div className="result-divider" style={{ marginTop: 16 }} />

      {/* Top 3 Predictions */}
      <div className="top3-section">
        <p className="meter-title" style={{ marginBottom: 12 }}>Top 3 Predictions</p>
        {top3.map((item, index) => {
          const itemConf = (item.conf * 100).toFixed(1);
          const itemFresh = item.name.startsWith("fresh");
          const itemColor = index === 0 ? meter.color : "#4a4845";
          return (
            <div key={item.name} className="top3-item">
              <div className="top3-left">
                <span className="top3-rank">#{index + 1}</span>
                <span className="top3-icon">{itemFresh ? "🟢" : "🔴"}</span>
                <span className="top3-name">
                  {item.name.replace(/_/g, " ")}
                </span>
              </div>
              <div className="top3-right">
                <div className="top3-bar-track">
                  <div
                    className="top3-bar-fill"
                    style={{
                      width: `${itemConf}%`,
                      background: itemColor
                    }}
                  />
                </div>
                <span className="top3-conf" style={{ color: itemColor }}>
                  {itemConf}%
                </span>
              </div>
            </div>
          );
        })}
      </div>

    </div>
  );
}

export default ResultCard;
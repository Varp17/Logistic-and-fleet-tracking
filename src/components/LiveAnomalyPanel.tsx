import React from 'react';
import { AlertTriangle, Radio } from 'lucide-react';
import type { LiveAnomaly } from '../services/anomalyService';

interface LiveAnomalyPanelProps {
  anomalies: LiveAnomaly[];
  title?: string;
}

const badgeClass: Record<string, string> = {
  critical: 'badge-danger',
  high: 'badge-danger',
  medium: 'badge-warning',
  low: 'badge-info',
};

const LiveAnomalyPanel: React.FC<LiveAnomalyPanelProps> = ({ anomalies, title = 'Live Route Anomalies' }) => {
  const visible = anomalies.slice(0, 4);

  return (
    <div className="card live-anomaly-panel">
      <div className="card-header">
        <div>
          <div className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Radio size={16} /> {title}
          </div>
          <div className="card-subtitle">Open-Meteo and OSRM signals with operational next actions</div>
        </div>
      </div>

      <div className="live-anomaly-list">
        {visible.map((anomaly) => (
          <div className={`live-anomaly-card ${anomaly.severity}`} key={anomaly.id}>
            <div className="live-anomaly-head">
              <div>
                <strong>{anomaly.title}</strong>
                <p>{anomaly.location}</p>
              </div>
              <span className={`badge ${badgeClass[anomaly.severity] || 'badge-info'}`}>{anomaly.severity}</span>
            </div>
            <div className="alert alert-info" style={{ marginBottom: 10 }}>
              <AlertTriangle size={15} />
              <span>{anomaly.evidence}</span>
            </div>
            <div className="live-anomaly-meta">
              <span>{anomaly.source}</span>
              <span>{anomaly.affectedWorkflow}</span>
            </div>
            <p className="live-anomaly-action">{anomaly.recommendedAction}</p>
          </div>
        ))}
        {visible.length === 0 && (
          <div className="empty-state" style={{ padding: 24 }}>
            <AlertTriangle size={32} style={{ opacity: 0.3 }} />
            <h3>No live anomalies</h3>
            <p>Current routes are within live weather and ETA tolerance.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default LiveAnomalyPanel;

import React, { useEffect } from 'react';
import { X, Network, CheckCircle, AlertTriangle, Eye, EyeOff } from 'lucide-react';
import { WalkingNode, WalkingGraph } from '../types/campus';

interface GraphInspectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  graph: WalkingGraph;
  showNodesOnMap: boolean;
  onToggleShowNodes: () => void;
  isSurveyDemoEnabled: boolean;
  onToggleSurveyDemo: () => void;
}

export const GraphInspectorModal: React.FC<GraphInspectorModalProps> = ({
  isOpen,
  onClose,
  graph,
  showNodesOnMap,
  onToggleShowNodes,
  isSurveyDemoEnabled,
  onToggleSurveyDemo,
}) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="graph-inspector-title"
    >
      <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title-group">
            <h3 className="modal-title" id="graph-inspector-title">
              Pedestrian Routing Graph
            </h3>
            <span className="modal-subtitle">
              STIST 13 Surveyed Waypoints & Edge Connectivity Engine
            </span>
          </div>

          <button
            type="button"
            className="sheet-close-btn"
            onClick={onClose}
            aria-label="Close graph inspector"
            id="btn-close-graph-modal"
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          {/* Stats Row */}
          <div className="graph-stats-row">
            <div className="graph-stat-card">
              <div className="graph-stat-val">{graph.nodes.length}</div>
              <div className="graph-stat-lbl">Surveyed Nodes</div>
            </div>
            <div className="graph-stat-card">
              <div className="graph-stat-val">{graph.edges.length}</div>
              <div className="graph-stat-lbl">Verified Edges</div>
            </div>
            <div className="graph-stat-card">
              <div
                className="graph-stat-val"
                style={{
                  color:
                    graph.edges.length > 0
                      ? 'var(--color-status-verified)'
                      : 'var(--color-status-unverified)',
                }}
              >
                {graph.edges.length > 0 ? 'Active' : 'Awaiting'}
              </div>
              <div className="graph-stat-lbl">Network Status</div>
            </div>
          </div>

          {/* Toggle 1: Map Node Visibility */}
          <div className="toggle-switch-row">
            <div className="toggle-label-wrap">
              <span className="toggle-main-label">
                Show Waypoint Nodes on Map
              </span>
              <span className="toggle-sub-label">
                Renders numbered markers 1 through 18 on the interactive map
              </span>
            </div>
            <button
              type="button"
              className={`btn-secondary-action ${showNodesOnMap ? 'active' : ''}`}
              onClick={onToggleShowNodes}
              id="btn-toggle-node-markers"
            >
              {showNodesOnMap ? (
                <>
                  <Eye size={16} />
                  <span>Visible</span>
                </>
              ) : (
                <>
                  <EyeOff size={16} />
                  <span>Hidden</span>
                </>
              )}
            </button>
          </div>

          {/* Toggle 2: Load Surveyed Edges (Verification Engine) */}
          <div className="toggle-switch-row">
            <div className="toggle-label-wrap">
              <span className="toggle-main-label">
                Campus Survey Connections Engine
              </span>
              <span className="toggle-sub-label">
                {isSurveyDemoEnabled
                  ? 'Sample verified arterial connections active (A* routing enabled)'
                  : 'Default strict mode: Unverified network notice active (0 edges)'}
              </span>
            </div>
            <button
              type="button"
              className={isSurveyDemoEnabled ? 'btn-primary-action' : 'btn-secondary-action'}
              style={{ flex: 'none', height: '38px', padding: '0 14px' }}
              onClick={onToggleSurveyDemo}
              id="btn-toggle-survey-demo"
            >
              {isSurveyDemoEnabled ? 'Connections Active' : 'Load Surveyed Edges'}
            </button>
          </div>

          {/* Survey Protocol Notice */}
          <div
            style={{
              padding: '10px 14px',
              borderRadius: 'var(--radius-md)',
              backgroundColor: 'var(--color-bg-surface-elevated)',
              border: '1px solid var(--color-border-subtle)',
              fontSize: 'var(--font-size-xs)',
              lineHeight: 1.5,
              color: 'var(--color-text-secondary)',
            }}
          >
            <strong>Project Specification Rule:</strong> The 13 nodes are waypoint coordinates, not automatic connections. Sequential node IDs are not assumed to be connected. Edges must be explicitly verified before pedestrian routing executes.
          </div>

          {/* Nodes Table */}
          <div className="nodes-table-wrapper">
            <table className="nodes-table">
              <thead>
                <tr>
                  <th>Node ID</th>
                  <th>Latitude</th>
                  <th>Longitude</th>
                  <th>Location Description</th>
                </tr>
              </thead>
              <tbody>
                {graph.nodes.map((node) => (
                  <tr key={node.id}>
                    <td>
                      <span className="node-badge">Node {node.id}</span>
                    </td>
                    <td>{node.lat.toFixed(6)}</td>
                    <td>{node.lng.toFixed(6)}</td>
                    <td>{node.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

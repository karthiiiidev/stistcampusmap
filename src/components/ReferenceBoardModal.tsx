import React, { useEffect } from 'react';
import { X, Image as ImageIcon, Info } from 'lucide-react';

interface ReferenceBoardModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ReferenceBoardModal: React.FC<ReferenceBoardModalProps> = ({
  isOpen,
  onClose,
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
      aria-labelledby="reference-board-title"
    >
      <div
        className="modal-dialog"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: '720px' }}
      >
        <div className="modal-header">
          <div className="modal-title-group">
            <h3 className="modal-title" id="reference-board-title">
              Campus Board Reference
            </h3>
            <span className="modal-subtitle">
              STIST Illustration Board Reference Material
            </span>
          </div>

          <button
            type="button"
            className="sheet-close-btn"
            onClick={onClose}
            aria-label="Close reference image"
            id="btn-close-reference-board"
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <div className="reference-notice-box">
            <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
              <Info size={16} style={{ color: 'var(--color-accent-primary)', flexShrink: 0, marginTop: '2px' }} />
              <div>
                <strong>Geospatial Notice:</strong> In accordance with project engineering specifications, this campus-board illustration serves exclusively as visual reference material. Real navigation, coordinates, and routes are calculated against actual geographic coordinates and satellite imagery.
              </div>
            </div>
          </div>

          <img
            src="/campus-board.jpg"
            alt="STIST Campus Board Illustration"
            className="reference-board-img"
          />
        </div>
      </div>
    </div>
  );
};

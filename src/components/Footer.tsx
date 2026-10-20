import React from 'react';

interface FooterProps {
  isSheetOpen?: boolean;
}

export const Footer: React.FC<FooterProps> = ({ isSheetOpen = false }) => {
  return (
    <footer
      className={`app-footer-bar ${isSheetOpen ? 'sheet-active' : ''}`}
      role="contentinfo"
      aria-label="Application footer and credits"
    >
      <div className="footer-left-content">
        <span className="footer-institution-badge">STIST</span>
        <span className="footer-institution-name">St. Thomas Institute for Science and Technology</span>
      </div>

      <div className="footer-right-content">
        <span className="footer-credit-text">
          Built by{' '}
          <a
            href="https://karthiiiidev.vercel.app"
            target="_blank"
            rel="noopener noreferrer"
            className="footer-developer-link"
            id="developer-portfolio-link"
            title="Visit developer portfolio"
          >
            karthiiii.dev
          </a>
        </span>
      </div>
    </footer>
  );
};

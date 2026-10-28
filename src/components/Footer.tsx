import React from 'react';
import { Link } from 'react-router-dom';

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
        <Link
          to="/about"
          className="footer-about-link"
          id="footer-about-link"
          title="About STIST Campus Map"
          aria-label="About STIST Campus Map"
        >
          About
        </Link>
        <span className="footer-credit-text" aria-label="Developer credit">
          {' '}· Built by{' '}
          <a
            href="https://karthiiiidev.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
            className="footer-developer-link"
            id="developer-portfolio-link"
            title="Visit karthiiii.dev developer portfolio"
          >
            karthiiii.dev
          </a>
        </span>
      </div>
    </footer>
  );
};

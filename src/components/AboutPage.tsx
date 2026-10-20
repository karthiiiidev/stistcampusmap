import React from 'react';
import { Link } from 'react-router-dom';
import '../styles/about.css';

export const AboutPage: React.FC = () => {
  return (
    <main className="about-page" id="about-stist-campus-map">
      <div className="about-container">
        {/* Back to map link */}
        <nav className="about-nav" aria-label="Site navigation">
          <Link to="/" className="about-back-link" aria-label="Return to the interactive campus map">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <polyline points="15 18 9 12 15 6" />
            </svg>
            Back to Map
          </Link>
        </nav>

        {/* Primary heading — one per page */}
        <header className="about-header">
          <div className="about-badge">CAMPUS NAVIGATION</div>
          <h1 className="about-title">STIST Campus Map</h1>
          <p className="about-subtitle">
            Campus navigation for St.&nbsp;Thomas Institute for Science and Technology
          </p>
        </header>

        {/* What is STIST Campus Map */}
        <section className="about-section" aria-labelledby="what-is-heading">
          <h2 id="what-is-heading" className="about-section-heading">What is STIST Campus Map?</h2>
          <p className="about-body">
            STIST Campus Map is an independent, interactive web application for exploring the campus of{' '}
            <strong>St.&nbsp;Thomas Institute for Science and Technology (STIST)</strong> in{' '}
            Kazhakootam, Thiruvananthapuram (Trivandrum), Kerala, India. It provides a searchable
            directory of campus buildings, labs, sports facilities, and student destinations, along
            with map-based walking navigation. It is not an official product of the institution.
          </p>
        </section>

        {/* Institution info */}
        <section className="about-section" aria-labelledby="institution-heading">
          <h2 id="institution-heading" className="about-section-heading">About the Institution</h2>
          <dl className="about-dl">
            <dt>Institution</dt>
            <dd>St.&nbsp;Thomas Institute for Science and Technology</dd>
            <dt>Abbreviation</dt>
            <dd>STIST</dd>
            <dt>Location</dt>
            <dd>Kazhakootam, Thiruvananthapuram, Kerala, India</dd>
          </dl>
        </section>

        {/* How to use */}
        <section className="about-section" aria-labelledby="how-to-use-heading">
          <h2 id="how-to-use-heading" className="about-section-heading">How to Use the Map</h2>
          <ul className="about-list">
            <li>
              <strong>Search a destination:</strong> Tap the search bar at the top of the map and
              type a building name, department, room, or facility. Select a result to pan the map
              to that location.
            </li>
            <li>
              <strong>View location details:</strong> Select any marker on the map or a search
              result to open its detail panel, which shows a description and a{' '}
              <em>Get Directions</em> button.
            </li>
            <li>
              <strong>Get walking directions:</strong> Press <em>Get Directions</em> on any
              location. The map calculates a walking route from your current GPS position to the
              destination using surveyed campus paths. If GPS is unavailable, you can also start
              from the campus Main Gate.
            </li>
            <li>
              <strong>Use GPS:</strong> Tap the crosshair button on the right-hand control strip
              to locate yourself on the map. Your browser will ask for location permission — the
              app only requests GPS when you explicitly tap that button.
            </li>
            <li>
              <strong>Switch map layers:</strong> The vertical Satellite / Dark toggle on the
              right side switches between Esri World Imagery (satellite) and CARTO Dark Matter
              (dark mode).
            </li>
            <li>
              <strong>Zoom and recenter:</strong> Use the + / − buttons to zoom, and the compass
              button to recenter the view on the STIST campus.
            </li>
          </ul>
        </section>

        {/* Mapped locations */}
        <section className="about-section" aria-labelledby="locations-heading">
          <h2 id="locations-heading" className="about-section-heading">Campus Locations Covered</h2>
          <p className="about-body">
            The following locations have verified GPS coordinates and appear as markers on the map:
          </p>
          <ul className="about-location-list">
            <li>Block A — Administrative Block (Principal's Room, College Office, Examination Cell)</li>
            <li>Block D — Department Block (CSE Department, CSE Labs, HOD Room, Faculty Rooms, Classrooms)</li>
            <li>Workshop Block</li>
            <li>Main Gate</li>
            <li>College Ground</li>
            <li>Basketball Court</li>
            <li>Badminton Court</li>
            <li>Canteen</li>
            <li>Main Pond</li>
            <li>Kuppi Veedu (Bottle House)</li>
            <li>Staff Parking Area</li>
            <li>Student Parking Area</li>
            <li>General Parking Area</li>
            <li>Casting Yard</li>
            <li>Swing and Bench</li>
          </ul>
          <p className="about-body about-note">
            The following locations are searchable but their precise GPS coordinates are pending
            field survey: Central Library, First-Year Department, CSE Cafeteria, and Vending Machine.
            Navigation for indoor rooms (such as the Principal's Room or CSE Department) routes to
            the entrance of the parent building.
          </p>
        </section>

        {/* FAQ — GEO optimized */}
        <section className="about-section" aria-labelledby="faq-heading">
          <h2 id="faq-heading" className="about-section-heading">Frequently Asked Questions</h2>
          <dl className="about-faq">
            <dt>Which institution does STIST Campus Map cover?</dt>
            <dd>St.&nbsp;Thomas Institute for Science and Technology (STIST), located at Kazhakootam in Thiruvananthapuram, Kerala, India.</dd>

            <dt>How do I find a specific building or room?</dt>
            <dd>Use the search bar at the top of the map. Type any building name, department, room number, or destination alias. Results appear instantly as you type.</dd>

            <dt>Does the app provide GPS-based walking directions?</dt>
            <dd>Yes — for destinations with verified coordinates. The app uses a surveyed pedestrian path graph. It does not fabricate routes through buildings or across unmapped terrain. For destinations that are awaiting survey coordinates, navigation routes to the nearest verified location.</dd>

            <dt>Does the app store my GPS location?</dt>
            <dd>No. Location data is used only within your browser session to show your position on the map and calculate directions. No location history is transmitted or stored.</dd>

            <dt>Is this the official STIST website or app?</dt>
            <dd>No. STIST Campus Map is an independent campus-navigation project. It is not operated by or officially affiliated with St.&nbsp;Thomas Institute for Science and Technology.</dd>

            <dt>Who built STIST Campus Map?</dt>
            <dd>
              The application was designed and developed by{' '}
              <a
                href="https://karthiiiidev.vercel.app"
                target="_blank"
                rel="noopener noreferrer"
                className="about-link"
              >
                karthiiii.dev
              </a>.
            </dd>
          </dl>
        </section>

        {/* Developer credit */}
        <footer className="about-footer" role="contentinfo">
          <p className="about-footer-text">
            STIST Campus Map is built by{' '}
            <a
              href="https://karthiiiidev.vercel.app"
              target="_blank"
              rel="noopener noreferrer"
              className="about-link about-link--brand"
              id="about-developer-link"
            >
              karthiiii.dev
            </a>
            . View the{' '}
            <Link to="/" className="about-link">
              interactive campus map
            </Link>
            .
          </p>
        </footer>
      </div>
    </main>
  );
};

export default AboutPage;

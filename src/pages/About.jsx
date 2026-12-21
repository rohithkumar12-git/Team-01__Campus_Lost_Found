import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, RotateCcw } from 'lucide-react';
import { resetStorage } from '../services/storage';

function About() {
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetMessage, setResetMessage] = useState('');

  const handleReset = () => {
    resetStorage();
    setConfirmReset(false);
    setResetMessage('Sample dataset restored in local storage.');
  };

  return (
    <div className="page-container">
      <h1>About &amp; Help</h1>
      <p className="page-subtitle">
        Campus Lost &amp; Found is a student-built platform to help recover
        misplaced belongings on campus.
      </p>

      <div className="info-box">
        <h2>How It Works</h2>
        <ul className="info-list">
          <li>
            <strong>Lost something?</strong> Check the{' '}
            <Link to="/browse">Browse Items</Link> page first to see if someone
            already reported it, or submit a{' '}
            <Link to="/report-lost">Lost Item</Link> report.
          </li>
          <li>
            <strong>Found something?</strong> Submit a{' '}
            <Link to="/report-found">Found Item</Link> report with the location
            and a way for the owner to contact you.
          </li>
          <li>
            <strong>Returning an item:</strong> Meet in a public campus area or
            leave valuable items (like ID cards or laptops) with Campus Security
            or the Student Help Desk. Once returned, open the item page and
            click <strong>Mark as Claimed / Returned</strong>.
          </li>
        </ul>
      </div>

      <div className="info-box">
        <h2>Data &amp; Privacy</h2>
        <p>
          All reports in this application are stored locally in your browser
          using <code>localStorage</code>. No data is sent to an external
          server, and your submitted reports persist across page reloads.
        </p>

        {resetMessage && (
          <div className="notice-banner notice-success" role="status">
            <CheckCircle2 size={18} aria-hidden="true" />
            <span>{resetMessage}</span>
          </div>
        )}

        <div className="info-actions">
          {confirmReset ? (
            <>
              <span className="confirm-text">
                Replace all saved items with the default sample dataset?
              </span>
              <button type="button" className="btn-danger" onClick={handleReset}>
                Confirm Reset
              </button>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setConfirmReset(false)}
              >
                Cancel
              </button>
            </>
          ) : (
            <button
              type="button"
              className="btn-secondary btn-with-icon"
              onClick={() => {
                setResetMessage('');
                setConfirmReset(true);
              }}
            >
              <RotateCcw size={15} aria-hidden="true" />
              <span>Reset Sample Data</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default About;

import { Link } from 'react-router-dom';

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <p>Campus Lost &amp; Found — Helping students recover belongings</p>
        <p>
          Need help? Visit the <Link to="/about">About / Help</Link> page.
        </p>
      </div>
    </footer>
  );
}

export default Footer;

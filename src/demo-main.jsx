import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import './real/real.css';
import './premium/premium.css';
import './premium/passport.css';
import './premium/assessment.css';
import './premium/career.css';
import './premium/demo-light.css';
import './real/demo.css';

// In-page landing anchors must not overwrite the HashRouter route.
document.addEventListener('click', event => {
  const anchor = event.target.closest?.('a[href^="#"]:not([href^="#/"])');
  if (!anchor) return;
  const element = document.getElementById(anchor.getAttribute('href').slice(1));
  if(element) {event.preventDefault();element.scrollIntoView({behavior:'smooth'});}
});

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <div className="demo-sandbox-banner" role="status">
      <span><strong>DEMO SANDBOX</strong> · Fictional records and simulated actions only. No real account or payment requests.</span>
      <a href="./index.html">Exit demo →</a>
    </div>
    <App />
  </React.StrictMode>
);

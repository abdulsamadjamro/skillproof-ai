import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './real/RealApp';
import './real/real.css';
import './index.css';
import './premium/premium.css';
import './premium/passport.css';
import './premium/assessment.css';
import './premium/career.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

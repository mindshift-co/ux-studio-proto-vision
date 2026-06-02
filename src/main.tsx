import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { ThemeProvider } from '@ui5/webcomponents-react';
import '@ui5/webcomponents-react/dist/Assets.js';
import '@ui5/webcomponents-icons/dist/AllIcons.js';
import App from './App';
import PasswordGate from './components/PasswordGate/PasswordGate';
import './theme/horizon-tokens.css';
import './theme/reactflow-horizon.css';

const isProd = import.meta.env.PROD;

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ThemeProvider>
      <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '')}>
        {isProd ? (
          <PasswordGate>
            <App />
          </PasswordGate>
        ) : (
          <App />
        )}
      </BrowserRouter>
    </ThemeProvider>
  </React.StrictMode>,
);

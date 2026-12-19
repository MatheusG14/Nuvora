import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/tokens.css';
import './styles/base.css';
import './App.css';
import App from './app/App';

const rootEl = document.getElementById('root');
if (!rootEl) throw new Error('Elemento #root não encontrado');

const loader = document.getElementById('root-loader');
if (loader) loader.remove();

createRoot(rootEl).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles/index.css';

const raiz = document.getElementById('root');
if (!raiz) {
  throw new Error('No se encuentra el elemento raíz #root');
}

createRoot(raiz).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { AppStateProvider } from './state/AppStateContext';
import './styles/index.css';

const raiz = document.getElementById('root');
if (!raiz) {
  throw new Error('No se encuentra el elemento raíz #root');
}

createRoot(raiz).render(
  <StrictMode>
    <AppStateProvider>
      <App />
    </AppStateProvider>
  </StrictMode>,
);
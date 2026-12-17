import './lib/megaAb1000';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './fonts';
import '@cb/ui/styles';
import './light-island.css';
import './styles.css';
import { App } from './App';
import { testumgebung } from './lib/variante';

if (testumgebung) document.documentElement.dataset.variante = 'yourcompany';

const container = document.getElementById('root');
if (!container) throw new Error('#root fehlt in index.html');

createRoot(container).render(
  <StrictMode>
    <App />
  </StrictMode>
);

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/inter';
import '@fontsource/grand-hotel';
import './styles/base.css';
import './styles/phone.css';
import './styles/sheets.css';
import './styles/tiktok.css';
import './styles/instagram.css';
import './styles/facebook.css';
import './styles/os.css';
import './styles/modals.css';
import './styles/social.css';
import App from './App';
import { useGame } from './game/store';

if (import.meta.env.DEV) {
  (window as unknown as { __doom: typeof useGame }).__doom = useGame;
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

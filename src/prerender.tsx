// Utilisé seulement au build (vite.config.ts) pour écrire la page de l'atelier dans le HTML.
import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import { AppContent, loadReservation } from './App';

export const render = async () => {
  await loadReservation();
  return renderToString(
    <StrictMode>
      <StaticRouter location="/atelier-bouquet">
        <AppContent />
      </StaticRouter>
    </StrictMode>
  );
};

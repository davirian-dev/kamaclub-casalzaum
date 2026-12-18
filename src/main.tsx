import React from 'react';
import ReactDOM from 'react-dom/client';
import { AgeGate, hasValidAgeConfirmation } from './components/AgeGate';
import './index.css';

// Gate +18 ANTES de carregar o app: sem confirmação válida (30 dias,
// neste aparelho), o conteúdo do app nem é baixado/renderizado — vale
// para /app direto, deep link, retorno do Mercado Pago e PWA instalado.
const root = ReactDOM.createRoot(document.getElementById('root')!);

async function startApp() {
  const { App } = await import('./App');
  root.render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
}

if (hasValidAgeConfirmation()) {
  void startApp();
} else {
  root.render(
    <React.StrictMode>
      <AgeGate onConfirm={() => void startApp()} />
    </React.StrictMode>
  );
}

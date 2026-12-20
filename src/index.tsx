import Royale from './Sites/Royale';
import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import './index.css';
import './genshin.css';
import { I18nProvider } from './i18n';
import AppShell from './components/AppShell';
import { getAccent } from './lib/accent';
import { applyTheme, getTheme } from './lib/theme';
import Home from './Sites/Home';
import Game from './Sites/Game';
import Multiplayer from './Sites/Multiplayer';
import AddFlow from './Sites/AddFlow';

export default function Routing() {
  return (
    <I18nProvider>
      <Router>
        <Routes>
          <Route element={<AppShell />}>
            <Route index element={<Home />} />
            <Route path="/singleplayer" element={<Game />} />
            <Route path="/multiplayer" element={<Multiplayer />} />
            <Route path="/royale" element={<Royale />} />
            <Route path="/addgame" element={<AddFlow key="game" mode="game" />} />
            <Route path="/addsong" element={<AddFlow key="song" mode="song" />} />
          </Route>
        </Routes>
      </Router>
    </I18nProvider>
  );
}

document.documentElement.dataset.accent = getAccent();
applyTheme(getTheme());

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Routing />
  </React.StrictMode>,
);

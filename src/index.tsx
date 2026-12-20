import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import './index.css';
import { I18nProvider } from './i18n';
import AppShell from './components/AppShell';
import Home from './Sites/Home';
import Game from './Sites/Game';
import Multiplayer from './Sites/Multiplayer';
import ApiForm from './Sites/ApiForm';
import AddSongNew from './Sites/AddSong_updated';

// shortcut: Semantic CSS stays until the last old screen is rebuilt, remove in step 2 point 7.
const styleLink = document.createElement('link');
styleLink.rel = 'stylesheet';
styleLink.href = 'https://cdn.jsdelivr.net/npm/semantic-ui/dist/semantic.min.css';
document.head.appendChild(styleLink);

export default function Routing() {
  return (
    <I18nProvider>
      <Router>
        <Routes>
          <Route element={<AppShell />}>
            <Route index element={<Home />} />
            <Route path="/singleplayer" element={<Game />} />
            <Route path="/multiplayer" element={<Multiplayer />} />
            <Route path="/addgame" element={<ApiForm />} />
            <Route path="/addsong" element={<AddSongNew />} />
          </Route>
        </Routes>
      </Router>
    </I18nProvider>
  );
}

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Routing />
  </React.StrictMode>,
);

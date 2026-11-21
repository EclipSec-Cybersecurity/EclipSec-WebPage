import { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/layout/Layout';
import { SkeletonCard } from './components/ui';

const Home = lazy(() => import('./pages/Home'));
const Services = lazy(() => import('./pages/Services'));
const About = lazy(() => import('./pages/About'));
const Contact = lazy(() => import('./pages/Contact'));
const CTF = lazy(() => import('./pages/CTF'));
const CTFLobby = lazy(() => import('./pages/CTFLobby'));
const CTFProfile = lazy(() => import('./pages/CTFProfile'));
const CTFChallengeCatalog = lazy(() => import('./pages/CTFChallengeCatalog'));
const CTFChallengeDetail = lazy(() => import('./pages/CTFChallengeDetail'));
const CTFChallengeRedirect = lazy(() => import('./pages/CTFChallengeRedirect'));
const CTFLeaderboard = lazy(() => import('./pages/CTFLeaderboard'));

function RouteSkeletonFallback() {
  return (
    <div className="min-h-screen container mx-auto px-4 py-12" role="status" aria-label="Cargando página">
      <SkeletonCard count={2} tone="corporate" />
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<RouteSkeletonFallback />}>
        <Routes>
          <Route path="/ctf" element={<CTF />} />
          <Route path="/ctf/lobby" element={<CTFLobby />} />
          <Route path="/ctf/challenges" element={<CTFChallengeCatalog />} />
          <Route path="/ctf/leaderboard" element={<CTFLeaderboard />} />
          <Route path="/ctf/challenges/:challengeId" element={<CTFChallengeDetail />} />
          <Route path="/ctf/challenge/:challengeId" element={<CTFChallengeRedirect />} />
          <Route path="/ctf/profile" element={<CTFProfile />} />
          <Route path="/ctf/profile/:username" element={<CTFProfile />} />

          <Route path="/ctf/dashboard" element={<Navigate to="/ctf/profile" replace />} />
          <Route path="/dashboard" element={<Navigate to="/ctf/profile" replace />} />
          <Route path="/perfil" element={<Navigate to="/ctf/profile" replace />} />
          <Route path="/profile" element={<Navigate to="/ctf/profile" replace />} />

          <Route path="/" element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="servicios" element={<Services />} />
            <Route path="nosotros" element={<About />} />
            <Route path="contacto" element={<Contact />} />
            <Route path="*" element={<Home />} />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;

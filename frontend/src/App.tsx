import { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";
import { Layout } from "./components/Layout";
import Home from "./pages/Home";
import Characters from "./pages/Characters";
import CharacterDetail from "./pages/CharacterDetail";
import DevilFruits from "./pages/DevilFruits";
import DevilFruitDetail from "./pages/DevilFruitDetail";
import Crews from "./pages/Crews";
import CrewDetail from "./pages/CrewDetail";
import Bounties from "./pages/Bounties";
import Sagas from "./pages/Sagas";
import Timeline from "./pages/Timeline";
import Haki from "./pages/Haki";
import Islands from "./pages/Islands";
import IslandDetail from "./pages/IslandDetail";
import Swords from "./pages/Swords";
import Races from "./pages/Races";
import Glossary from "./pages/Glossary";
import Gallery from "./pages/Gallery";
import Persona from "./pages/Persona";
import Showdown from "./pages/Showdown";
import CoverStories from "./pages/CoverStories";
import Logbook from "./pages/Logbook";
import Quiz from "./pages/Quiz";
import About from "./pages/About";
import Compare from "./pages/tools/Compare";
import RelationshipGraph from "./pages/tools/RelationshipGraph";
import TierForge from "./pages/tools/TierForge";
import CrewBuilder from "./pages/tools/CrewBuilder";
import PosterStudio from "./pages/tools/PosterStudio";
import NotFound from "./pages/NotFound";

// The 3D voyage pulls in three.js / R3F — load it lazily so the rest of the
// app (and a deep-link to any non-3D page) stays light.
const World = lazy(() => import("./pages/World"));

function RouteFallback() {
  return <div className="grid min-h-[60vh] place-items-center text-ink-faint">Hoisting the sails…</div>;
}

export default function App() {
  return (
    <Layout>
      <Suspense fallback={<RouteFallback />}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/characters" element={<Characters />} />
        <Route path="/characters/:slug" element={<CharacterDetail />} />
        <Route path="/devil-fruits" element={<DevilFruits />} />
        <Route path="/devil-fruits/:slug" element={<DevilFruitDetail />} />
        <Route path="/crews" element={<Crews />} />
        <Route path="/crews/:slug" element={<CrewDetail />} />
        <Route path="/bounties" element={<Bounties />} />
        <Route path="/sagas" element={<Sagas />} />
        <Route path="/timeline" element={<Timeline />} />
        <Route path="/haki" element={<Haki />} />
        <Route path="/islands" element={<Islands />} />
        <Route path="/islands/:slug" element={<IslandDetail />} />
        <Route path="/swords" element={<Swords />} />
        <Route path="/races" element={<Races />} />
        <Route path="/glossary" element={<Glossary />} />
        <Route path="/world" element={<World />} />
        <Route path="/gallery" element={<Gallery />} />
        <Route path="/persona" element={<Persona />} />
        <Route path="/showdown" element={<Showdown />} />
        <Route path="/cover-stories" element={<CoverStories />} />
        <Route path="/logbook" element={<Logbook />} />
        <Route path="/quiz" element={<Quiz />} />
        <Route path="/about" element={<About />} />
        <Route path="/tools/compare" element={<Compare />} />
        <Route path="/tools/graph" element={<RelationshipGraph />} />
        <Route path="/tools/tier" element={<TierForge />} />
        <Route path="/tools/crew" element={<CrewBuilder />} />
        <Route path="/tools/poster" element={<PosterStudio />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      </Suspense>
    </Layout>
  );
}

import { useCallback, useState } from 'react';
import { TasteQuestionnaire } from './features/onboarding/TasteQuestionnaire';
import { SplashIntro } from './features/intro/SplashIntro';
import { HomePage } from './pages/HomePage';
import type { TasteProfile } from './features/recommendations/tasteProfile';
import { markIntroSeen, shouldShowIntro } from './services/introSession';
import {
  clearTasteProfile,
  loadTasteProfile,
  saveTasteProfile,
} from './services/tasteProfileStorage';

function App() {
  const [isIntroVisible, setIsIntroVisible] = useState(shouldShowIntro);
  const [tasteProfile, setTasteProfile] = useState<TasteProfile | null>(
    loadTasteProfile,
  );

  const finishIntro = useCallback(() => {
    markIntroSeen();
    setIsIntroVisible(false);
  }, []);

  const completeTasteProfile = useCallback((profile: TasteProfile) => {
    saveTasteProfile(profile);
    setTasteProfile(profile);
  }, []);

  const redoTasteProfile = useCallback(() => {
    clearTasteProfile();
    setTasteProfile(null);
  }, []);

  return (
    <>
      {/* La página carga sus datos detrás de la intro; inert la aísla mientras tanto. */}
      <div inert={isIntroVisible}>
        {tasteProfile ? (
          <HomePage
            tasteProfile={tasteProfile}
            onRedoTasteProfile={redoTasteProfile}
          />
        ) : (
          <TasteQuestionnaire onComplete={completeTasteProfile} />
        )}
      </div>
      {isIntroVisible && <SplashIntro onFinish={finishIntro} />}
    </>
  );
}

export default App;

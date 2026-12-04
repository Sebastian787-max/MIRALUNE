import { useCallback, useState } from 'react';
import styles from './App.module.css';
import { StarfieldBackground } from './components/StarfieldBackground';
import { AmbientMoodProvider } from './context/AmbientMoodContext';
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
    <AmbientMoodProvider>
      <StarfieldBackground />
      <div
        className={`${styles.content} ${isIntroVisible ? styles.hidden : ''}`}
        inert={isIntroVisible}
      >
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
    </AmbientMoodProvider>
  );
}

export default App;

import { useCallback, useState } from 'react';
import styles from './App.module.css';
import { StarfieldBackground } from './components/StarfieldBackground';
import { AmbientMoodProvider } from './context/AmbientMoodContext';
import { SplashIntro } from './features/intro/SplashIntro';
import { HomePage } from './pages/HomePage';
import { markIntroSeen, shouldShowIntro } from './services/introSession';

function App() {
  const [isIntroVisible, setIsIntroVisible] = useState(shouldShowIntro);

  const finishIntro = useCallback(() => {
    markIntroSeen();
    setIsIntroVisible(false);
  }, []);

  return (
    <AmbientMoodProvider>
      <StarfieldBackground />
      <div
        className={`${styles.content} ${isIntroVisible ? styles.hidden : ''}`}
        inert={isIntroVisible}
      >
        <HomePage />
      </div>
      {isIntroVisible && <SplashIntro onFinish={finishIntro} />}
    </AmbientMoodProvider>
  );
}

export default App;

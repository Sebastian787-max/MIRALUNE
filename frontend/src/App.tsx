import { useCallback, useState } from 'react';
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
    <>
      {/* La página carga sus datos detrás de la intro; inert la aísla mientras tanto. */}
      <div inert={isIntroVisible}>
        <HomePage />
      </div>
      {isIntroVisible && <SplashIntro onFinish={finishIntro} />}
    </>
  );
}

export default App;

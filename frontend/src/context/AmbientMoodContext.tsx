import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { AmbientMood } from '../config/visualEffects';

interface AmbientMoodContextValue {
  mood: AmbientMood;
  setMood: (mood: AmbientMood) => void;
}

const AmbientMoodContext = createContext<AmbientMoodContextValue | null>(null);

export function AmbientMoodProvider({ children }: { children: ReactNode }) {
  const [mood, setMood] = useState<AmbientMood>('default');
  const value = useMemo(() => ({ mood, setMood }), [mood]);

  return (
    <AmbientMoodContext.Provider value={value}>
      {children}
    </AmbientMoodContext.Provider>
  );
}

export function useAmbientMood() {
  const context = useContext(AmbientMoodContext);
  if (!context) {
    throw new Error('useAmbientMood must be used within AmbientMoodProvider');
  }
  return context;
}

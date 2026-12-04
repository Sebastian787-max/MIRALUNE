import { useEffect, useState, type CSSProperties } from 'react';
import {
  DEFAULT_POSTER_GLOW,
  getPosterGlowColors,
} from '../../services/posterGlow';
import type { Series } from '../../services/seriesService';

type PosterGlowStyle = CSSProperties & {
  '--glow-1': string;
  '--glow-2': string;
};

export function usePosterGlow(series: Series | null): PosterGlowStyle {
  const [loaded, setLoaded] = useState({
    key: '',
    colors: DEFAULT_POSTER_GLOW,
  });
  const key = series ? `${series.source}:${series.id}` : '';

  useEffect(() => {
    let active = true;
    if (series) {
      void getPosterGlowColors(series).then((colors) => {
        if (active) setLoaded({ key, colors });
      });
    }

    return () => {
      active = false;
    };
  }, [series, key]);

  const colors = loaded.key === key ? loaded.colors : DEFAULT_POSTER_GLOW;

  return {
    '--glow-1': colors.first,
    '--glow-2': colors.second,
  };
}

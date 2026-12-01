import type { Genre } from '../../services/seriesService';
import styles from './GenreChips.module.css';

interface GenreChipsProps {
  genres: Genre[];
  selectedId: number | null;
  onChange: (genreId: number) => void;
}

export function GenreChips({ genres, selectedId, onChange }: GenreChipsProps) {
  return (
    <div className={styles.chips} role="group" aria-label="Filtrar por género">
      {genres.map((genre) => (
        <button
          key={genre.id}
          type="button"
          className={styles.chip}
          aria-pressed={genre.id === selectedId}
          onClick={() => onChange(genre.id)}
        >
          {genre.name}
        </button>
      ))}
    </div>
  );
}

import styles from './Skeleton.module.css';

interface SkeletonProps {
  className?: string;
}

/** Bloque de carga con brillo animado. Decorativo: el estado se anuncia aparte. */
export function Skeleton({ className = '' }: SkeletonProps) {
  return (
    <div className={`${styles.skeleton} ${className}`} aria-hidden="true" />
  );
}

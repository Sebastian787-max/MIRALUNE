import type { TasteProfile } from '../features/recommendations/tasteProfile';

const STORAGE_KEY = 'miralune:tasteProfile';
const ERAS = new Set(['recent', 'decade', 'classic', 'any']);
const LENGTHS = new Set(['short', 'long', 'any']);
const PACES = new Set(['fast', 'slow', 'balanced']);

export function loadTasteProfile(): TasteProfile | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const value: unknown = JSON.parse(raw);
    return isTasteProfile(value) ? value : null;
  } catch {
    return null;
  }
}

export function saveTasteProfile(profile: TasteProfile) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // La experiencia puede continuar en memoria aunque el almacenamiento falle.
  }
}

export function clearTasteProfile() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // El perfil en memoria se limpia igualmente.
  }
}

function isTasteProfile(value: unknown): value is TasteProfile {
  if (!value || typeof value !== 'object') return false;
  const profile = value as Record<string, unknown>;
  return (
    Array.isArray(profile.genres) &&
    profile.genres.every((id) => typeof id === 'number') &&
    typeof profile.era === 'string' &&
    ERAS.has(profile.era) &&
    typeof profile.length === 'string' &&
    LENGTHS.has(profile.length) &&
    typeof profile.pace === 'string' &&
    PACES.has(profile.pace) &&
    Array.isArray(profile.tone) &&
    profile.tone.every((tone) => typeof tone === 'string') &&
    Array.isArray(profile.seedSeries) &&
    profile.seedSeries.every(
      (item) =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof (item as Record<string, unknown>).source === 'string' &&
        typeof (item as Record<string, unknown>).id === 'string',
    ) &&
    typeof profile.skipped === 'boolean'
  );
}

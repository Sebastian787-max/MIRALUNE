import { useEffect, useRef, useState } from 'react';
import { CARD_EFFECTS } from '../../config/visualEffects';
import {
  enableDeviceOrientation,
  requiresDeviceOrientationPermission,
  subscribeToDeviceTilt,
  supportsDeviceOrientation,
} from '../../services/deviceOrientation';
import { prefersReducedMotion } from '../../utils/motion';
import styles from './DeviceTiltControl.module.css';

const PERMISSION_KEY = 'miralune:deviceTiltPermission';

function storePermission(permission: 'granted' | 'denied') {
  try {
    sessionStorage.setItem(PERMISSION_KEY, permission);
  } catch (error) {
    console.warn('No se pudo guardar el permiso de inclinación.', error);
  }
}

function needsPermissionPrompt() {
  if (
    typeof window === 'undefined' ||
    !window.matchMedia?.('(pointer: coarse)').matches ||
    prefersReducedMotion() ||
    !supportsDeviceOrientation() ||
    !requiresDeviceOrientationPermission()
  ) {
    return false;
  }
  try {
    return (
      sessionStorage.getItem(PERMISSION_KEY) !== 'granted' &&
      sessionStorage.getItem(PERMISSION_KEY) !== 'denied'
    );
  } catch {
    return true;
  }
}

export function DeviceTiltControl() {
  const [showPermissionButton, setShowPermissionButton] = useState(
    needsPermissionPrompt,
  );
  const [feedback, setFeedback] = useState('');
  const frameRef = useRef<number | null>(null);
  const targetRef = useRef({ x: 0, y: 0 });
  const currentRef = useRef({ x: 0, y: 0 });
  const isCoarsePointer =
    window.matchMedia?.('(pointer: coarse)').matches ?? false;

  useEffect(() => {
    if (!isCoarsePointer || prefersReducedMotion()) return;
    if (!supportsDeviceOrientation()) return;

    if (requiresDeviceOrientationPermission()) return;

    void enableDeviceOrientation().catch((error: unknown) => {
      console.warn('No se pudo activar la inclinación del dispositivo.', error);
    });
  }, [isCoarsePointer]);

  useEffect(() => {
    if (!isCoarsePointer || prefersReducedMotion()) return;
    const root = document.documentElement;
    const previousX = root.style.getPropertyValue('--gyro-x');
    const previousY = root.style.getPropertyValue('--gyro-y');

    const unsubscribe = subscribeToDeviceTilt(({ beta, gamma }) => {
      targetRef.current = {
        x: Math.max(-7, Math.min(7, (gamma / 45) * 7)),
        y: Math.max(-7, Math.min(7, (beta / 45) * 7)),
      };

      if (frameRef.current !== null) return;
      const animate = () => {
        const smoothing = CARD_EFFECTS.pointerSmoothing;
        const current = currentRef.current;
        const target = targetRef.current;
        current.x += (target.x - current.x) * smoothing;
        current.y += (target.y - current.y) * smoothing;
        root.style.setProperty('--gyro-x', `${current.x.toFixed(2)}deg`);
        root.style.setProperty('--gyro-y', `${current.y.toFixed(2)}deg`);

        if (
          Math.abs(target.x - current.x) > 0.05 ||
          Math.abs(target.y - current.y) > 0.05
        ) {
          frameRef.current = window.requestAnimationFrame(animate);
        } else {
          frameRef.current = null;
        }
      };
      frameRef.current = window.requestAnimationFrame(animate);
    });

    return () => {
      unsubscribe();
      if (frameRef.current !== null) {
        window.cancelAnimationFrame(frameRef.current);
      }
      root.style.setProperty('--gyro-x', previousX || '0deg');
      root.style.setProperty('--gyro-y', previousY || '0deg');
    };
  }, [isCoarsePointer]);

  const requestPermission = async () => {
    try {
      const enabled = await enableDeviceOrientation();
      if (enabled) {
        storePermission('granted');
        setShowPermissionButton(false);
        setFeedback('');
      } else {
        storePermission('denied');
        setShowPermissionButton(false);
        setFeedback('Puedes inclinar las tarjetas con el dedo.');
      }
    } catch (error) {
      console.warn('No se pudo activar la inclinación del dispositivo.', error);
      storePermission('denied');
      setShowPermissionButton(false);
      setFeedback('Puedes inclinar las tarjetas con el dedo.');
    }
  };

  if (!showPermissionButton && !feedback) return null;

  return (
    <div className={styles.control}>
      {showPermissionButton ? (
        <button type="button" onClick={requestPermission}>
          Activar efecto 3D
        </button>
      ) : (
        <span role="status">{feedback}</span>
      )}
    </div>
  );
}

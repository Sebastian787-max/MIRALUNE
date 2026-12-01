export interface DeviceTilt {
  beta: number;
  gamma: number;
}

type Permission = 'granted' | 'denied' | 'prompt';
type DeviceOrientationConstructor = typeof DeviceOrientationEvent & {
  requestPermission?: () => Promise<Permission>;
};

const tiltSubscribers = new Set<(tilt: DeviceTilt) => void>();
let orientationListenerAttached = false;

function getOrientationConstructor() {
  if (
    typeof window === 'undefined' ||
    typeof DeviceOrientationEvent === 'undefined'
  ) {
    return null;
  }
  return DeviceOrientationEvent as DeviceOrientationConstructor;
}

function handleOrientation(event: DeviceOrientationEvent) {
  if (event.beta === null || event.gamma === null) return;
  const tilt = { beta: event.beta, gamma: event.gamma };
  for (const subscriber of tiltSubscribers) subscriber(tilt);
}

function attachListener() {
  if (orientationListenerAttached) return;
  window.addEventListener('deviceorientation', handleOrientation, {
    passive: true,
  });
  orientationListenerAttached = true;
}

function detachListenerIfUnused() {
  if (!orientationListenerAttached || tiltSubscribers.size > 0) return;
  window.removeEventListener('deviceorientation', handleOrientation);
  orientationListenerAttached = false;
}

export function supportsDeviceOrientation() {
  return getOrientationConstructor() !== null;
}

export function requiresDeviceOrientationPermission() {
  return Boolean(getOrientationConstructor()?.requestPermission);
}

export async function enableDeviceOrientation(): Promise<boolean> {
  const OrientationEvent = getOrientationConstructor();
  if (!OrientationEvent) return false;

  if (OrientationEvent.requestPermission) {
    const permission = await OrientationEvent.requestPermission();
    if (permission !== 'granted') return false;
  }

  attachListener();
  return true;
}

export function subscribeToDeviceTilt(subscriber: (tilt: DeviceTilt) => void) {
  tiltSubscribers.add(subscriber);
  return () => {
    tiltSubscribers.delete(subscriber);
    detachListenerIfUnused();
  };
}

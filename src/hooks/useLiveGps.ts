import { useCallback, useEffect, useRef, useState } from 'react';
import { LatLng } from '../utils/geo';

export type GpsStatus = 'off' | 'requesting' | 'active' | 'denied' | 'unavailable' | 'insecure';

export interface LiveGpsState {
  status: GpsStatus;
  coords: LatLng | null;
  accuracyM: number | null;
  headingDeg: number | null;
  speedMps: number | null;
  errorMessage: string | null;
  lastUpdatedAt: number | null;
  startGps: () => Promise<void>;
  stopGps: () => void;
}

interface IOSDeviceOrientationEvent extends DeviceOrientationEvent {
  webkitCompassHeading?: number;
}

interface DeviceOrientationWithPerm {
  requestPermission?: () => Promise<'granted' | 'denied'>;
}

export function useLiveGps(): LiveGpsState {
  const [status, setStatus] = useState<GpsStatus>('off');
  const [coords, setCoords] = useState<LatLng | null>(null);
  const [accuracyM, setAccuracyM] = useState<number | null>(null);
  const [headingDeg, setHeadingDeg] = useState<number | null>(null);
  const [speedMps, setSpeedMps] = useState<number | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [lastUpdatedAt, setLastUpdatedAt] = useState<number | null>(null);

  const watchIdRef = useRef<number | null>(null);
  const compassActiveRef = useRef(false);

  const handleOrientation = useCallback((event: Event) => {
    const e = event as IOSDeviceOrientationEvent;
    if (typeof e.webkitCompassHeading === 'number' && !Number.isNaN(e.webkitCompassHeading)) {
      setHeadingDeg(e.webkitCompassHeading);
    } else if (typeof e.alpha === 'number' && e.absolute) {
      setHeadingDeg((360 - e.alpha) % 360);
    }
  }, []);

  const stopGps = useCallback(() => {
    if (watchIdRef.current !== null && 'geolocation' in navigator) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    if (compassActiveRef.current) {
      window.removeEventListener('deviceorientation', handleOrientation);
      compassActiveRef.current = false;
    }
    setStatus('off');
    setErrorMessage(null);
  }, [handleOrientation]);

  const startGps = useCallback(async () => {
    if (typeof window !== 'undefined' && !window.isSecureContext) {
      setStatus('insecure');
      setErrorMessage(
        'iPhone Safari requires HTTPS (or localhost) for live GPS. Use Simulate mode to test, or open via HTTPS.'
      );
      return;
    }

    if (!('geolocation' in navigator)) {
      setStatus('unavailable');
      setErrorMessage('Geolocation is not supported on this browser.');
      return;
    }

    setStatus('requesting');
    setErrorMessage(null);

    // Optional iOS Compass permission (must be inside user gesture)
    try {
      const OrientationCtor = window.DeviceOrientationEvent as unknown as
        | DeviceOrientationWithPerm
        | undefined;
      if (OrientationCtor && typeof OrientationCtor.requestPermission === 'function') {
        const perm = await OrientationCtor.requestPermission();
        if (perm === 'granted' && !compassActiveRef.current) {
          window.addEventListener('deviceorientation', handleOrientation, true);
          compassActiveRef.current = true;
        }
      } else if ('DeviceOrientationEvent' in window && !compassActiveRef.current) {
        window.addEventListener('deviceorientation', handleOrientation, true);
        compassActiveRef.current = true;
      }
    } catch {
      // Compass permission optional; GPS course still works
    }

    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
    }

    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        setStatus('active');
        setCoords({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
        setAccuracyM(pos.coords.accuracy ?? null);
        setSpeedMps(pos.coords.speed ?? null);
        if (typeof pos.coords.heading === 'number' && !Number.isNaN(pos.coords.heading)) {
          setHeadingDeg(pos.coords.heading);
        }
        setLastUpdatedAt(Date.now());
        setErrorMessage(null);
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          setStatus('denied');
          setErrorMessage(
            'Location access denied. In iPhone Settings → Safari → Location, allow access and retry.'
          );
        } else if (err.code === err.POSITION_UNAVAILABLE) {
          setStatus('unavailable');
          setErrorMessage('GPS signal unavailable right now (e.g. underground Metro).');
        } else {
          setStatus('unavailable');
          setErrorMessage(err.message || 'Could not acquire GPS fix.');
        }
      },
      {
        enableHighAccuracy: true,
        maximumAge: 3000,
        timeout: 12000,
      }
    );
  }, [handleOrientation]);

  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null && 'geolocation' in navigator) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
      if (compassActiveRef.current) {
        window.removeEventListener('deviceorientation', handleOrientation);
      }
    };
  }, [handleOrientation]);

  return {
    status,
    coords,
    accuracyM,
    headingDeg,
    speedMps,
    errorMessage,
    lastUpdatedAt,
    startGps,
    stopGps,
  };
}

import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { soundManager } from '../../lib/sound';
import { SoundContext } from './useAppContext';

export function SoundProvider({ children }: { children: ReactNode }) {
  const [enabled, setEnabled] = useState<boolean>(() => soundManager.isEnabled());
  const [hasSavedPreference, setHasSavedPreference] = useState<boolean>(
    () => soundManager.getSavedPreference() !== null,
  );

  useEffect(() => {
    return () => {
      soundManager.dispose();
    };
  }, []);

  const enableSound = useCallback((persist = true) => {
    soundManager.unlockFromGesture();
    soundManager.setEnabled(true, persist);
    setEnabled(true);
    if (persist) setHasSavedPreference(true);
  }, []);

  const disableSound = useCallback((persist = true) => {
    soundManager.setEnabled(false, persist);
    setEnabled(false);
    if (persist) setHasSavedPreference(true);
  }, []);

  const toggleSound = useCallback(() => {
    const next = !soundManager.isEnabled();
    soundManager.unlockFromGesture();
    soundManager.setEnabled(next, true);
    setEnabled(next);
    setHasSavedPreference(true);
    soundManager.play('toggle', { toggleOn: next, ignoreDisabled: true });
  }, []);

  const playClick = useCallback(() => {
    soundManager.play('click');
  }, []);

  const playHover = useCallback(() => {
    soundManager.play('hover');
  }, []);

  const playOpen = useCallback(() => {
    soundManager.unlockFromGesture();
    soundManager.play('open', { ignoreDisabled: true });
  }, []);

  const playToggle = useCallback((nextOn: boolean) => {
    soundManager.play('toggle', { toggleOn: nextOn });
  }, []);

  const value = useMemo(
    () => ({
      enabled,
      hasSavedPreference,
      toggleSound,
      enableSound,
      disableSound,
      playClick,
      playHover,
      playOpen,
      playToggle,
    }),
    [
      enabled,
      hasSavedPreference,
      toggleSound,
      enableSound,
      disableSound,
      playClick,
      playHover,
      playOpen,
      playToggle,
    ],
  );

  return <SoundContext.Provider value={value}>{children}</SoundContext.Provider>;
}

import React, { createContext, useContext, useState, useEffect, useCallback, useRef, ReactNode } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { globalAudioManager, AudioEventListener } from './AudioManager';

export interface ActiveTrackInfo {
  id: string;
  title: string;
  subtitle?: string;
  type: 'meditation' | 'sound';
  meditationId?: string;
}

interface PlaybackContextType {
  activeTrack: ActiveTrackInfo | null;
  isPlaying: boolean;
  backgroundPlayEnabled: boolean;
  setActiveTrack: (track: ActiveTrackInfo | null) => void;
  setBackgroundPlayEnabled: (enabled: boolean) => Promise<void>;
  togglePlayPause: () => void;
  stopPlayback: () => void;
}

const PlaybackContext = createContext<PlaybackContextType | null>(null);

const STORAGE_KEY_BG_PLAY = 'USER_BACKGROUND_PLAY_ENABLED';

export function PlaybackProvider({ children }: { children: ReactNode }) {
  const [activeTrack, setActiveTrackState] = useState<ActiveTrackInfo | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [backgroundPlayEnabled, setBackgroundPlayEnabledState] = useState<boolean>(false);

  const bgPlayEnabledRef = useRef<boolean>(false);
  bgPlayEnabledRef.current = backgroundPlayEnabled;

  // Load user preference on startup (default: false - stop when leaving/closing app)
  useEffect(() => {
    const loadPref = async () => {
      try {
        const stored = await AsyncStorage.getItem(STORAGE_KEY_BG_PLAY);
        const val = stored === 'true'; // Default is false
        setBackgroundPlayEnabledState(val);
        bgPlayEnabledRef.current = val;
        await globalAudioManager.setBackgroundPlayMode(val);
      } catch (e) {
        console.warn('[PlaybackProvider] Failed to load bg audio pref:', e);
      }
    };
    loadPref();
  }, []);

  const setBackgroundPlayEnabled = async (enabled: boolean) => {
    setBackgroundPlayEnabledState(enabled);
    bgPlayEnabledRef.current = enabled;
    try {
      await AsyncStorage.setItem(STORAGE_KEY_BG_PLAY, enabled ? 'true' : 'false');
      await globalAudioManager.setBackgroundPlayMode(enabled);
      console.log('[PlaybackProvider] Updated background play mode to:', enabled);
    } catch (e) {
      console.warn('[PlaybackProvider] Failed to save bg audio pref:', e);
    }
  };

  const setActiveTrack = useCallback((track: ActiveTrackInfo | null) => {
    setActiveTrackState(track);
    if (!track) {
      setIsPlaying(false);
    }
  }, []);

  // Listen to globalAudioManager state updates
  useEffect(() => {
    const unsub = globalAudioManager.addEventListener((state) => {
      const isCurrentlyPlaying = state.backgroundStatus === 'playing' || state.voiceStatus === 'playing';
      setIsPlaying(isCurrentlyPlaying);
    });
    return () => {
      unsub();
    };
  }, []);

  const stopPlayback = useCallback(() => {
    globalAudioManager.stopAll();
    setIsPlaying(false);
    setActiveTrackState(null);
  }, []);

  const togglePlayPause = useCallback(() => {
    if (isPlaying) {
      globalAudioManager.pauseAll();
      setIsPlaying(false);
    } else {
      globalAudioManager.playBackground();
      globalAudioManager.resumeVoice();
      setIsPlaying(true);
    }
  }, [isPlaying]);

  // AppState listener: Stop all audio when app is in background or closed UNLESS backgroundPlayEnabled is ON
  useEffect(() => {
    const handleAppStateChange = (nextAppState: AppStateStatus) => {
      if (nextAppState === 'background' || nextAppState === 'inactive') {
        if (!bgPlayEnabledRef.current) {
          // Immediately stop/pause audio when app is minimized or phone goes to sleep
          globalAudioManager.pauseAll();
          setIsPlaying(false);
        }
      }
    };

    const subscription = AppState.addEventListener('change', handleAppStateChange);
    return () => subscription.remove();
  }, []);

  return (
    <PlaybackContext.Provider
      value={{
        activeTrack,
        isPlaying,
        backgroundPlayEnabled,
        setActiveTrack,
        setBackgroundPlayEnabled,
        togglePlayPause,
        stopPlayback,
      }}
    >
      {children}
    </PlaybackContext.Provider>
  );
}

export function usePlayback() {
  const context = useContext(PlaybackContext);
  if (!context) {
    throw new Error('usePlayback must be used within a PlaybackProvider');
  }
  return context;
}

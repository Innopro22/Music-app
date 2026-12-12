import { useCallback, useEffect, useState } from 'react';
import {
  requestNotificationPermissionsAsync,
  setAudioModeAsync,
  useAudioPlaylist,
  useAudioPlaylistStatus,
} from 'expo-audio';
import { Platform } from 'react-native';
import { Track, trackUri } from './library';

export type RepeatMode = 'none' | 'all' | 'single';
export type Sleep =
  | { type: 'off' }
  | { type: 'time'; until: number }
  | { type: 'track'; trackId: string };

export function usePlayer() {
  // Never pass `sources` here: changing it would recreate the player.
  const playlist = useAudioPlaylist({ updateInterval: 200 });
  const status = useAudioPlaylistStatus(playlist);
  const [queue, setQueue] = useState<Track[]>([]);
  const [shuffled, setShuffled] = useState(false);
  const [repeat, setRepeat] = useState<RepeatMode>('none');
  const [sleep, setSleep] = useState<Sleep>({ type: 'off' });

  const current: Track | undefined = queue[status.currentIndex];
  const next: Track | undefined =
    queue[status.currentIndex + 1] ?? (repeat === 'all' ? queue[0] : undefined);

  useEffect(() => {
    setAudioModeAsync({
      playsInSilentMode: true,
      shouldPlayInBackground: true,
      interruptionMode: 'doNotMix',
    }).catch(console.warn);
    if (Platform.OS === 'android') {
      requestNotificationPermissionsAsync().catch(console.warn);
    }
  }, []);

  // Lock screen and notification: title, previous, next.
  useEffect(() => {
    if (!current || !status.playing) return;
    playlist.setActiveForLockScreen(
      true,
      { title: current.title, artist: current.artist },
      { showNextTrack: true, showPreviousTrack: true },
    );
  }, [playlist, current?.id, current?.title, current?.artist, status.playing]);

  // Sleep timer. Driven by playback updates, so it also works with the screen off.
  useEffect(() => {
    if (sleep.type === 'off') return;
    const timeUp = sleep.type === 'time' && Date.now() >= sleep.until;
    const trackDone =
      sleep.type === 'track' &&
      (current?.id !== sleep.trackId ||
        (status.duration > 0 && status.currentTime >= status.duration - 0.4));
    if (timeUp || trackDone) {
      playlist.pause();
      setSleep({ type: 'off' });
    }
  }, [playlist, sleep, current?.id, status.currentTime, status.duration]);

  // Replaces the whole queue. Used for every change except adding to the end.
  const load = useCallback(
    (tracks: Track[], index = 0, time = 0, autoplay = false) => {
      playlist.clear();
      tracks.forEach((t) => playlist.add({ uri: trackUri(t) }));
      if (tracks.length > 0) {
        playlist.skipTo(index);
        if (time > 0) playlist.seekTo(time);
        playlist.loop = repeat;
        if (autoplay) playlist.play();
      } else {
        playlist.clearLockScreenControls();
      }
      setQueue(tracks);
    },
    [playlist, repeat],
  );

  const append = useCallback(
    (tracks: Track[]) => {
      tracks.forEach((t) => playlist.add({ uri: trackUri(t) }));
      setQueue((old) => [...old, ...tracks]);
    },
    [playlist],
  );

  const toggle = () => {
    if (!current) return;
    if (status.playing) return playlist.pause();
    if (status.duration > 0 && status.currentTime >= status.duration - 0.5) playlist.seekTo(0);
    playlist.play();
  };

  const skipNext = () => playlist.next();

  const skipPrevious = () => {
    if (status.currentTime > 3 || (status.currentIndex === 0 && repeat !== 'all')) {
      playlist.seekTo(0);
    } else {
      playlist.previous();
    }
  };

  const playAt = (index: number) => {
    playlist.skipTo(index);
    playlist.play();
  };

  const seek = (seconds: number) => {
    playlist.seekTo(seconds);
  };

  const cycleRepeat = () => {
    const mode: RepeatMode = repeat === 'none' ? 'all' : repeat === 'all' ? 'single' : 'none';
    playlist.loop = mode;
    setRepeat(mode);
  };

  // `libraryOrder` is every song in the order it was added.
  const toggleShuffle = (libraryOrder: Track[]) => {
    const on = !shuffled;
    setShuffled(on);
    if (!current) return;
    let tracks: Track[];
    let index = 0;
    if (on) {
      const rest = queue.filter((t) => t.id !== current.id);
      for (let i = rest.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [rest[i], rest[j]] = [rest[j], rest[i]];
      }
      tracks = [current, ...rest];
    } else {
      tracks = libraryOrder.filter((t) => queue.some((q) => q.id === t.id));
      index = tracks.findIndex((t) => t.id === current.id);
    }
    load(tracks, index, status.currentTime, status.playing);
  };

  // Call after renaming or favouriting, so the queue shows the new details.
  const refresh = useCallback((library: Track[]) => {
    setQueue((old) => old.map((t) => library.find((l) => l.id === t.id) ?? t));
  }, []);

  return {
    status, queue, current, next, shuffled, repeat, sleep, setSleep,
    load, append, refresh, toggle, skipNext, skipPrevious, playAt, seek,
    cycleRepeat, toggleShuffle,
  };
}

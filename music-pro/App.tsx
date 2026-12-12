import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import {
  useFonts,
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
} from '@expo-google-fonts/plus-jakarta-sans';
import NowPlaying from './src/NowPlaying';
import SongList from './src/SongList';
import SleepSheet from './src/SleepSheet';
import MoreSheet from './src/MoreSheet';
import {
  Track,
  deleteSongFile,
  importSongs,
  loadLibrary,
  pickBackground,
  saveLibrary,
} from './src/library';
import { usePlayer } from './src/usePlayer';
import { colors } from './src/theme';

type Sheet = 'library' | 'queue' | 'sleep' | 'more' | null;

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <Inner />
    </SafeAreaProvider>
  );
}

function Inner() {
  const [fontsLoaded] = useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
  });

  const player = usePlayer();
  const [tracks, setTracks] = useState<Track[]>([]);
  const [backgroundFile, setBackgroundFile] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [sheet, setSheet] = useState<Sheet>(null);
  const [moreTrack, setMoreTrack] = useState<Track | null>(null);
  const [minutesChoice, setMinutesChoice] = useState<number | null>(null);

  // Load the saved library once.
  useEffect(() => {
    (async () => {
      try {
        const data = await loadLibrary();
        setTracks(data.tracks);
        setBackgroundFile(data.backgroundFile);
        player.load(data.tracks);
      } catch (e) {
        console.warn(e);
      } finally {
        setLoaded(true);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const persist = (nextTracks: Track[], nextBackground: string | null) => {
    saveLibrary({ tracks: nextTracks, backgroundFile: nextBackground }).catch((e) =>
      console.warn(e),
    );
  };

  const fail = (e: unknown) =>
    Alert.alert('Something went wrong', e instanceof Error ? e.message : String(e));

  const addSongs = async () => {
    try {
      const added = await importSongs();
      if (added.length === 0) return;
      const newTracks = [...tracks, ...added];
      setTracks(newTracks);
      if (player.queue.length === 0) player.load(added);
      else player.append(added);
      persist(newTracks, backgroundFile);
    } catch (e) {
      fail(e);
    }
  };

  const playSong = (song: Track) => {
    const index = player.queue.findIndex((t) => t.id === song.id);
    if (index >= 0) player.playAt(index);
    setSheet(null);
  };

  const openMore = (song: Track | null) => {
    setMoreTrack(song ?? player.current ?? null);
    setSheet('more'); // replaces the current sheet: only one Modal at a time
  };

  const toggleFavourite = () => {
    const cur = player.current;
    if (!cur) return;
    const newTracks = tracks.map((t) =>
      t.id === cur.id ? { ...t, favourite: !t.favourite } : t,
    );
    setTracks(newTracks);
    persist(newTracks, backgroundFile);
    player.refresh(newTracks);
  };

  const renameSong = (id: string, title: string, artist: string) => {
    const newTracks = tracks.map((t) => (t.id === id ? { ...t, title, artist } : t));
    setTracks(newTracks);
    persist(newTracks, backgroundFile);
    player.refresh(newTracks);
  };

  const removeSong = (song: Track) => {
    try {
      const oldQueue = player.queue;
      const oldIndex = oldQueue.findIndex((t) => t.id === song.id);
      const newQueue = oldQueue.filter((t) => t.id !== song.id);
      const isCurrent = player.current?.id === song.id;
      const wasPlaying = player.status.playing;
      let newIndex: number;
      let time: number;
      if (isCurrent) {
        time = 0;
        newIndex = Math.max(0, Math.min(oldIndex, newQueue.length - 1));
      } else {
        newIndex = Math.max(
          0,
          newQueue.findIndex((t) => t.id === player.current?.id),
        );
        time = player.status.currentTime;
      }
      player.load(newQueue, newIndex, time, wasPlaying && newQueue.length > 0);
      deleteSongFile(song);
      const newTracks = tracks.filter((t) => t.id !== song.id);
      setTracks(newTracks);
      persist(newTracks, backgroundFile);
    } catch (e) {
      fail(e);
    }
  };

  const changeBackground = async () => {
    try {
      const name = await pickBackground(backgroundFile);
      if (name !== backgroundFile) {
        setBackgroundFile(name);
        persist(tracks, name);
      }
      setSheet(null);
    } catch (e) {
      fail(e);
    }
  };

  const defaultBackground = () => {
    setBackgroundFile(null);
    persist(tracks, null);
    setSheet(null);
  };

  const setSleepMinutes = (minutes: number) => {
    setMinutesChoice(minutes);
    player.setSleep({ type: 'time', until: Date.now() + minutes * 60000 });
    setSheet(null);
  };

  const setSleepEndOfSong = () => {
    if (!player.current) return;
    player.setSleep({ type: 'track', trackId: player.current.id });
    setSheet(null);
  };

  const setSleepOff = () => {
    player.setSleep({ type: 'off' });
    setSheet(null);
  };

  if (!fontsLoaded || !loaded) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: colors.deep,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  }

  const currentTrack = player.current;
  const isFavourite = currentTrack
    ? tracks.find((t) => t.id === currentTrack.id)?.favourite ?? false
    : false;

  return (
    <View style={{ flex: 1 }}>
      <NowPlaying
        current={currentTrack}
        next={player.next}
        isFavourite={isFavourite}
        playing={player.status.playing}
        currentTime={player.status.currentTime}
        duration={player.status.duration}
        shuffled={player.shuffled}
        repeat={player.repeat}
        sleepOn={player.sleep.type !== 'off'}
        backgroundFile={backgroundFile}
        onOpenLibrary={() => setSheet('library')}
        onOpenSleep={() => setSheet('sleep')}
        onToggleFavourite={toggleFavourite}
        onOpenQueue={() => setSheet('queue')}
        onOpenMore={() => openMore(player.current ?? null)}
        onTogglePlay={player.toggle}
        onNext={player.skipNext}
        onPrevious={player.skipPrevious}
        onToggleShuffle={() => player.toggleShuffle(tracks)}
        onCycleRepeat={player.cycleRepeat}
        onSeek={player.seek}
        onAddSongs={addSongs}
      />

      <SongList
        mode="library"
        visible={sheet === 'library'}
        onClose={() => setSheet(null)}
        tracks={tracks}
        currentId={currentTrack?.id}
        onPressSong={playSong}
        onMore={(song) => openMore(song)}
        onAddSongs={addSongs}
      />

      <SongList
        mode="queue"
        visible={sheet === 'queue'}
        onClose={() => setSheet(null)}
        tracks={player.queue}
        currentId={currentTrack?.id}
        onPressSong={playSong}
        onMore={(song) => openMore(song)}
      />

      <SleepSheet
        visible={sheet === 'sleep'}
        onClose={() => setSheet(null)}
        sleep={player.sleep}
        minutesChoice={minutesChoice}
        onMinutes={setSleepMinutes}
        onEndOfSong={setSleepEndOfSong}
        onOff={setSleepOff}
        canEndOfSong={!!currentTrack}
      />

      <MoreSheet
        visible={sheet === 'more'}
        onClose={() => setSheet(null)}
        track={moreTrack}
        onRename={renameSong}
        onRemove={removeSong}
        onChangeBackground={changeBackground}
        onDefaultBackground={defaultBackground}
      />
    </View>
  );
}

import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import OceanArt from './OceanArt';
import Waveform from './Waveform';
import { Track, backgroundUri } from './library';
import { colors, fonts, SIDE } from './theme';

type Props = {
  current?: Track; // undefined = empty state
  next?: Track;
  isFavourite: boolean;
  playing: boolean;
  currentTime: number;
  duration: number;
  shuffled: boolean;
  repeat: 'none' | 'all' | 'single';
  sleepOn: boolean;
  backgroundFile: string | null;
  onOpenLibrary: () => void;
  onOpenSleep: () => void;
  onToggleFavourite: () => void;
  onOpenQueue: () => void;
  onOpenMore: () => void;
  onTogglePlay: () => void;
  onNext: () => void;
  onPrevious: () => void;
  onToggleShuffle: () => void;
  onCycleRepeat: () => void;
  onSeek: (seconds: number) => void;
  onAddSongs: () => void; // empty-state tap
};

function formatTime(seconds: number) {
  const s = Math.max(0, Math.floor(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export default function NowPlaying(props: Props) {
  const insets = useSafeAreaInsets();
  const empty = !props.current;
  const progress = props.duration > 0 ? props.currentTime / props.duration : 0;

  return (
    <View style={styles.root}>
      {/* Layer 1: artwork */}
      {props.backgroundFile ? (
        <Image
          source={{ uri: backgroundUri(props.backgroundFile) }}
          style={StyleSheet.absoluteFill}
          resizeMode="cover"
        />
      ) : (
        <OceanArt />
      )}
      {/* Layer 2: darkening gradient */}
      <LinearGradient
        pointerEvents="none"
        style={[StyleSheet.absoluteFill, { top: '34%' }]}
        colors={['rgba(10,38,54,0)', 'rgba(10,38,54,0.55)', 'rgba(8,34,49,0.88)']}
        locations={[0, 0.45, 1]}
      />

      {/* Layer 3: content */}
      <View style={[styles.content, { paddingLeft: SIDE, paddingRight: SIDE }]}>
        {/* Header */}
        <View style={[styles.header, { marginTop: insets.top + 7 }]}>
          <Pressable
            style={({ pressed }) => [styles.headerBtn, pressed && { opacity: 0.6 }]}
            hitSlop={4}
            onPress={props.onOpenLibrary}
            accessibilityLabel="Open library"
          >
            <Ionicons name="musical-notes" size={22} color={colors.ink} />
          </Pressable>
          <Text style={styles.headerTitle}>Now Playing</Text>
          <Pressable
            style={({ pressed }) => [
              styles.headerBtn,
              props.sleepOn && { backgroundColor: colors.accent },
              pressed && { opacity: 0.6 },
            ]}
            hitSlop={4}
            onPress={props.onOpenSleep}
            accessibilityLabel="Sleep timer"
          >
            <Ionicons
              name={props.sleepOn ? 'moon' : 'moon-outline'}
              size={22}
              color={colors.ink}
            />
          </Pressable>
        </View>

        <View style={styles.spacer} />

        {/* Title row */}
        <View style={styles.titleRow}>
          <View style={styles.titleCol}>
            <Text numberOfLines={1} style={styles.songTitle}>
              {empty ? 'No music yet' : props.current!.title}
            </Text>
            <Pressable
              onPress={empty ? props.onAddSongs : undefined}
              accessibilityLabel={empty ? 'Tap here to add songs' : 'Current artist'}
            >
              <Text numberOfLines={1} style={styles.artist}>
                {empty ? 'Tap here to add songs' : props.current!.artist}
              </Text>
            </Pressable>
          </View>
          <Pressable
            style={({ pressed }) => [styles.glassCircle, pressed && { opacity: 0.6 }]}
            hitSlop={4}
            onPress={props.onToggleFavourite}
            disabled={empty}
            accessibilityLabel={props.isFavourite ? 'Remove from favourites' : 'Add to favourites'}
          >
            <Ionicons
              name={props.isFavourite ? 'heart' : 'heart-outline'}
              size={24}
              color={props.isFavourite ? colors.accent : colors.white}
            />
          </Pressable>
        </View>

        {/* Waveform */}
        <View style={styles.waveWrap}>
          {!empty && (
            <Waveform
              seed={props.current!.id}
              progress={progress}
              duration={props.duration}
              onSeek={props.onSeek}
            />
          )}
        </View>

        {/* Time row */}
        <View style={styles.timeRow}>
          <Text style={styles.time}>
            {empty ? '0:00' : formatTime(props.currentTime)}
          </Text>
          <Text style={styles.time}>{empty ? '0:00' : formatTime(props.duration)}</Text>
        </View>

        {/* Controls */}
        <View style={[styles.controls, empty && { opacity: 0.4 }]}>
          <Pressable
            style={({ pressed }) => [styles.sideBtn, pressed && { opacity: 0.6 }]}
            hitSlop={4}
            onPress={props.onToggleShuffle}
            disabled={empty}
            accessibilityLabel={props.shuffled ? 'Shuffle on' : 'Shuffle off'}
          >
            <Ionicons
              name="shuffle"
              size={24}
              color={props.shuffled ? colors.accent : 'rgba(255,255,255,0.85)'}
            />
          </Pressable>
          <Pressable
            style={({ pressed }) => [styles.skipBtn, pressed && { opacity: 0.6 }]}
            hitSlop={4}
            onPress={props.onPrevious}
            disabled={empty}
            accessibilityLabel="Previous song"
          >
            <Ionicons name="play-back" size={32} color={colors.white} />
          </Pressable>
          <Pressable
            style={({ pressed }) => [styles.playBtn, pressed && { opacity: 0.6 }]}
            hitSlop={4}
            onPress={props.onTogglePlay}
            disabled={empty}
            accessibilityLabel={props.playing ? 'Pause' : 'Play'}
          >
            <Ionicons name={props.playing ? 'pause' : 'play'} size={40} color={colors.sheet} />
          </Pressable>
          <Pressable
            style={({ pressed }) => [styles.skipBtn, pressed && { opacity: 0.6 }]}
            hitSlop={4}
            onPress={props.onNext}
            disabled={empty}
            accessibilityLabel="Next song"
          >
            <Ionicons name="play-forward" size={32} color={colors.white} />
          </Pressable>
          <Pressable
            style={({ pressed }) => [styles.sideBtn, pressed && { opacity: 0.6 }]}
            hitSlop={4}
            onPress={props.onCycleRepeat}
            disabled={empty}
            accessibilityLabel={`Repeat ${props.repeat}`}
          >
            <Ionicons
              name="repeat"
              size={24}
              color={props.repeat === 'none' ? 'rgba(255,255,255,0.85)' : colors.accent}
            />
            {props.repeat === 'single' && (
              <View style={styles.repeatBadge}>
                <Text style={styles.repeatBadgeText}>1</Text>
              </View>
            )}
          </Pressable>
        </View>

        {/* Queue card */}
        <Pressable
          style={({ pressed }) => [styles.card, pressed && { opacity: 0.6 }, { marginBottom: insets.bottom + 10 }]}
          onPress={props.onOpenQueue}
          accessibilityLabel="Open queue"
        >
          <Ionicons name="list" size={28} color={colors.white} />
          <View style={styles.cardGap} />
          <View style={styles.cardCol}>
            <Text numberOfLines={1} style={styles.cardNow}>
              {empty ? 'Nothing playing' : props.current!.title}
            </Text>
            <Text numberOfLines={1} style={styles.cardNext}>
              {empty ? 'Add songs to begin' : props.next ? props.next.title : 'End of queue'}
            </Text>
          </View>
      <Pressable
        style={({ pressed }) => [styles.cardMore, pressed && { opacity: 0.6 }]}
        hitSlop={6}
        onPress={(e) => {
          e.stopPropagation(); // open More without also opening the Queue
          props.onOpenMore();
        }}
        accessibilityLabel="More options"
      >
            <Ionicons name="ellipsis-horizontal" size={24} color={colors.white} />
          </Pressable>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.deep,
  },
  content: {
    flex: 1,
  },
  header: {
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.headerButton,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontFamily: fonts.semibold,
    fontSize: 17,
    color: colors.ink,
  },
  spacer: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 26,
  },
  titleCol: {
    flex: 1,
    marginRight: 12,
  },
  songTitle: {
    fontFamily: fonts.bold,
    fontSize: 38,
    letterSpacing: -0.5,
    color: colors.white,
  },
  artist: {
    fontFamily: fonts.regular,
    fontSize: 19,
    color: colors.whiteSoft,
    marginTop: 4,
  },
  glassCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.glass,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  waveWrap: {
    height: 47,
    marginBottom: 14,
  },
  timeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 22,
  },
  time: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.white,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 37,
  },
  sideBtn: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  skipBtn: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playBtn: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: '#F4FAFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  repeatBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    minWidth: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  repeatBadgeText: {
    fontFamily: fonts.bold,
    fontSize: 9,
    color: colors.ink,
  },
  card: {
    height: 66,
    borderRadius: 22,
    backgroundColor: colors.glass,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  cardGap: {
    width: 14,
  },
  cardCol: {
    flex: 1,
  },
  cardNow: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: 'rgba(255,255,255,0.80)',
  },
  cardNext: {
    fontFamily: fonts.semibold,
    fontSize: 17,
    color: colors.white,
    marginTop: 2,
  },
  cardMore: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

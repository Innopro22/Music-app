import React, { useRef, useState } from 'react';
import { PanResponder, StyleSheet, View } from 'react-native';
import { colors } from './theme';

type Props = {
  seed: string;
  progress: number; // 0..1
  duration: number; // seconds
  onSeek: (seconds: number) => void;
};

const HEIGHT = 47;
const BAR_WIDTH = 2.6;
const SPACING = 4.6;
const PLAYHEAD_WIDTH = 4;

function barHeights(seed: string, count: number) {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return Array.from({ length: count }, (_, i) => {
    h = Math.imul(h ^ (i + 1), 16777619);
    const random = ((h >>> 8) % 1000) / 1000;
    const edge = Math.min(1, (Math.min(i, count - 1 - i) + 1) / 12); // smaller at both ends
    return Math.max(3, 42 * edge * (0.3 + 0.7 * random));
  });
}

export default function Waveform({ seed, progress, duration, onSeek }: Props) {
  const [width, setWidth] = useState(0);
  const [dragFraction, setDragFraction] = useState<number | null>(null);

  // The PanResponder is created once, so read the latest props through a ref.
  const latest = useRef({ duration, onSeek, width });
  latest.current = { duration, onSeek, width };

  const fractionOf = (pageX: number, locationX: number) => {
    const w = latest.current.width;
    if (w <= 0) return 0;
    // Prefer the reliable local x; fall back to window measurement.
    const fraction = locationX >= 0 ? locationX / w : pageX / w;
    return Math.min(1, Math.max(0, fraction));
  };

  const responder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: (evt) => {
        const { pageX, locationX } = evt.nativeEvent;
        setDragFraction(fractionOf(pageX, locationX));
      },
      onPanResponderMove: (evt) => {
        const { pageX, locationX } = evt.nativeEvent;
        setDragFraction(fractionOf(pageX, locationX));
      },
      onPanResponderRelease: (evt) => {
        const { pageX, locationX } = evt.nativeEvent;
        const fraction = fractionOf(pageX, locationX);
        setDragFraction(null);
        const d = latest.current.duration;
        if (d > 0) latest.current.onSeek(fraction * d);
      },
      onPanResponderTerminate: () => setDragFraction(null),
    }),
  ).current;

  const shown = dragFraction ?? Math.min(1, Math.max(0, progress));
  const count = Math.floor(width / SPACING);
  const heights = count > 0 ? barHeights(seed, count) : [];
  const playheadLeft = Math.min(Math.max(0, shown * (width - PLAYHEAD_WIDTH)), Math.max(0, width - PLAYHEAD_WIDTH));

  return (
    <View
      style={styles.container}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      accessibilityLabel="Seek bar"
      {...responder.panHandlers}
    >
      <View style={styles.bars} pointerEvents="none">
        {heights.map((height, i) => {
          const left = i * SPACING;
          const played = left + BAR_WIDTH / 2 <= playheadWidth(shown, width);
          return (
            <View
              key={i}
              style={[
                styles.bar,
                { height, backgroundColor: played ? colors.wavePlayed : colors.waveRest },
              ]}
            />
          );
        })}
      </View>
      {width > 0 && <View style={[styles.playhead, { left: playheadLeft }]} pointerEvents="none" />}
    </View>
  );
}

// Right edge of the played region (the playhead line).
function playheadWidth(fraction: number, width: number) {
  return fraction * (width - PLAYHEAD_WIDTH) + PLAYHEAD_WIDTH / 2;
}

const styles = StyleSheet.create({
  container: {
    height: HEIGHT,
    width: '100%',
    justifyContent: 'center',
  },
  bars: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  bar: {
    width: BAR_WIDTH,
    borderRadius: 2,
    marginRight: SPACING - BAR_WIDTH,
  },
  playhead: {
    position: 'absolute',
    width: PLAYHEAD_WIDTH,
    height: HEIGHT,
    borderRadius: 2,
    backgroundColor: colors.white,
  },
});

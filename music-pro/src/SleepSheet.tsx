import { Pressable, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@react-native-vector-icons/ionicons';
import BottomSheet from './BottomSheet';
import { Sleep } from './usePlayer';
import { colors, fonts } from './theme';

type Props = {
  visible: boolean;
  onClose: () => void;
  sleep: Sleep;
  minutesChoice: number | null; // remembered choice for the time-based timer
  onMinutes: (minutes: number) => void;
  onEndOfSong: () => void;
  onOff: () => void;
  canEndOfSong: boolean;
};

const MINUTES = [15, 30, 45, 60];

export default function SleepSheet({
  visible,
  onClose,
  sleep,
  minutesChoice,
  onMinutes,
  onEndOfSong,
  onOff,
  canEndOfSong,
}: Props) {
  const activeMinutes = sleep.type === 'time' ? minutesChoice : null;
  const endActive = sleep.type === 'track';
  const offActive = sleep.type === 'off';

  const row = (label: string, active: boolean, onPress: () => void, enabled = true) => (
    <Pressable
      style={({ pressed }) => [styles.row, pressed && enabled && { opacity: 0.6 }]}
      onPress={onPress}
      disabled={!enabled}
      accessibilityLabel={label}
    >
      <Text style={[styles.label, !enabled && { opacity: 0.4 }]}>{label}</Text>
      {active && <Ionicons name="checkmark" size={22} color={colors.accent} />}
    </Pressable>
  );

  return (
    <BottomSheet visible={visible} title="Sleep timer" onClose={onClose}>
      {MINUTES.map((m) => row(`${m} minutes`, activeMinutes === m, () => onMinutes(m)))}
      {row('End of this song', endActive, onEndOfSong, canEndOfSong)}
      {row('Off', offActive, onOff)}
      {sleep.type === 'time' && (
        <View style={styles.footer}>
          <Text style={styles.footerText}>Music will stop when the time is up.</Text>
        </View>
      )}
      {endActive && (
        <View style={styles.footer}>
          <Text style={styles.footerText}>Music will stop at the end of this song.</Text>
        </View>
      )}
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(255,255,255,0.12)',
  },
  label: {
    fontFamily: fonts.medium,
    fontSize: 16,
    color: colors.white,
  },
  footer: {
    marginTop: 14,
  },
  footerText: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.whiteSoft,
  },
});

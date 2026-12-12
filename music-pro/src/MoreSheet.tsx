import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import BottomSheet from './BottomSheet';
import { Track } from './library';
import { colors, fonts } from './theme';

type Props = {
  visible: boolean;
  onClose: () => void;
  track: Track | null; // the song More works on, or null (background rows only)
  onRename: (id: string, title: string, artist: string) => void;
  onRemove: (track: Track) => void;
  onChangeBackground: () => void;
  onDefaultBackground: () => void;
};

export default function MoreSheet({
  visible,
  onClose,
  track,
  onRename,
  onRemove,
  onChangeBackground,
  onDefaultBackground,
}: Props) {
  const [renaming, setRenaming] = useState(false);
  const [title, setTitle] = useState('');
  const [artist, setArtist] = useState('');

  const startRename = () => {
    if (!track) return;
    setTitle(track.title);
    setArtist(track.artist);
    setRenaming(true);
  };

  const saveRename = () => {
    if (!track) return;
    const newTitle = title.trim() || track.title;
    const newArtist = artist.trim() || 'Unknown artist';
    onRename(track.id, newTitle, newArtist);
    setRenaming(false);
    onClose();
  };

  const confirmRemove = () => {
    if (!track) return;
    Alert.alert(
      'Remove song',
      `Remove "${track.title}" from Music Pro? The file on your phone is not touched.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => {
            setRenaming(false);
            onRemove(track);
            onClose();
          },
        },
      ],
    );
  };

  const close = () => {
    setRenaming(false);
    onClose();
  };

  return (
    <BottomSheet
      visible={visible}
      title={track ? track.title : 'More'}
      onClose={close}
    >
      {track && !renaming && (
        <>
          <Row label="Rename" onPress={startRename} />
          <Row label="Remove from app" onPress={confirmRemove} destructive />
        </>
      )}
      {track && renaming && (
        <View style={styles.renameBox}>
          <Text style={styles.fieldLabel}>Title</Text>
          <TextInput
            style={styles.input}
            value={title}
            onChangeText={setTitle}
            placeholder="Song title"
            placeholderTextColor={colors.whiteSoft}
            autoCapitalize="words"
          />
          <Text style={styles.fieldLabel}>Artist</Text>
          <TextInput
            style={styles.input}
            value={artist}
            onChangeText={setArtist}
            placeholder="Artist"
            placeholderTextColor={colors.whiteSoft}
            autoCapitalize="words"
          />
          <View style={styles.renameActions}>
            <Pressable
              style={({ pressed }) => [styles.saveBtn, pressed && { opacity: 0.6 }]}
              onPress={saveRename}
              accessibilityLabel="Save new names"
            >
              <Text style={styles.saveBtnText}>Save</Text>
            </Pressable>
            <Pressable
              style={({ pressed }) => [styles.cancelBtn, pressed && { opacity: 0.6 }]}
              onPress={() => setRenaming(false)}
              accessibilityLabel="Cancel rename"
            >
              <Text style={styles.cancelBtnText}>Cancel</Text>
            </Pressable>
          </View>
        </View>
      )}
      <Row label="Change background" onPress={onChangeBackground} />
      <Row label="Use default background" onPress={onDefaultBackground} />
    </BottomSheet>
  );
}

function Row({
  label,
  onPress,
  destructive,
}: {
  label: string;
  onPress: () => void;
  destructive?: boolean;
}) {
  return (
    <Pressable
      style={({ pressed }) => [styles.row, pressed && { opacity: 0.6 }]}
      onPress={onPress}
      accessibilityLabel={label}
    >
      <Text style={[styles.rowText, destructive && { color: '#FF8f8f' }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 52,
    justifyContent: 'center',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(255,255,255,0.12)',
  },
  rowText: {
    fontFamily: fonts.medium,
    fontSize: 16,
    color: colors.white,
  },
  renameBox: {
    paddingVertical: 10,
  },
  fieldLabel: {
    fontFamily: fonts.medium,
    fontSize: 13,
    color: colors.whiteSoft,
    marginBottom: 6,
    marginTop: 10,
  },
  input: {
    fontFamily: fonts.regular,
    fontSize: 16,
    color: colors.white,
    backgroundColor: colors.glass,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  renameActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
  },
  saveBtn: {
    backgroundColor: colors.accent,
    borderRadius: 999,
    paddingHorizontal: 24,
    paddingVertical: 11,
  },
  saveBtnText: {
    fontFamily: fonts.semibold,
    fontSize: 15,
    color: colors.ink,
  },
  cancelBtn: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    paddingHorizontal: 24,
    paddingVertical: 11,
  },
  cancelBtnText: {
    fontFamily: fonts.medium,
    fontSize: 15,
    color: colors.white,
  },
});

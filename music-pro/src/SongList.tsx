import { useState } from 'react';
import { FlatList, ListRenderItemInfo, Pressable, StyleSheet, Text, View } from 'react-native';
import Ionicons from '@react-native-vector-icons/ionicons';
import BottomSheet from './BottomSheet';
import { Track } from './library';
import { colors, fonts } from './theme';

type Props = {
  mode: 'library' | 'queue';
  visible: boolean;
  onClose: () => void;
  tracks: Track[]; // library mode: every song. queue mode: play order.
  currentId?: string;
  onPressSong: (track: Track) => void;
  onMore: (track: Track) => void;
  onAddSongs?: () => void;
};

function Row({
  track,
  playing,
  onPress,
  onMore,
}: {
  track: Track;
  playing: boolean;
  onPress: () => void;
  onMore: () => void;
}) {
  return (
    <Pressable
      style={({ pressed }) => [styles.row, pressed && { opacity: 0.6 }]}
      onPress={onPress}
      accessibilityLabel={`Play ${track.title} by ${track.artist}`}
    >
      <View style={styles.rowText}>
        <Text
          numberOfLines={1}
          style={[styles.title, playing && { color: colors.accent }]}
        >
          {track.title}
        </Text>
        <Text numberOfLines={1} style={styles.artist}>
          {track.artist}
        </Text>
      </View>
      <Pressable
        style={({ pressed }) => [styles.moreBtn, pressed && { opacity: 0.6 }]}
        hitSlop={8}
        onPress={onMore}
        accessibilityLabel={`More options for ${track.title}`}
      >
        <Ionicons name="ellipsis-horizontal" size={22} color={colors.white} />
      </Pressable>
    </Pressable>
  );
}

export default function SongList({
  mode,
  visible,
  onClose,
  tracks,
  currentId,
  onPressSong,
  onMore,
  onAddSongs,
}: Props) {
  const [onlyFavourites, setOnlyFavourites] = useState(false);
  const shown = onlyFavourites ? tracks.filter((t) => t.favourite) : tracks;

  const renderItem = ({ item }: ListRenderItemInfo<Track>) => (
    <Row
      track={item}
      playing={item.id === currentId}
      onPress={() => onPressSong(item)}
      onMore={() => onMore(item)}
    />
  );

  return (
    <BottomSheet visible={visible} title={mode === 'library' ? 'Library' : 'Up next'} onClose={onClose}>
      {mode === 'library' && (
        <>
          <Pressable
            style={({ pressed }) => [styles.addBtn, pressed && { opacity: 0.6 }]}
            onPress={onAddSongs}
            accessibilityLabel="Add songs"
          >
            <Text style={styles.addBtnText}>Add songs</Text>
          </Pressable>
          <View style={styles.chips}>
            <Pressable
              style={[styles.chip, !onlyFavourites && styles.chipActive]}
              onPress={() => setOnlyFavourites(false)}
              accessibilityLabel="Show all songs"
            >
              <Text style={[styles.chipText, !onlyFavourites && styles.chipTextActive]}>All</Text>
            </Pressable>
            <Pressable
              style={[styles.chip, onlyFavourites && styles.chipActive]}
              onPress={() => setOnlyFavourites(true)}
              accessibilityLabel="Show favourites only"
            >
              <Text style={[styles.chipText, onlyFavourites && styles.chipTextActive]}>
                Favourites
              </Text>
            </Pressable>
          </View>
        </>
      )}
      {tracks.length === 0 ? (
        <Text style={styles.empty}>
          {mode === 'library' ? 'No songs yet. Tap Add songs.' : 'Nothing is queued yet.'}
        </Text>
      ) : shown.length === 0 ? (
        <Text style={styles.empty}>No favourites yet. Tap the heart on the main screen.</Text>
      ) : (
        <FlatList
          data={shown}
          keyExtractor={(t) => t.id}
          renderItem={renderItem}
          scrollEnabled={false}
        />
      )}
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  addBtn: {
    alignSelf: 'flex-start',
    backgroundColor: colors.accent,
    borderRadius: 999,
    paddingHorizontal: 22,
    paddingVertical: 11,
    marginBottom: 14,
  },
  addBtnText: {
    fontFamily: fonts.semibold,
    fontSize: 15,
    color: colors.ink,
  },
  chips: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 8,
  },
  chip: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    paddingHorizontal: 16,
    paddingVertical: 7,
  },
  chipActive: {
    backgroundColor: colors.glass,
    borderColor: colors.accent,
  },
  chipText: {
    fontFamily: fonts.medium,
    fontSize: 14,
    color: colors.whiteSoft,
  },
  chipTextActive: {
    color: colors.white,
  },
  row: {
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
  },
  rowText: {
    flex: 1,
    marginRight: 12,
  },
  title: {
    fontFamily: fonts.semibold,
    fontSize: 16,
    color: colors.white,
  },
  artist: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.whiteSoft,
    marginTop: 2,
  },
  moreBtn: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  empty: {
    fontFamily: fonts.regular,
    fontSize: 15,
    color: colors.whiteSoft,
    paddingVertical: 20,
  },
});

import { Directory, File, Paths } from 'expo-file-system';

export type Track = {
  id: string;
  title: string;
  artist: string;
  fileName: string;
  favourite: boolean;
};

export type LibraryData = { tracks: Track[]; backgroundFile: string | null };

const musicDir = new Directory(Paths.document, 'music');
const dbFile = new File(Paths.document, 'library.json');

const newId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

function extensionOf(name: string) {
  const dot = name.lastIndexOf('.');
  return dot === -1 ? '' : name.slice(dot).toLowerCase();
}

function safeDecode(text: string) {
  try {
    return decodeURIComponent(text);
  } catch {
    return text;
  }
}

function ensureMusicDir() {
  if (!musicDir.exists) musicDir.create({ intermediates: true, idempotent: true });
}

// Only file names are saved. Full paths can change after an app update.
export const trackUri = (track: Track) => new File(musicDir, track.fileName).uri;
export const backgroundUri = (fileName: string) => new File(Paths.document, fileName).uri;

export async function loadLibrary(): Promise<LibraryData> {
  ensureMusicDir();
  const empty: LibraryData = { tracks: [], backgroundFile: null };
  if (!dbFile.exists) return empty;
  try {
    return { ...empty, ...JSON.parse(await dbFile.text()) };
  } catch {
    return empty;
  }
}

export async function saveLibrary(data: LibraryData) {
  if (!dbFile.exists) dbFile.create();
  await dbFile.write(JSON.stringify(data));
}

// Opens the phone's file picker and copies the chosen songs into the app.
export async function importSongs(): Promise<Track[]> {
  ensureMusicDir();
  const picked = await File.pickFileAsync({ multipleFiles: true, mimeTypes: 'audio/*' });
  if (picked.canceled) return [];

  const added: Track[] = [];
  for (const source of picked.result) {
    const originalName = safeDecode(source.name);
    const ext = extensionOf(originalName) || '.mp3';
    const id = newId();
    await source.copy(new File(musicDir, id + ext));

    // "Artist - Title.mp3" is split into artist and title.
    const base = originalName.replace(/\.[^.]+$/, '');
    const parts = base.split(' - ');
    added.push({
      id,
      artist: parts.length > 1 ? parts[0].trim() : 'Unknown artist',
      title: parts.length > 1 ? parts.slice(1).join(' - ').trim() : base,
      fileName: id + ext,
      favourite: false,
    });
  }
  return added;
}

export function deleteSongFile(track: Track) {
  const file = new File(musicDir, track.fileName);
  if (file.exists) file.delete();
}

export async function pickBackground(previous: string | null): Promise<string | null> {
  const picked = await File.pickFileAsync({ mimeTypes: 'image/*' });
  if (picked.canceled) return previous;
  const fileName = `background-${newId()}${extensionOf(safeDecode(picked.result.name)) || '.jpg'}`;
  await picked.result.copy(new File(Paths.document, fileName));
  if (previous) {
    const old = new File(Paths.document, previous);
    if (old.exists) old.delete();
  }
  return fileName;
}

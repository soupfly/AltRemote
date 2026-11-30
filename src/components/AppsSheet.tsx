import React, { useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { KNOWN_APPS } from '../constants/apps';
import { KeyCode } from '../constants/keycodes';
import TvRemote from '../native/TvRemote';
import { Shortcut, useShortcuts } from '../store/shortcuts';
import { makeStyles } from '../theme';
import { Button } from './Button';

interface Props {
  visible: boolean;
  onClose: () => void;
  /** Package the TV reports as open, to mark it in the grid */
  currentApp?: string;
}

interface Entry extends Shortcut {
  packageName?: string;
}

/**
 * Apps menu: every known app plus the user's custom shortcuts in one grid. Tap opens the
 * app on the TV; long press adds it to (or removes it from) the shortcut row.
 */
export function AppsSheet({ visible, onClose, currentApp }: Props) {
  const { styles, colors } = useStyles();
  const shortcuts = useShortcuts(s => s.shortcuts);
  const [error, setError] = useState<string>();

  const entries = useMemo<Entry[]>(() => {
    const known: Entry[] = KNOWN_APPS.map(a => ({
      id: a.id,
      label: a.label,
      link: a.link,
      color: a.color,
      packageName: a.packageName,
    }));
    const custom = shortcuts.filter(s => !KNOWN_APPS.some(a => a.id === s.id));
    return [...custom, ...known].sort((a, b) => a.label.localeCompare(b.label));
  }, [shortcuts]);

  const pinned = (id: string) => shortcuts.some(s => s.id === id);

  const launch = (e: Entry) => {
    setError(undefined);
    TvRemote.launchApp(e.link).then(onClose, err =>
      setError(`Couldn't open ${e.label}: ${(err as Error).message}`),
    );
  };

  const togglePin = (e: Entry) => {
    const { add, remove } = useShortcuts.getState();
    if (pinned(e.id)) remove(e.id);
    else add({ id: e.id, label: e.label, link: e.link, color: e.color });
    TvRemote.haptic('long');
  };

  const openTvAppList = () => {
    setError(undefined);
    TvRemote.sendKey(KeyCode.ALL_APPS).then(onClose, err =>
      setError(`Couldn't open the TV's app list: ${(err as Error).message}`),
    );
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="Close apps" />
      <View style={styles.sheetWrap} pointerEvents="box-none">
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.title}>Apps</Text>
            <Pressable onPress={onClose} hitSlop={12} accessibilityRole="button">
              <Text style={styles.link}>Close</Text>
            </Pressable>
          </View>
          <Text style={styles.help}>Tap to open on the TV. Long press to pin to the remote (★).</Text>
          {error && <Text style={styles.error}>{error}</Text>}
          <ScrollView contentContainerStyle={styles.grid}>
            {entries.map(e => {
              const open = !!currentApp && e.packageName === currentApp;
              return (
                <Pressable
                  key={e.id}
                  onPress={() => launch(e)}
                  onLongPress={() => togglePin(e)}
                  accessibilityRole="button"
                  accessibilityLabel={`Open ${e.label}${open ? ', open now' : ''}`}
                  accessibilityHint={pinned(e.id) ? 'Long press to unpin' : 'Long press to pin to the remote'}
                  style={({ pressed }) => [
                    styles.tile,
                    { backgroundColor: e.color },
                    open && { borderColor: colors.accent, borderWidth: 3 },
                    pressed && { opacity: 0.75 },
                  ]}>
                  <Text style={styles.tileText} numberOfLines={2}>
                    {e.label}
                  </Text>
                  {pinned(e.id) && <Text style={styles.star}>★</Text>}
                </Pressable>
              );
            })}
          </ScrollView>
          <Button label="Show all apps on the TV" onPress={openTvAppList} style={styles.allApps} />
        </View>
      </View>
    </Modal>
  );
}

const useStyles = makeStyles(colors => ({
  backdrop: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)' },
  sheetWrap: { flex: 1, justifyContent: 'flex-end' },
  sheet: {
    maxHeight: '80%',
    backgroundColor: colors.card,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 20,
    paddingBottom: 28,
  },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { color: colors.text, fontSize: 20, fontWeight: '700' },
  link: { color: colors.accent, fontSize: 16, fontWeight: '600' },
  help: { color: colors.muted, fontSize: 14, lineHeight: 20, marginTop: 6, marginBottom: 14 },
  error: { color: colors.danger, fontSize: 14, marginBottom: 10 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center' },
  tile: {
    width: 100,
    height: 64,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  tileText: { color: '#fff', fontSize: 14, fontWeight: '700', textAlign: 'center' },
  star: { position: 'absolute', top: 4, right: 8, color: '#fff', fontSize: 12 },
  allApps: { marginTop: 16 },
}));

import React from 'react';
import { Pressable, Text } from 'react-native';
import { makeStyles } from '../theme';

interface Props {
  label: string;
  onPress: () => void;
}

/** Text button for a screen header (headerRight). Themed, so it follows dark/light changes. */
export function HeaderLink({ label, onPress }: Props) {
  const { styles } = useStyles();
  return (
    <Pressable hitSlop={12} accessibilityRole="button" onPress={onPress}>
      <Text style={styles.link}>{label}</Text>
    </Pressable>
  );
}

const useStyles = makeStyles(colors => ({
  link: { color: colors.accent, fontSize: 16, fontWeight: '600' },
}));

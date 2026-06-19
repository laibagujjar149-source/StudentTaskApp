import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';

export default function EmptyState({ message, icon }) {
  const { theme } = useTheme();
  return (
    <View style={styles.container}>
      <View style={[styles.circle, { backgroundColor: theme.border }]}>
        <Ionicons name={icon || 'clipboard-outline'} size={52} color={theme.subText} />
      </View>
      <Text style={[styles.msg, { color: theme.text }]}>{message || 'No tasks yet!'}</Text>
      <Text style={[styles.hint, { color: theme.subText }]}>
        Tap the + button below to add a task
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 70,
  },
  circle: {
    width: 110,
    height: 110,
    borderRadius: 55,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  msg: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 8,
  },
  hint: {
    fontSize: 14,
  },
});
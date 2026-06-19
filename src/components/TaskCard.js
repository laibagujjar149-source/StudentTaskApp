import React from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';

const PRIORITY_COLOR = {
  High: '#E17055',
  Medium: '#FDCB6E',
  Low: '#00B894',
};

export default function TaskCard({ task, onComplete, onEdit, onDelete }) {
  const { theme } = useTheme();

  const formatDate = (d) => {
    const date = new Date(d + 'T00:00:00');
    return date.toLocaleDateString('en-US', {
      weekday: 'short', month: 'short', day: 'numeric',
    });
  };

  const formatTime = (t) => {
    const [h, m] = t.split(':');
    const d = new Date();
    d.setHours(parseInt(h), parseInt(m));
    return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
  };

  const isOverdue = () => {
    const dl = new Date(`${task.deadlineDate}T${task.deadlineTime}`);
    return dl < new Date() && !task.completed;
  };

  const confirmDelete = () => {
    Alert.alert(
      'Delete Task',
      `Delete "${task.title}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => onDelete(task.id) },
      ]
    );
  };

  const pColor = PRIORITY_COLOR[task.priority] || '#FDCB6E';
  const overdue = isOverdue();

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: theme.card, shadowColor: theme.shadow },
        task.completed && { opacity: 0.6 },
      ]}
    >
      {/* Left color bar */}
      <View style={[styles.bar, { backgroundColor: pColor }]} />

      <View style={styles.body}>
        {/* Row 1: Title + Buttons */}
        <View style={styles.row1}>
          <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', marginRight: 8 }}>
            <Ionicons
              name={task.priority === 'High' ? 'alert-circle' : task.priority === 'Medium' ? 'alert' : 'checkmark-circle'}
              size={15}
              color={pColor}
              style={{ marginRight: 6 }}
            />
            <Text
              numberOfLines={1}
              style={[
                styles.title,
                { color: theme.text },
                task.completed && { textDecorationLine: 'line-through' },
              ]}
            >
              {task.title}
            </Text>
          </View>

          {/* Action buttons */}
          <View style={styles.btns}>
            <TouchableOpacity
              onPress={() => onComplete(task.id)}
              style={[styles.iconBtn, { backgroundColor: theme.border }]}
            >
              <Ionicons
                name={task.completed ? 'checkmark-circle' : 'ellipse-outline'}
                size={20}
                color={task.completed ? theme.success : theme.subText}
              />
            </TouchableOpacity>

            {!task.completed && (
              <TouchableOpacity
                onPress={() => onEdit(task)}
                style={[styles.iconBtn, { backgroundColor: theme.border }]}
              >
                <Ionicons name="pencil-outline" size={18} color={theme.primary} />
              </TouchableOpacity>
            )}

            <TouchableOpacity
              onPress={confirmDelete}
              style={[styles.iconBtn, { backgroundColor: theme.border }]}
            >
              <Ionicons name="trash-outline" size={18} color={theme.danger} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Description */}
        {task.description ? (
          <Text numberOfLines={2} style={[styles.desc, { color: theme.subText }]}>
            {task.description}
          </Text>
        ) : null}

        {/* Row 2: Subject + Deadline */}
        <View style={styles.row2}>
          {task.subject ? (
            <View style={[styles.badge, { backgroundColor: theme.primary + '20' }]}>
              <Ionicons name="book-outline" size={12} color={theme.primary} />
              <Text style={[styles.badgeText, { color: theme.primary }]}>{task.subject}</Text>
            </View>
          ) : null}

          <View style={styles.deadlineRow}>
            <Ionicons
              name="calendar-outline"
              size={13}
              color={overdue ? theme.danger : theme.subText}
            />
            <Text style={[styles.deadlineText, { color: overdue ? theme.danger : theme.subText }]}>
              {formatDate(task.deadlineDate)}  •  {formatTime(task.deadlineTime)}
              {overdue ? '  ⚠ Overdue' : ''}
            </Text>
          </View>
        </View>

        {/* Priority label */}
        <View style={[styles.priorityBadge, { backgroundColor: pColor + '22' }]}>
          <Text style={[styles.priorityText, { color: pColor }]}>{task.priority} Priority</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    borderRadius: 18,
    marginHorizontal: 16,
    marginVertical: 6,
    overflow: 'hidden',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 5,
  },
  bar: { width: 5 },
  body: { flex: 1, padding: 14 },
  row1: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  title: { fontSize: 16, fontWeight: '700', flex: 1 },
  btns: { flexDirection: 'row', gap: 6 },
  iconBtn: {
    width: 32,
    height: 32,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  desc: { fontSize: 13, marginBottom: 8, lineHeight: 18 },
  row2: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 20,
    gap: 4,
  },
  badgeText: { fontSize: 12, fontWeight: '600' },
  deadlineRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  deadlineText: { fontSize: 12, fontWeight: '500' },
  priorityBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 20,
    marginTop: 2,
  },
  priorityText: { fontSize: 11, fontWeight: '700' },
});
import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, Alert, Platform, KeyboardAvoidingView, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { updateTask } from '../storage/storage';
import { scheduleTaskReminder, cancelTaskReminder } from '../utils/notifications';
import { useTheme } from '../context/ThemeContext';

const PRIORITIES = ['Low', 'Medium', 'High'];
const P_COLORS = { Low: '#00B894', Medium: '#FDCB6E', High: '#E17055' };
const SUBJECTS = ['Math', 'Physics', 'Chemistry', 'English', 'CS', 'Biology', 'History', 'Other'];

export default function EditTaskScreen({ navigation, route }) {
  const { theme } = useTheme();
  const { task } = route.params;

  // Pre-fill all fields with existing task data
  const [title, setTitle] = useState(task.title);
  const [desc, setDesc] = useState(task.description || '');
  const [subject, setSubject] = useState(task.subject || '');
  const [priority, setPriority] = useState(task.priority);
  const [dDate, setDDate] = useState(new Date(task.deadlineDate + 'T00:00:00'));
  const [dTime, setDTime] = useState(() => {
    const [h, m] = task.deadlineTime.split(':');
    const d = new Date();
    d.setHours(parseInt(h), parseInt(m), 0);
    return d;
  });
  const [showDate, setShowDate] = useState(false);
  const [showTime, setShowTime] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!title.trim()) e.title = 'Title is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleUpdate = async () => {
    if (!validate()) return;
    setLoading(true);

    // Cancel old notification
    if (task.notificationId) await cancelTaskReminder(task.notificationId);

    const dateStr = dDate.toISOString().split('T')[0];
    const hh = String(dTime.getHours()).padStart(2, '0');
    const mm = String(dTime.getMinutes()).padStart(2, '0');

    const updated = {
      ...task,
      title: title.trim(),
      description: desc.trim(),
      subject,
      priority,
      deadlineDate: dateStr,
      deadlineTime: `${hh}:${mm}`,
      updatedAt: new Date().toISOString(),
    };

    // Schedule new notification
    const notifId = await scheduleTaskReminder(updated);
    updated.notificationId = notifId;

    const ok = await updateTask(updated);
    setLoading(false);

    if (ok) {
      Alert.alert('✅ Updated!', 'Task updated successfully.', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } else {
      Alert.alert('Error', 'Could not update task.');
    }
  };

  const fmtDate = (d) =>
    d.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  const fmtTime = (t) =>
    t.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });

  const onDateChange = (event, val) => {
    if (Platform.OS === 'android') setShowDate(false);
    if (event.type === 'dismissed') { setShowDate(false); return; }
    if (val) setDDate(val);
    if (Platform.OS === 'ios') setShowDate(false);
  };

  const onTimeChange = (event, val) => {
    if (Platform.OS === 'android') setShowTime(false);
    if (event.type === 'dismissed') { setShowTime(false); return; }
    if (val) setDTime(val);
    if (Platform.OS === 'ios') setShowTime(false);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top']}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>

        {/* Header — orange for edit */}
        <LinearGradient colors={['#E17055', '#FDCB6E']} style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color="white" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Edit Task</Text>
          <View style={{ width: 40 }} />
        </LinearGradient>

        <ScrollView
          contentContainerStyle={styles.form}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Title */}
          <Text style={[styles.label, { color: theme.text }]}>Task Title *</Text>
          <View style={[styles.inputBox, {
            backgroundColor: theme.inputBg,
            borderColor: errors.title ? theme.danger : theme.border,
          }]}>
            <Ionicons name="create-outline" size={20} color={theme.subText} style={styles.icon} />
            <TextInput
              style={[styles.input, { color: theme.text }]}
              value={title}
              onChangeText={setTitle}
              placeholderTextColor={theme.subText}
            />
          </View>
          {errors.title ? <Text style={[styles.err, { color: theme.danger }]}>{errors.title}</Text> : null}

          {/* Description */}
          <Text style={[styles.label, { color: theme.text }]}>Description</Text>
          <TextInput
            style={[styles.textArea, {
              backgroundColor: theme.inputBg,
              borderColor: theme.border,
              color: theme.text,
            }]}
            value={desc}
            onChangeText={setDesc}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
            placeholderTextColor={theme.subText}
          />

          {/* Subject */}
          <Text style={[styles.label, { color: theme.text }]}>Subject</Text>
          <View style={styles.chipRow}>
            {SUBJECTS.map((s) => (
              <TouchableOpacity
                key={s}
                onPress={() => setSubject(subject === s ? '' : s)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: subject === s ? theme.primary : theme.inputBg,
                    borderColor: subject === s ? theme.primary : theme.border,
                  },
                ]}
              >
                <Text style={{ color: subject === s ? 'white' : theme.subText, fontWeight: '600', fontSize: 13 }}>
                  {s}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Priority */}
          <Text style={[styles.label, { color: theme.text }]}>Priority Level</Text>
          <View style={styles.priorityRow}>
            {PRIORITIES.map((p) => (
              <TouchableOpacity
                key={p}
                onPress={() => setPriority(p)}
                style={[
                  styles.priorityBtn,
                  {
                    backgroundColor: priority === p ? P_COLORS[p] : theme.inputBg,
                    borderColor: P_COLORS[p],
                  },
                ]}
              >
                <Text style={{ color: priority === p ? 'white' : P_COLORS[p], fontWeight: '700', fontSize: 14 }}>
                  {p}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Date */}
          <Text style={[styles.label, { color: theme.text }]}>Deadline Date</Text>
          <TouchableOpacity
            onPress={() => setShowDate(true)}
            style={[styles.pickerBtn, { backgroundColor: theme.inputBg, borderColor: theme.border }]}
          >
            <Ionicons name="calendar-outline" size={20} color={theme.primary} />
            <Text style={[styles.pickerText, { color: theme.text }]}>{fmtDate(dDate)}</Text>
          </TouchableOpacity>

          {/* Time */}
          <Text style={[styles.label, { color: theme.text }]}>Deadline Time</Text>
          <TouchableOpacity
            onPress={() => setShowTime(true)}
            style={[styles.pickerBtn, { backgroundColor: theme.inputBg, borderColor: theme.border }]}
          >
            <Ionicons name="time-outline" size={20} color={theme.primary} />
            <Text style={[styles.pickerText, { color: theme.text }]}>{fmtTime(dTime)}</Text>
          </TouchableOpacity>

          {/* Update Button */}
          <TouchableOpacity onPress={handleUpdate} disabled={loading}>
            <LinearGradient
              colors={['#E17055', '#FDCB6E']}
              style={styles.saveBtn}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              {loading
                ? <ActivityIndicator color="white" />
                : <><Ionicons name="checkmark-circle-outline" size={20} color="white" /><Text style={styles.saveBtnText}> Update Task</Text></>
              }
            </LinearGradient>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>

      {showDate && (
        <DateTimePicker
          value={dDate}
          mode="date"
          display={Platform.OS === 'ios' ? 'inline' : 'default'}
          onChange={onDateChange}
        />
      )}

      {showTime && (
        <DateTimePicker
          value={dTime}
          mode="time"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={onTimeChange}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 8,
    paddingBottom: 16,
    paddingHorizontal: 16,
  },
  backBtn: { padding: 8 },
  headerTitle: { fontSize: 20, fontWeight: '800', color: 'white' },
  form: { padding: 20, paddingBottom: 50 },
  label: { fontSize: 14, fontWeight: '700', marginBottom: 8, marginTop: 16 },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 52,
    borderRadius: 14,
    borderWidth: 1.5,
    paddingHorizontal: 14,
  },
  icon: { marginRight: 10 },
  input: { flex: 1, fontSize: 15 },
  textArea: {
    borderRadius: 14,
    borderWidth: 1.5,
    padding: 14,
    fontSize: 15,
    minHeight: 100,
  },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1.5,
  },
  priorityRow: { flexDirection: 'row', gap: 10 },
  priorityBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 14,
    borderWidth: 2,
    alignItems: 'center',
  },
  pickerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 52,
    borderRadius: 14,
    borderWidth: 1.5,
    paddingHorizontal: 14,
    gap: 10,
  },
  pickerText: { fontSize: 15, flex: 1 },
  err: { fontSize: 12, marginTop: 4 },
  saveBtn: {
    height: 54,
    borderRadius: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 24,
  },
  saveBtnText: { color: 'white', fontSize: 17, fontWeight: '700' },
});
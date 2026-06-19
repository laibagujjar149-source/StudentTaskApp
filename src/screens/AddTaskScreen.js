import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, Alert, Platform, KeyboardAvoidingView, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { saveTask, getLoggedInUser } from '../storage/storage';
import { scheduleTaskReminder } from '../utils/notifications';
import { useTheme } from '../context/ThemeContext';

const PRIORITIES = ['Low', 'Medium', 'High'];
const P_COLORS = { Low: '#00B894', Medium: '#FDCB6E', High: '#E17055' };
const SUBJECTS = ['Math', 'Physics', 'Chemistry', 'English', 'CS', 'Biology', 'History', 'Other'];

export default function AddTaskScreen({ navigation }) {
  const { theme } = useTheme();
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [subject, setSubject] = useState('');
  const [priority, setPriority] = useState('Medium');
  const [dDate, setDDate] = useState(new Date());
  const [dTime, setDTime] = useState(new Date());
  const [showDate, setShowDate] = useState(false);
  const [showTime, setShowTime] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!title.trim()) e.title = 'Task title is required';
    const dl = new Date(dDate);
    dl.setHours(dTime.getHours(), dTime.getMinutes(), 0);
    if (dl <= new Date()) e.deadline = 'Deadline must be in the future';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    setLoading(true);

    const user = await getLoggedInUser();
    const dateStr = dDate.toISOString().split('T')[0];
    const hh = String(dTime.getHours()).padStart(2, '0');
    const mm = String(dTime.getMinutes()).padStart(2, '0');

    const task = {
      id: Date.now().toString(),
      userId: user.id,
      title: title.trim(),
      description: desc.trim(),
      subject,
      priority,
      deadlineDate: dateStr,
      deadlineTime: `${hh}:${mm}`,
      completed: false,
      createdAt: new Date().toISOString(),
      notificationId: null,
    };

    const notifId = await scheduleTaskReminder(task);
    task.notificationId = notifId;

    const ok = await saveTask(task);
    setLoading(false);

    if (ok) {
      Alert.alert('✅ Task Saved!', 'Reminder set 30 min before deadline.', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } else {
      Alert.alert('Error', 'Could not save task.');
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

        {/* Header */}
        <LinearGradient colors={['#6C5CE7', '#A29BFE']} style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color="white" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Add New Task</Text>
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
              placeholder="e.g., Complete Math Assignment"
              placeholderTextColor={theme.subText}
              value={title}
              onChangeText={setTitle}
            />
          </View>
          {errors.title ? <Text style={[styles.err, { color: theme.danger }]}>{errors.title}</Text> : null}

          {/* Description */}
          <Text style={[styles.label, { color: theme.text }]}>Description (Optional)</Text>
          <TextInput
            style={[styles.textArea, {
              backgroundColor: theme.inputBg,
              borderColor: theme.border,
              color: theme.text,
            }]}
            placeholder="Add notes or details..."
            placeholderTextColor={theme.subText}
            value={desc}
            onChangeText={setDesc}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />

          {/* Subject chips */}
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

          {/* Deadline Date */}
          <Text style={[styles.label, { color: theme.text }]}>Deadline Date *</Text>
          <TouchableOpacity
            onPress={() => setShowDate(true)}
            style={[styles.pickerBtn, { backgroundColor: theme.inputBg, borderColor: theme.border }]}
          >
            <Ionicons name="calendar-outline" size={20} color={theme.primary} />
            <Text style={[styles.pickerText, { color: theme.text }]}>{fmtDate(dDate)}</Text>
          </TouchableOpacity>

          {/* Deadline Time */}
          <Text style={[styles.label, { color: theme.text }]}>Deadline Time *</Text>
          <TouchableOpacity
            onPress={() => setShowTime(true)}
            style={[styles.pickerBtn, { backgroundColor: theme.inputBg, borderColor: theme.border }]}
          >
            <Ionicons name="time-outline" size={20} color={theme.primary} />
            <Text style={[styles.pickerText, { color: theme.text }]}>{fmtTime(dTime)}</Text>
          </TouchableOpacity>
          {errors.deadline ? <Text style={[styles.err, { color: theme.danger }]}>{errors.deadline}</Text> : null}

          {/* Info */}
          <View style={[styles.infoBox, { backgroundColor: theme.primary + '15', borderColor: theme.primary + '40' }]}>
            <Ionicons name="notifications-outline" size={18} color={theme.primary} />
            <Text style={[styles.infoText, { color: theme.primary }]}>
              You will receive a reminder 30 minutes before the deadline
            </Text>
          </View>

          {/* Save */}
          <TouchableOpacity onPress={handleSave} disabled={loading}>
            <LinearGradient
              colors={['#6C5CE7', '#A29BFE']}
              style={styles.saveBtn}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              {loading
                ? <ActivityIndicator color="white" />
                : <><Ionicons name="save-outline" size={20} color="white" /><Text style={styles.saveBtnText}> Save Task</Text></>
              }
            </LinearGradient>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Date picker */}
      {showDate && (
        <DateTimePicker
          value={dDate}
          mode="date"
          display={Platform.OS === 'ios' ? 'inline' : 'default'}
          minimumDate={new Date()}
          onChange={onDateChange}
        />
      )}

      {/* Time picker */}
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
  infoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    gap: 10,
    marginTop: 18,
    marginBottom: 4,
  },
  infoText: { fontSize: 13, flex: 1, lineHeight: 18 },
  saveBtn: {
    height: 54,
    borderRadius: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
  },
  saveBtnText: { color: 'white', fontSize: 17, fontWeight: '700' },
});
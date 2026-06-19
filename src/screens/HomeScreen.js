import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet,
  TextInput, Alert, Switch, RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import {
  getTasks, updateTask, deleteTask, getLoggedInUser, logoutUser,
} from '../storage/storage';
import { cancelTaskReminder, registerForNotifications } from '../utils/notifications';
import { useTheme } from '../context/ThemeContext';
import TaskCard from '../components/TaskCard';
import EmptyState from '../components/EmptyState';

const FILTERS = ['All', 'Pending', 'Completed'];

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good Morning';
  if (h < 17) return 'Good Afternoon';
  return 'Good Evening';
}

export default function HomeScreen({ navigation }) {
  const { theme, isDark, toggleTheme } = useTheme();
  const [user, setUser] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [shown, setShown] = useState([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [refreshing, setRefreshing] = useState(false);

  // Reload data every time screen comes into focus
  useFocusEffect(
    useCallback(() => {
      loadAll();
    }, [])
  );

  const loadAll = async () => {
    const u = await getLoggedInUser();
    setUser(u);
    if (u) {
      const list = await getTasks(u.id);
      const sorted = list.sort(
        (a, b) =>
          new Date(`${a.deadlineDate}T${a.deadlineTime}`) -
          new Date(`${b.deadlineDate}T${b.deadlineTime}`)
      );
      setTasks(sorted);
    }
    await registerForNotifications();
  };

  // Apply filter + search whenever tasks/filter/search changes
  useEffect(() => {
    let result = [...tasks];
    if (filter === 'Pending') result = result.filter((t) => !t.completed);
    if (filter === 'Completed') result = result.filter((t) => t.completed);
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          (t.description || '').toLowerCase().includes(q) ||
          (t.subject || '').toLowerCase().includes(q)
      );
    }
    setShown(result);
  }, [tasks, filter, search]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadAll();
    setRefreshing(false);
  };

  const handleComplete = async (id) => {
    const t = tasks.find((x) => x.id === id);
    if (!t) return;
    const updated = { ...t, completed: !t.completed };
    await updateTask(updated);
    setTasks((prev) => prev.map((x) => (x.id === id ? updated : x)));
  };

  const handleEdit = (task) => navigation.navigate('EditTask', { task });

  const handleDelete = async (id) => {
    const t = tasks.find((x) => x.id === id);
    if (t?.notificationId) await cancelTaskReminder(t.notificationId);
    await deleteTask(id);
    setTasks((prev) => prev.filter((x) => x.id !== id));
  };

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          await logoutUser();
          navigation.replace('Login');
        },
      },
    ]);
  };

  const total = tasks.length;
  const done = tasks.filter((t) => t.completed).length;
  const pending = tasks.filter((t) => !t.completed).length;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top']}>
      {/* Header */}
      <LinearGradient colors={['#6C5CE7', '#A29BFE']} style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.greeting}>{getGreeting()}, 👋</Text>
            <Text style={styles.userName}>{user?.name || 'Student'}</Text>
          </View>
          <View style={styles.rightActions}>
            {/* Dark mode toggle */}
            <View style={styles.toggle}>
              <Ionicons name={isDark ? 'moon' : 'sunny'} size={14} color="white" />
              <Switch
                value={isDark}
                onValueChange={toggleTheme}
                trackColor={{ false: 'rgba(255,255,255,0.3)', true: 'rgba(255,255,255,0.5)' }}
                thumbColor="white"
                style={{ transform: [{ scaleX: 0.75 }, { scaleY: 0.75 }] }}
              />
            </View>
            {/* Logout */}
            <TouchableOpacity onPress={handleLogout} style={styles.logoutBtn}>
              <Ionicons name="log-out-outline" size={22} color="white" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Stats bar */}
        <View style={styles.stats}>
          <StatItem icon="list" label="Total" value={total} />
          <View style={styles.divider} />
          <StatItem icon="time-outline" label="Pending" value={pending} color="#FDCB6E" />
          <View style={styles.divider} />
          <StatItem icon="checkmark-circle-outline" label="Done" value={done} color="#00B894" />
        </View>
      </LinearGradient>

      {/* Search */}
      <View style={[styles.searchBar, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <Ionicons name="search-outline" size={18} color={theme.subText} />
        <TextInput
          style={[styles.searchInput, { color: theme.text }]}
          placeholder="Search tasks by title, subject..."
          placeholderTextColor={theme.subText}
          value={search}
          onChangeText={setSearch}
        />
        {search ? (
          <TouchableOpacity onPress={() => setSearch('')}>
            <Ionicons name="close-circle" size={18} color={theme.subText} />
          </TouchableOpacity>
        ) : null}
      </View>

      {/* Filter tabs */}
      <View style={styles.filterRow}>
        {FILTERS.map((f) => (
          <TouchableOpacity
            key={f}
            onPress={() => setFilter(f)}
            style={[
              styles.filterChip,
              {
                backgroundColor: filter === f ? theme.primary : theme.card,
                borderColor: theme.border,
              },
            ]}
          >
            <Text style={[styles.filterLabel, { color: filter === f ? 'white' : theme.subText }]}>
              {f}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Task list */}
      <FlatList
        data={shown}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TaskCard
            task={item}
            onComplete={handleComplete}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        )}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#6C5CE7']} tintColor="#6C5CE7" />
        }
        ListEmptyComponent={
          <EmptyState
            message={search ? 'No matching tasks' : 'No tasks yet!'}
            icon={search ? 'search-outline' : 'clipboard-outline'}
          />
        }
      />

      {/* Add Task FAB */}
      <TouchableOpacity style={styles.fab} onPress={() => navigation.navigate('AddTask')} activeOpacity={0.85}>
        <LinearGradient colors={['#6C5CE7', '#A29BFE']} style={styles.fabInner}>
          <Ionicons name="add" size={32} color="white" />
        </LinearGradient>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

function StatItem({ icon, label, value, color = 'white' }) {
  return (
    <View style={{ alignItems: 'center', flex: 1 }}>
      <Ionicons name={icon} size={16} color={color} />
      <Text style={{ fontSize: 22, fontWeight: '800', color, marginTop: 2 }}>{value}</Text>
      <Text style={{ fontSize: 11, color: 'rgba(255,255,255,0.75)', marginTop: 1 }}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, paddingBottom: 20, paddingTop: 8 },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 18,
  },
  greeting: { fontSize: 13, color: 'rgba(255,255,255,0.85)' },
  userName: { fontSize: 22, fontWeight: '800', color: 'white' },
  rightActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  toggle: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderRadius: 20,
    paddingHorizontal: 8,
    paddingVertical: 3,
    gap: 2,
  },
  logoutBtn: {
    backgroundColor: 'rgba(255,255,255,0.18)',
    padding: 7,
    borderRadius: 10,
  },
  stats: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderRadius: 16,
    paddingVertical: 14,
  },
  divider: { width: 1, backgroundColor: 'rgba(255,255,255,0.25)', marginVertical: 4 },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginTop: 16,
    marginBottom: 10,
    paddingHorizontal: 14,
    height: 48,
    borderRadius: 14,
    borderWidth: 1.5,
    gap: 8,
  },
  searchInput: { flex: 1, fontSize: 15 },
  filterRow: { flexDirection: 'row', paddingHorizontal: 16, paddingBottom: 10, gap: 8 },
  filterChip: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  filterLabel: { fontSize: 13, fontWeight: '600' },
  listContent: { paddingBottom: 100, flexGrow: 1 },
  fab: {
    position: 'absolute',
    bottom: 28,
    right: 24,
    shadowColor: '#6C5CE7',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.45,
    shadowRadius: 16,
    elevation: 12,
  },
  fabInner: {
    width: 62,
    height: 62,
    borderRadius: 31,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
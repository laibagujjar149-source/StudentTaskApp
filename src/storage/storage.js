import AsyncStorage from '@react-native-async-storage/async-storage';

// Storage keys
const KEYS = {
  USERS: '@studentapp_users',
  TASKS: '@studentapp_tasks',
  CURRENT_USER: '@studentapp_current_user',
};

// ────────────────────────────────────────
// USER FUNCTIONS
// ────────────────────────────────────────

// Get all registered users
export const getUsers = async () => {
  try {
    const data = await AsyncStorage.getItem(KEYS.USERS);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    return [];
  }
};

// Register a new user
export const saveUser = async (user) => {
  try {
    const users = await getUsers();
    users.push(user);
    await AsyncStorage.setItem(KEYS.USERS, JSON.stringify(users));
    return true;
  } catch (e) {
    return false;
  }
};

// Login: check email and password
export const loginUser = async (email, password) => {
  try {
    const users = await getUsers();
    const found = users.find(
      (u) =>
        u.email.toLowerCase() === email.toLowerCase() &&
        u.password === password
    );
    if (found) {
      await AsyncStorage.setItem(KEYS.CURRENT_USER, JSON.stringify(found));
      return { success: true, user: found };
    }
    return { success: false, message: 'Invalid email or password' };
  } catch (e) {
    return { success: false, message: 'Login failed. Try again.' };
  }
};

// Get the currently logged-in user
export const getLoggedInUser = async () => {
  try {
    const data = await AsyncStorage.getItem(KEYS.CURRENT_USER);
    return data ? JSON.parse(data) : null;
  } catch (e) {
    return null;
  }
};

// Logout
export const logoutUser = async () => {
  try {
    await AsyncStorage.removeItem(KEYS.CURRENT_USER);
  } catch (e) {
    console.error('Logout error:', e);
  }
};

// ────────────────────────────────────────
// TASK FUNCTIONS
// ────────────────────────────────────────

// Get tasks for a specific user
export const getTasks = async (userId) => {
  try {
    const data = await AsyncStorage.getItem(KEYS.TASKS);
    const all = data ? JSON.parse(data) : [];
    return all.filter((t) => t.userId === userId);
  } catch (e) {
    return [];
  }
};

// Add a new task
export const saveTask = async (task) => {
  try {
    const data = await AsyncStorage.getItem(KEYS.TASKS);
    const all = data ? JSON.parse(data) : [];
    all.push(task);
    await AsyncStorage.setItem(KEYS.TASKS, JSON.stringify(all));
    return true;
  } catch (e) {
    return false;
  }
};

// Update an existing task
export const updateTask = async (updatedTask) => {
  try {
    const data = await AsyncStorage.getItem(KEYS.TASKS);
    const all = data ? JSON.parse(data) : [];
    const index = all.findIndex((t) => t.id === updatedTask.id);
    if (index !== -1) {
      all[index] = updatedTask;
      await AsyncStorage.setItem(KEYS.TASKS, JSON.stringify(all));
      return true;
    }
    return false;
  } catch (e) {
    return false;
  }
};

// Delete a task by ID
export const deleteTask = async (taskId) => {
  try {
    const data = await AsyncStorage.getItem(KEYS.TASKS);
    const all = data ? JSON.parse(data) : [];
    const filtered = all.filter((t) => t.id !== taskId);
    await AsyncStorage.setItem(KEYS.TASKS, JSON.stringify(filtered));
    return true;
  } catch (e) {
    return false;
  }
};
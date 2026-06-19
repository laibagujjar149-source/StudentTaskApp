import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';

// How notifications appear when app is open
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

// Request permission from user
export const registerForNotifications = async () => {
  if (!Device.isDevice) {
    console.log('Use a real device for notifications');
    return;
  }

  // Create Android notification channel
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'Task Reminders',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#6C5CE7',
    });
  }

  const { status: existing } = await Notifications.getPermissionsAsync();
  let finalStatus = existing;

  if (existing !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') {
    console.log('Notification permission denied');
    return null;
  }

  return finalStatus;
};

// Schedule a reminder 30 minutes before deadline
export const scheduleTaskReminder = async (task) => {
  try {
    const deadline = new Date(`${task.deadlineDate}T${task.deadlineTime}`);
    const reminderTime = new Date(deadline.getTime() - 30 * 60 * 1000);

    // Skip if reminder time already passed
    if (reminderTime <= new Date()) {
      return null;
    }

    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: '⏰ Deadline Reminder!',
        body: `"${task.title}" is due in 30 minutes!`,
        data: { taskId: task.id },
        sound: true,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: reminderTime,
      },
    });

    return id;
  } catch (error) {
    console.error('Schedule notification error:', error);
    return null;
  }
};

// Cancel a scheduled notification
export const cancelTaskReminder = async (notificationId) => {
  try {
    if (notificationId) {
      await Notifications.cancelScheduledNotificationAsync(notificationId);
    }
  } catch (e) {
    console.error('Cancel notification error:', e);
  }
};
import { useEffect, useRef } from 'react';
import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import { registerForPushNotifications, savePushToken } from '@/lib/notifications';
import { useAuth } from '@/providers/auth-provider';

export function useNotifications() {
  const { user } = useAuth();
  const notificationListener = useRef<Notifications.EventSubscription>();
  const responseListener = useRef<Notifications.EventSubscription>();

  useEffect(() => {
    if (!user) return;

    // Register and save push token
    registerForPushNotifications().then((token) => {
      if (token) {
        savePushToken(user.id, token);
      }
    });

    // Expo Go doesn't fully support expo-notifications — guard all calls
    if (!Notifications.addNotificationReceivedListener) return;

    // Listen for incoming notifications while app is foregrounded
    notificationListener.current = Notifications.addNotificationReceivedListener(
      (_notification) => {
        // Could update badge count or show in-app banner
      },
    );

    // Listen for notification taps — deep link to Today tab
    responseListener.current = Notifications.addNotificationResponseReceivedListener(
      (_response) => {
        router.push('/(tabs)');
      },
    );

    return () => {
      if (notificationListener.current && Notifications.removeNotificationSubscription) {
        Notifications.removeNotificationSubscription(notificationListener.current);
      }
      if (responseListener.current && Notifications.removeNotificationSubscription) {
        Notifications.removeNotificationSubscription(responseListener.current);
      }
    };
  }, [user]);
}

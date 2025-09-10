import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform, Alert } from 'react-native';
import * as Notifications from 'expo-notifications';
import { useSmoking } from '@/hooks/smoking-store';
import { Cigarette, Smartphone } from 'lucide-react-native';

interface QuickSmokeWidgetProps {
  onPress?: () => void;
  compact?: boolean;
  floating?: boolean;
}

if (Platform.OS !== 'web') {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
}

export const QuickSmokeWidget: React.FC<QuickSmokeWidgetProps> = ({ 
  onPress, 
  compact = false,
  floating = false 
}) => {
  const { addSmokingRecord, getTodayCount } = useSmoking();
  const [notificationPermission, setNotificationPermission] = useState<boolean>(false);
  const todayCount = getTodayCount();

  useEffect(() => {
    registerForPushNotificationsAsync();
  }, []);

  const registerForPushNotificationsAsync = async () => {
    // @ts-ignore - Platform.OS can be 'web' in React Native Web
    if (Platform.OS === 'web') {
      setNotificationPermission(false);
      return;
    }

    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    
    if (finalStatus !== 'granted') {
      setNotificationPermission(false);
      return;
    }
    
    setNotificationPermission(true);
  };

  const handleQuickSmoke = async () => {
    try {
      await addSmokingRecord();
      
      if (Platform.OS !== 'web' && notificationPermission) {
        await Notifications.scheduleNotificationAsync({
          content: {
            title: '🚬 Cigarette Logged',
            body: `Today's count: ${todayCount + 1} cigarettes`,
            data: { count: todayCount + 1 },
          },
          trigger: null,
        });
      }
      
      if (onPress) {
        onPress();
      }
    } catch (error) {
      console.error('Error logging cigarette:', error);
      console.error('Failed to log cigarette. Please try again.');
    }
  };

  const showWidgetInfo = () => {
    if (Platform.OS === 'web') {
      console.log('Widget Info: Real Android home screen widgets require a native app build and cannot be created in Expo Go. However, you can use the floating button (red circle) that stays on screen or add this app to your home screen as a PWA (web app).');
      return;
    }
    
    Alert.alert(
      'Android Home Screen Widget',
      'Real Android home screen widgets require a native app build and cannot be created in Expo Go.\n\nHowever, you can:\n\n• Use the floating button (red circle) that stays on screen\n• Add this app to your home screen as a PWA (web app)\n• Use the notification system for quick access',
      [
        { text: 'OK', style: 'default' },
        { 
          text: 'Setup Notifications', 
          onPress: setupPersistentNotification,
          style: 'default'
        }
      ]
    );
  };

  const setupPersistentNotification = async () => {
    // @ts-ignore - Platform.OS can be 'web' in React Native Web
    if (Platform.OS === 'web' || !notificationPermission) {
      if (Platform.OS === 'web') {
        console.log('Notifications are not available on web platform.');
      } else {
        Alert.alert('Not Available', 'Notifications are not available on this platform.');
      }
      return;
    }

    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
      
      await Notifications.scheduleNotificationAsync({
        content: {
          title: '🚬 Quick Smoke Tracker',
          body: 'Tap to open the app and log a cigarette',
          data: { action: 'quick_smoke' },
        },
        trigger: null,
      });
      
      Alert.alert('Success', 'Notification created! You can now access the app quickly from your notification panel.');
    } catch (error) {
      console.error('Error setting up notification:', error);
      Alert.alert('Error', 'Failed to setup notification. Please try again.');
    }
  };

  if (compact || floating) {
    return (
      <TouchableOpacity 
        style={[styles.compactWidget, floating && styles.floatingWidget]} 
        onPress={handleQuickSmoke}
        activeOpacity={0.8}
      >
        <Cigarette size={20} color="white" />
        <Text style={styles.compactText}>Log</Text>
      </TouchableOpacity>
    );
  }

  return (
    <View style={styles.widgetContainer}>
      <Text style={styles.widgetTitle}>Quick Actions</Text>
      
      <View style={styles.actionsRow}>
        <TouchableOpacity 
          style={styles.quickButton} 
          onPress={handleQuickSmoke}
          activeOpacity={0.8}
        >
          <Cigarette size={24} color="white" />
          <Text style={styles.quickButtonText}>Log Smoke</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.widgetButton} 
          onPress={showWidgetInfo}
          activeOpacity={0.8}
        >
          <Smartphone size={20} color="#ff6b6b" />
          <Text style={styles.widgetButtonText}>Widget Info</Text>
        </TouchableOpacity>
      </View>
      
      <Text style={styles.countDisplay}>
        Today: {todayCount} cigarettes
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  widgetContainer: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    marginVertical: 10,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  widgetTitle: {
    fontSize: 18,
    fontWeight: 'bold' as const,
    marginBottom: 15,
    color: '#2c3e50',
    textAlign: 'center' as const,
  },
  actionsRow: {
    flexDirection: 'row' as const,
    justifyContent: 'space-around' as const,
    marginBottom: 15,
  },
  quickButton: {
    backgroundColor: '#ff6b6b',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    elevation: 3,
    shadowColor: '#ff6b6b',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  quickButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold' as const,
    marginLeft: 8,
  },
  widgetButton: {
    backgroundColor: '#f8f9fa',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 20,
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    borderWidth: 2,
    borderColor: '#ff6b6b',
  },
  widgetButtonText: {
    color: '#ff6b6b',
    fontSize: 14,
    fontWeight: '600' as const,
    marginLeft: 6,
  },
  countDisplay: {
    textAlign: 'center' as const,
    fontSize: 16,
    color: '#666',
    fontWeight: '500' as const,
  },
  compactWidget: {
    backgroundColor: '#ff6b6b',
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center' as const,
    alignItems: 'center' as const,
    elevation: 8,
    shadowColor: '#ff6b6b',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  floatingWidget: {
    position: 'absolute' as const,
    bottom: 20,
    right: 20,
    zIndex: 1000,
  },
  compactText: {
    color: 'white',
    fontSize: 10,
    fontWeight: 'bold' as const,
    marginTop: 2,
  },
});
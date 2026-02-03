import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Alert,
  Switch,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { useAuthStore } from '../../stores/authStore';
import { COLORS } from '../../utils/api';

// Configure notification handler
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export default function ProfileScreen() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const { t, i18n } = useTranslation();
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [showLanguagePicker, setShowLanguagePicker] = useState(false);

  const languages = [
    { code: 'en', name: 'English', icon: '🇬🇧' },
    { code: 'ha', name: 'Hausa', icon: '🇳🇬' },
    { code: 'yo', name: 'Yoruba', icon: '🇳🇬' },
    { code: 'ig', name: 'Igbo', icon: '🇳🇬' },
  ];

  useEffect(() => {
    checkNotificationPermissions();
  }, []);

  const checkNotificationPermissions = async () => {
    const { status } = await Notifications.getPermissionsAsync();
    setNotificationsEnabled(status === 'granted');
  };

  const toggleNotifications = async (value: boolean) => {
    if (value) {
      // Request permission
      const { status } = await Notifications.requestPermissionsAsync();
      if (status === 'granted') {
        setNotificationsEnabled(true);
        Alert.alert('Success', 'Notifications enabled! You\'ll receive election updates.');
        
        // Schedule a test notification
        if (Device.isDevice) {
          await Notifications.scheduleNotificationAsync({
            content: {
              title: 'Welcome to THE CANDIDATE!',
              body: 'You\'ll receive important election updates here.',
            },
            trigger: { seconds: 2 },
          });
        }
      } else {
        Alert.alert('Permission Denied', 'Please enable notifications in your device settings.');
      }
    } else {
      setNotificationsEnabled(false);
      Alert.alert('Notifications Disabled', 'You won\'t receive election updates.');
    }
  };

  const changeLanguage = async (langCode: string) => {
    await i18n.changeLanguage(langCode);
    setShowLanguagePicker(false);
    Alert.alert('Language Changed', `Language set to ${languages.find(l => l.code === langCode)?.name}`);
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            await logout();
            router.replace('/');
          },
        },
      ]
    );
  };

  const currentLanguage = languages.find(l => l.code === i18n.language) || languages[0];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.avatarContainer}>
            <Ionicons name="person" size={48} color={COLORS.white} />
          </View>
          <Text style={styles.name}>{user?.name}</Text>
          <Text style={styles.email}>{user?.email}</Text>
        </View>

        {/* Profile Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Profile Information</Text>
          
          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <Ionicons name="location" size={20} color={COLORS.primary} />
              <View style={styles.infoText}>
                <Text style={styles.infoLabel}>State of Origin</Text>
                <Text style={styles.infoValue}>{user?.stateOfOrigin}</Text>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.infoRow}>
              <Ionicons name="home" size={20} color={COLORS.primary} />
              <View style={styles.infoText}>
                <Text style={styles.infoLabel}>Resident State</Text>
                <Text style={styles.infoValue}>{user?.residentState}</Text>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.infoRow}>
              <Ionicons
                name={user?.hasPVC ? 'checkmark-circle' : 'close-circle'}
                size={20}
                color={user?.hasPVC ? COLORS.success : COLORS.red}
              />
              <View style={styles.infoText}>
                <Text style={styles.infoLabel}>PVC Status</Text>
                <Text
                  style={[
                    styles.infoValue,
                    { color: user?.hasPVC ? COLORS.success : COLORS.red },
                  ]}
                >
                  {user?.hasPVC ? 'Registered Voter' : 'Not Registered'}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Settings</Text>

          {/* Language */}
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => setShowLanguagePicker(!showLanguagePicker)}
          >
            <Ionicons name="language" size={20} color={COLORS.darkGray} />
            <View style={styles.actionButtonTextContainer}>
              <Text style={styles.actionButtonText}>Language</Text>
              <Text style={styles.actionButtonSubtext}>
                {currentLanguage.icon} {currentLanguage.name}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={COLORS.gray} />
          </TouchableOpacity>

          {/* Language Picker */}
          {showLanguagePicker && (
            <View style={styles.languagePicker}>
              {languages.map((lang) => (
                <TouchableOpacity
                  key={lang.code}
                  style={[
                    styles.languageOption,
                    i18n.language === lang.code && styles.languageOptionActive,
                  ]}
                  onPress={() => changeLanguage(lang.code)}
                >
                  <Text style={styles.languageIcon}>{lang.icon}</Text>
                  <Text style={styles.languageName}>{lang.name}</Text>
                  {i18n.language === lang.code && (
                    <Ionicons name="checkmark" size={20} color={COLORS.primary} />
                  )}
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* Notifications */}
          <View style={styles.actionButton}>
            <Ionicons name="notifications" size={20} color={COLORS.darkGray} />
            <View style={styles.actionButtonTextContainer}>
              <Text style={styles.actionButtonText}>Push Notifications</Text>
              <Text style={styles.actionButtonSubtext}>
                Receive election updates
              </Text>
            </View>
            <Switch
              value={notificationsEnabled}
              onValueChange={toggleNotifications}
              trackColor={{ false: COLORS.lightGray, true: COLORS.primary + '50' }}
              thumbColor={notificationsEnabled ? COLORS.primary : COLORS.gray}
            />
          </View>

          {/* PVC Guide */}
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => router.push('/pvc-guide')}
          >
            <Ionicons name="card" size={20} color={COLORS.darkGray} />
            <Text style={styles.actionButtonText}>PVC Registration Guide</Text>
            <Ionicons name="chevron-forward" size={20} color={COLORS.gray} />
          </TouchableOpacity>

          {/* Political Dictionary */}
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => router.push('/political-dictionary')}
          >
            <Ionicons name="book" size={20} color={COLORS.darkGray} />
            <Text style={styles.actionButtonText}>Political Dictionary</Text>
            <Ionicons name="chevron-forward" size={20} color={COLORS.gray} />
          </TouchableOpacity>

          {/* Debates */}
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => router.push('/debates')}
          >
            <Ionicons name="people" size={20} color={COLORS.darkGray} />
            <Text style={styles.actionButtonText}>Candidate Debates</Text>
            <Ionicons name="chevron-forward" size={20} color={COLORS.gray} />
          </TouchableOpacity>

          {/* Help & Support */}
          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="help-circle" size={20} color={COLORS.darkGray} />
            <Text style={styles.actionButtonText}>Help & Support</Text>
            <Ionicons name="chevron-forward" size={20} color={COLORS.gray} />
          </TouchableOpacity>

          {/* About */}
          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="information-circle" size={20} color={COLORS.darkGray} />
            <Text style={styles.actionButtonText}>About</Text>
            <Ionicons name="chevron-forward" size={20} color={COLORS.gray} />
          </TouchableOpacity>

          {/* Logout */}
          <TouchableOpacity
            style={[styles.actionButton, styles.logoutButton]}
            onPress={handleLogout}
          >
            <Ionicons name="log-out" size={20} color={COLORS.red} />
            <Text style={[styles.actionButtonText, styles.logoutText]}>Logout</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  scrollContent: {
    paddingBottom: 24,
  },
  header: {
    alignItems: 'center',
    paddingVertical: 32,
    paddingHorizontal: 24,
    backgroundColor: COLORS.primary,
  },
  avatarContainer: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: COLORS.white + '30',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  name: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.white,
    marginBottom: 4,
  },
  email: {
    fontSize: 14,
    color: COLORS.white + 'CC',
  },
  section: {
    paddingHorizontal: 24,
    marginTop: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.darkGray,
    marginBottom: 16,
  },
  infoCard: {
    backgroundColor: COLORS.lightGray,
    borderRadius: 16,
    padding: 16,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  infoText: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 12,
    color: COLORS.gray,
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.darkGray,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.white,
    marginVertical: 16,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.lightGray,
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    gap: 12,
  },
  actionButtonTextContainer: {
    flex: 1,
  },
  actionButtonText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.darkGray,
  },
  actionButtonSubtext: {
    fontSize: 12,
    color: COLORS.gray,
    marginTop: 4,
  },
  languagePicker: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    marginBottom: 12,
    overflow: 'hidden',
  },
  languageOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.lightGray,
    gap: 12,
  },
  languageOptionActive: {
    backgroundColor: COLORS.primary + '10',
  },
  languageIcon: {
    fontSize: 24,
  },
  languageName: {
    flex: 1,
    fontSize: 16,
    color: COLORS.darkGray,
  },
  logoutButton: {
    marginTop: 12,
  },
  logoutText: {
    color: COLORS.red,
  },
});

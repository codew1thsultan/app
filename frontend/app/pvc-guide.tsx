import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Linking,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../utils/api';

export default function PVCGuideScreen() {
  const router = useRouter();

  const openINECWebsite = () => {
    Linking.openURL('https://www.inecnigeria.org').catch(() => {
      console.error('Failed to open link');
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-back" size={24} color={COLORS.primary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>PVC Registration Guide</Text>
          <View style={{ width: 40 }} />
        </View>

        {/* Hero Section */}
        <View style={styles.heroSection}>
          <View style={styles.heroIcon}>
            <Ionicons name="card" size={64} color={COLORS.white} />
          </View>
          <Text style={styles.heroTitle}>Get Your PVC Today!</Text>
          <Text style={styles.heroSubtitle}>
            Your voice matters in Nigeria's democracy
          </Text>
        </View>

        {/* What is PVC */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="help-circle" size={24} color={COLORS.primary} />
            <Text style={styles.sectionTitle}>What is PVC?</Text>
          </View>
          <Text style={styles.sectionText}>
            The Permanent Voter's Card (PVC) is your official identification document
            issued by the Independent National Electoral Commission (INEC) that allows
            you to exercise your constitutional right to vote in all Nigerian elections.
          </Text>
        </View>

        {/* Why You Need It */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="alert-circle" size={24} color={COLORS.primary} />
            <Text style={styles.sectionTitle}>Why You Need It</Text>
          </View>
          <Text style={styles.sectionText}>
            Without a PVC, you cannot participate in:
          </Text>
          <View style={styles.listContainer}>
            {[
              'Presidential Elections',
              'Governorship Elections',
              'Senate Elections',
              'House of Representatives Elections',
              'State House of Assembly Elections',
              'Local Government Elections',
            ].map((item, index) => (
              <View key={index} style={styles.listItem}>
                <Ionicons name="checkmark-circle" size={20} color={COLORS.primary} />
                <Text style={styles.listItemText}>{item}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Call to Action */}
        <View style={styles.ctaSection}>
          <TouchableOpacity
            style={styles.ctaButton}
            onPress={openINECWebsite}
            activeOpacity={0.8}
          >
            <Ionicons name="globe" size={20} color={COLORS.white} />
            <Text style={styles.ctaButtonText}>Visit INEC Website</Text>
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.darkGray,
  },
  heroSection: {
    backgroundColor: COLORS.primary,
    paddingVertical: 48,
    paddingHorizontal: 24,
    alignItems: 'center',
    marginBottom: 24,
  },
  heroIcon: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: COLORS.white + '20',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  heroTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.white,
    marginBottom: 8,
  },
  heroSubtitle: {
    fontSize: 16,
    color: COLORS.white + 'CC',
    textAlign: 'center',
  },
  section: {
    paddingHorizontal: 24,
    marginBottom: 32,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 12,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.darkGray,
  },
  sectionText: {
    fontSize: 15,
    lineHeight: 24,
    color: COLORS.darkGray,
    marginBottom: 16,
  },
  listContainer: {
    gap: 12,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  listItemText: {
    flex: 1,
    fontSize: 15,
    color: COLORS.darkGray,
  },
  ctaSection: {
    paddingHorizontal: 24,
  },
  ctaButton: {
    flexDirection: 'row',
    backgroundColor: COLORS.primary,
    paddingVertical: 18,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  ctaButtonText: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: 'bold',
  },
});

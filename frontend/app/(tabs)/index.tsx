import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Animated,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../stores/authStore';
import { COLORS, NIGERIAN_STATES } from '../../utils/api';

const ELECTION_TYPES = [
  { id: 'Presidential', name: 'Presidential', icon: 'trophy', color: '#F59E0B' },
  { id: 'Governorship', name: 'Governorship', icon: 'ribbon', color: '#10B981' },
  { id: 'Senate', name: 'Senate', icon: 'business', color: '#3B82F6' },
  { id: 'House of Representatives', name: 'House of Reps', icon: 'desktop', color: '#8B5CF6' },
  { id: 'House of Assembly', name: 'State Assembly', icon: 'home', color: '#EC4899' },
  { id: 'Local Government Chairman', name: 'LG Chairman', icon: 'location', color: '#14B8A6' },
];

export default function HomeScreen() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const [selectedState, setSelectedState] = useState(user?.residentState || '');
  const [showStatePicker, setShowStatePicker] = useState(false);
  const fadeAnim = new Animated.Value(0);

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();
  }, []);

  const handleElectionSelect = (electionType: string) => {
    if (!selectedState && electionType !== 'Presidential') {
      Alert.alert('Select State', 'Please select a state to view candidates');
      return;
    }
    router.push({
      pathname: '/(tabs)/candidates',
      params: { state: selectedState, position: electionType },
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Welcome back,</Text>
            <Text style={styles.userName}>{user?.name || 'Voter'}!</Text>
          </View>
          <TouchableOpacity style={styles.notificationButton}>
            <Ionicons name="notifications" size={24} color={COLORS.primary} />
          </TouchableOpacity>
        </View>

        {/* PVC Card */}
        {user?.hasPVC ? (
          <View style={[styles.pvcCard, styles.pvcCardActive]}>
            <Ionicons name="checkmark-circle" size={32} color={COLORS.success} />
            <View style={styles.pvcCardText}>
              <Text style={styles.pvcCardTitle}>PVC Holder</Text>
              <Text style={styles.pvcCardSubtitle}>You're ready to vote!</Text>
            </View>
          </View>
        ) : (
          <View style={[styles.pvcCard, styles.pvcCardInactive]}>
            <Ionicons name="alert-circle" size={32} color={COLORS.red} />
            <View style={styles.pvcCardText}>
              <Text style={styles.pvcCardTitle}>Get Your PVC</Text>
              <Text style={styles.pvcCardSubtitle}>Register to vote in elections</Text>
            </View>
            <TouchableOpacity 
              style={styles.learnMoreButton}
              onPress={() => router.push('/pvc-guide')}
            >
              <Text style={styles.learnMoreText}>Learn</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* State Selector */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Your Location</Text>
          <TouchableOpacity
            style={styles.stateSelector}
            onPress={() => setShowStatePicker(!showStatePicker)}
          >
            <Ionicons name="location" size={24} color={COLORS.primary} />
            <Text style={styles.stateSelectorText}>
              {selectedState || 'Select State'}
            </Text>
            <Ionicons
              name={showStatePicker ? 'chevron-up' : 'chevron-down'}
              size={20}
              color={COLORS.gray}
            />
          </TouchableOpacity>

          {/* State Picker */}
          {showStatePicker && (
            <Animated.View style={[styles.statePickerContainer, { opacity: fadeAnim }]}>
              <ScrollView style={styles.statePicker} nestedScrollEnabled>
                {NIGERIAN_STATES.map((state) => (
                  <TouchableOpacity
                    key={state}
                    style={[
                      styles.stateOption,
                      selectedState === state && styles.stateOptionActive,
                    ]}
                    onPress={() => {
                      setSelectedState(state);
                      setShowStatePicker(false);
                    }}
                  >
                    <Text
                      style={[
                        styles.stateOptionText,
                        selectedState === state && styles.stateOptionTextActive,
                      ]}
                    >
                      {state}
                    </Text>
                    {selectedState === state && (
                      <Ionicons name="checkmark" size={20} color={COLORS.primary} />
                    )}
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </Animated.View>
          )}
        </View>

        {/* Election Types */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Select Election Type</Text>
          <View style={styles.electionGrid}>
            {ELECTION_TYPES.map((election) => (
              <TouchableOpacity
                key={election.id}
                style={styles.electionCard}
                onPress={() => handleElectionSelect(election.id)}
                activeOpacity={0.8}
              >
                <View
                  style={[
                    styles.electionIconContainer,
                    { backgroundColor: election.color + '20' },
                  ]}
                >
                  <Ionicons name={election.icon as any} size={32} color={election.color} />
                </View>
                <Text style={styles.electionName}>{election.name}</Text>
                <Ionicons name="arrow-forward" size={16} color={COLORS.gray} />
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Quick Stats */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Stats</Text>
          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>18+</Text>
              <Text style={styles.statLabel}>Parties</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>36+1</Text>
              <Text style={styles.statLabel}>States</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>2027</Text>
              <Text style={styles.statLabel}>Next Election</Text>
            </View>
          </View>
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
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 24,
  },
  greeting: {
    fontSize: 16,
    color: COLORS.gray,
  },
  userName: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginTop: 4,
  },
  notificationButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.lightGray,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pvcCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 24,
    padding: 16,
    borderRadius: 16,
    marginBottom: 24,
  },
  pvcCardActive: {
    backgroundColor: COLORS.success + '20',
  },
  pvcCardInactive: {
    backgroundColor: COLORS.red + '20',
  },
  pvcCardText: {
    flex: 1,
    marginLeft: 12,
  },
  pvcCardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.darkGray,
    marginBottom: 4,
  },
  pvcCardSubtitle: {
    fontSize: 14,
    color: COLORS.gray,
  },
  learnMoreButton: {
    backgroundColor: COLORS.white,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
  },
  learnMoreText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.red,
  },
  section: {
    marginBottom: 24,
    paddingHorizontal: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.darkGray,
    marginBottom: 16,
  },
  stateSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.lightGray,
    padding: 16,
    borderRadius: 16,
    gap: 12,
  },
  stateSelectorText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.darkGray,
  },
  statePickerContainer: {
    marginTop: 8,
    backgroundColor: COLORS.white,
    borderRadius: 16,
    elevation: 5,
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    maxHeight: 300,
  },
  statePicker: {
    maxHeight: 300,
  },
  stateOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.lightGray,
  },
  stateOptionActive: {
    backgroundColor: COLORS.primary + '10',
  },
  stateOptionText: {
    fontSize: 16,
    color: COLORS.darkGray,
  },
  stateOptionTextActive: {
    fontWeight: '600',
    color: COLORS.primary,
  },
  electionGrid: {
    gap: 12,
  },
  electionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.lightGray,
    padding: 16,
    borderRadius: 16,
    gap: 16,
  },
  electionIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  electionName: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.darkGray,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.lightGray,
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: COLORS.gray,
    textAlign: 'center',
  },
});

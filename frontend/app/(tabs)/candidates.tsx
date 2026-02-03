import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Image,
  Alert,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { FlashList } from '@shopify/flash-list';
import { api, COLORS, NIGERIAN_STATES } from '../../utils/api';
import { useAuthStore } from '../../stores/authStore';

interface Candidate {
  id: string;
  fullName: string;
  age: number;
  gender: string;
  politicalParty: string;
  photo?: string;
  partyLogo?: string;
  position: string;
  state?: string;
  approvalRating: number;
  policies: string[];
}

const ELECTION_TYPES = [
  'Presidential',
  'Governorship',
  'Senate',
  'House of Representatives',
  'House of Assembly',
  'Local Government Chairman',
];

export default function CandidatesScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const user = useAuthStore((state) => state.user);
  
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedState, setSelectedState] = useState(params.state as string || user?.residentState || '');
  const [selectedPosition, setSelectedPosition] = useState(params.position as string || 'Presidential');
  const [showStatePicker, setShowStatePicker] = useState(false);
  const [showPositionPicker, setShowPositionPicker] = useState(false);

  useEffect(() => {
    fetchCandidates();
  }, [selectedState, selectedPosition]);

  const fetchCandidates = async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams();
      if (selectedState && selectedPosition !== 'Presidential') {
        queryParams.append('state', selectedState);
      }
      if (selectedPosition) {
        queryParams.append('position', selectedPosition);
      }

      const response = await api.get(`/candidates?${queryParams.toString()}`);
      setCandidates(response.data);
    } catch (error) {
      console.error('Failed to fetch candidates:', error);
      Alert.alert('Error', 'Failed to load candidates');
    } finally {
      setLoading(false);
    }
  };

  const renderCandidateCard = ({ item }: { item: Candidate }) => (
    <TouchableOpacity
      style={styles.candidateCard}
      onPress={() => router.push(`/candidate/${item.id}`)}
      activeOpacity={0.8}
    >
      {/* Avatar */}
      <View style={styles.candidateAvatar}>
        {item.photo ? (
          <Image source={{ uri: item.photo }} style={styles.avatarImage} />
        ) : (
          <Ionicons name="person" size={48} color={COLORS.primary} />
        )}
      </View>

      {/* Info */}
      <View style={styles.candidateInfo}>
        <Text style={styles.candidateName} numberOfLines={1}>
          {item.fullName}
        </Text>
        <Text style={styles.candidateParty} numberOfLines={1}>
          {item.politicalParty}
        </Text>
        
        {/* Rating */}
        <View style={styles.ratingContainer}>
          <Ionicons name="star" size={16} color="#F59E0B" />
          <Text style={styles.ratingText}>{item.approvalRating}% Approval</Text>
        </View>

        {/* Key Policy */}
        {item.policies && item.policies.length > 0 && (
          <View style={styles.policyTag}>
            <Ionicons name="document-text" size={12} color={COLORS.primary} />
            <Text style={styles.policyText} numberOfLines={1}>
              {item.policies[0]}
            </Text>
          </View>
        )}
      </View>

      {/* Arrow */}
      <Ionicons name="chevron-forward" size={24} color={COLORS.gray} />
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Candidates</Text>
        <TouchableOpacity
          style={styles.filterButton}
          onPress={() => {}}
        >
          <Ionicons name="funnel" size={20} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      {/* Filters */}
      <View style={styles.filters}>
        {/* Position Selector */}
        <TouchableOpacity
          style={styles.filterChip}
          onPress={() => setShowPositionPicker(!showPositionPicker)}
        >
          <Text style={styles.filterChipText}>{selectedPosition}</Text>
          <Ionicons name="chevron-down" size={16} color={COLORS.primary} />
        </TouchableOpacity>

        {/* State Selector - only for non-presidential */}
        {selectedPosition !== 'Presidential' && (
          <TouchableOpacity
            style={styles.filterChip}
            onPress={() => setShowStatePicker(!showStatePicker)}
          >
            <Text style={styles.filterChipText}>
              {selectedState || 'Select State'}
            </Text>
            <Ionicons name="chevron-down" size={16} color={COLORS.primary} />
          </TouchableOpacity>
        )}
      </View>

      {/* Position Picker */}
      {showPositionPicker && (
        <ScrollView style={styles.pickerModal} nestedScrollEnabled>
          {ELECTION_TYPES.map((type) => (
            <TouchableOpacity
              key={type}
              style={[
                styles.pickerOption,
                selectedPosition === type && styles.pickerOptionActive,
              ]}
              onPress={() => {
                setSelectedPosition(type);
                setShowPositionPicker(false);
              }}
            >
              <Text
                style={[
                  styles.pickerOptionText,
                  selectedPosition === type && styles.pickerOptionTextActive,
                ]}
              >
                {type}
              </Text>
              {selectedPosition === type && (
                <Ionicons name="checkmark" size={20} color={COLORS.primary} />
              )}
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}

      {/* State Picker */}
      {showStatePicker && (
        <ScrollView style={styles.pickerModal} nestedScrollEnabled>
          {NIGERIAN_STATES.map((state) => (
            <TouchableOpacity
              key={state}
              style={[
                styles.pickerOption,
                selectedState === state && styles.pickerOptionActive,
              ]}
              onPress={() => {
                setSelectedState(state);
                setShowStatePicker(false);
              }}
            >
              <Text
                style={[
                  styles.pickerOptionText,
                  selectedState === state && styles.pickerOptionTextActive,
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
      )}

      {/* Candidates List */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Loading candidates...</Text>
        </View>
      ) : candidates.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="people-outline" size={64} color={COLORS.gray} />
          <Text style={styles.emptyTitle}>No candidates found</Text>
          <Text style={styles.emptyText}>
            Try selecting a different position or state
          </Text>
        </View>
      ) : (
        <FlashList
          data={candidates}
          renderItem={renderCandidateCard}
          estimatedItemSize={120}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 16,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  filterButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.lightGray,
    justifyContent: 'center',
    alignItems: 'center',
  },
  filters: {
    flexDirection: 'row',
    paddingHorizontal: 24,
    paddingBottom: 16,
    gap: 8,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.lightGray,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 8,
  },
  filterChipText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.darkGray,
  },
  pickerModal: {
    maxHeight: 300,
    marginHorizontal: 24,
    marginBottom: 16,
    backgroundColor: COLORS.white,
    borderRadius: 16,
    elevation: 5,
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  pickerOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.lightGray,
  },
  pickerOptionActive: {
    backgroundColor: COLORS.primary + '10',
  },
  pickerOptionText: {
    fontSize: 16,
    color: COLORS.darkGray,
  },
  pickerOptionTextActive: {
    fontWeight: '600',
    color: COLORS.primary,
  },
  listContent: {
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  candidateCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.lightGray,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    gap: 16,
  },
  candidateAvatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  candidateInfo: {
    flex: 1,
    gap: 4,
  },
  candidateName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.darkGray,
  },
  candidateParty: {
    fontSize: 14,
    color: COLORS.gray,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  ratingText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#F59E0B',
  },
  policyTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 4,
    alignSelf: 'flex-start',
    marginTop: 4,
  },
  policyText: {
    fontSize: 11,
    color: COLORS.primary,
    fontWeight: '500',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },
  loadingText: {
    fontSize: 16,
    color: COLORS.gray,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.darkGray,
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: COLORS.gray,
    textAlign: 'center',
  },
});

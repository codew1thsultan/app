import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Picker } from '@react-native-picker/picker';
import { api, COLORS, NIGERIAN_STATES } from '../../utils/api';

interface Candidate {
  id: string;
  fullName: string;
  politicalParty: string;
  age: number;
  education: string;
  experience: string;
  approvalRating: number;
  policies: string[];
  achievements: string[];
}

const ELECTION_TYPES = [
  'Presidential',
  'Governorship',
  'Senate',
  'House of Representatives',
  'House of Assembly',
];

export default function CompareScreen() {
  const [selectedElection, setSelectedElection] = useState('Presidential');
  const [selectedState, setSelectedState] = useState('Lagos');
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [candidate1, setCandidate1] = useState<Candidate | null>(null);
  const [candidate2, setCandidate2] = useState<Candidate | null>(null);
  const [selectedId1, setSelectedId1] = useState('');
  const [selectedId2, setSelectedId2] = useState('');

  useEffect(() => {
    fetchCandidates();
  }, [selectedElection, selectedState]);

  const fetchCandidates = async () => {
    try {
      const params = new URLSearchParams();
      params.append('position', selectedElection);
      if (selectedElection !== 'Presidential') {
        params.append('state', selectedState);
      }
      const response = await api.get(`/candidates?${params.toString()}`);
      setCandidates(response.data);
    } catch (error) {
      console.error('Failed to fetch candidates:', error);
    }
  };

  const loadCandidateDetails = async (id: string, slot: 1 | 2) => {
    try {
      const response = await api.get(`/candidates/${id}`);
      if (slot === 1) {
        setCandidate1(response.data);
      } else {
        setCandidate2(response.data);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to load candidate details');
    }
  };

  const handleCompare = () => {
    if (selectedId1 && selectedId2) {
      loadCandidateDetails(selectedId1, 1);
      loadCandidateDetails(selectedId2, 2);
    } else {
      Alert.alert('Select Both', 'Please select two candidates to compare');
    }
  };

  const handleClear = () => {
    setCandidate1(null);
    setCandidate2(null);
    setSelectedId1('');
    setSelectedId2('');
  };

  const renderComparisonRow = (label: string, value1: any, value2: any) => (
    <View style={styles.comparisonRow}>
      <View style={styles.comparisonCell}>
        <Text style={styles.comparisonValue}>{value1}</Text>
      </View>
      <View style={styles.comparisonLabel}>
        <Text style={styles.comparisonLabelText}>{label}</Text>
      </View>
      <View style={styles.comparisonCell}>
        <Text style={styles.comparisonValue}>{value2}</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Compare Candidates</Text>
        </View>

        {/* Filters */}
        <View style={styles.section}>
          <View style={styles.pickerContainer}>
            <Text style={styles.label}>Election Type</Text>
            <View style={styles.pickerWrapper}>
              <Picker
                selectedValue={selectedElection}
                onValueChange={(value) => {
                  setSelectedElection(value);
                  handleClear();
                }}
                style={styles.picker}
              >
                {ELECTION_TYPES.map((type) => (
                  <Picker.Item key={type} label={type} value={type} />
                ))}
              </Picker>
            </View>
          </View>

          {selectedElection !== 'Presidential' && (
            <View style={styles.pickerContainer}>
              <Text style={styles.label}>State</Text>
              <View style={styles.pickerWrapper}>
                <Picker
                  selectedValue={selectedState}
                  onValueChange={(value) => {
                    setSelectedState(value);
                    handleClear();
                  }}
                  style={styles.picker}
                >
                  {NIGERIAN_STATES.map((state) => (
                    <Picker.Item key={state} label={state} value={state} />
                  ))}
                </Picker>
              </View>
            </View>
          )}
        </View>

        {/* Candidate Selectors */}
        {!candidate1 || !candidate2 ? (
          <View style={styles.section}>
            <View style={styles.pickerContainer}>
              <Text style={styles.label}>First Candidate</Text>
              <View style={styles.pickerWrapper}>
                <Picker
                  selectedValue={selectedId1}
                  onValueChange={setSelectedId1}
                  style={styles.picker}
                >
                  <Picker.Item label="Select candidate" value="" />
                  {candidates.map((candidate) => (
                    <Picker.Item
                      key={candidate.id}
                      label={candidate.fullName}
                      value={candidate.id}
                    />
                  ))}
                </Picker>
              </View>
            </View>

            <View style={styles.pickerContainer}>
              <Text style={styles.label}>Second Candidate</Text>
              <View style={styles.pickerWrapper}>
                <Picker
                  selectedValue={selectedId2}
                  onValueChange={setSelectedId2}
                  style={styles.picker}
                >
                  <Picker.Item label="Select candidate" value="" />
                  {candidates
                    .filter((c) => c.id !== selectedId1)
                    .map((candidate) => (
                      <Picker.Item
                        key={candidate.id}
                        label={candidate.fullName}
                        value={candidate.id}
                      />
                    ))}
                </Picker>
              </View>
            </View>

            <View style={styles.buttonRow}>
              <TouchableOpacity
                style={[
                  styles.compareButton,
                  (!selectedId1 || !selectedId2) && styles.compareButtonDisabled,
                ]}
                onPress={handleCompare}
                disabled={!selectedId1 || !selectedId2}
              >
                <Text style={styles.compareButtonText}>Compare</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <>
            {/* Comparison Header */}
            <View style={styles.comparisonHeader}>
              <View style={styles.candidateHeaderCard}>
                <Ionicons name="person-circle" size={64} color={COLORS.primary} />
                <Text style={styles.candidateHeaderName} numberOfLines={2}>
                  {candidate1.fullName}
                </Text>
                <Text style={styles.candidateHeaderParty} numberOfLines={1}>
                  {candidate1.politicalParty}
                </Text>
              </View>
              
              <View style={styles.vsContainer}>
                <Text style={styles.vsText}>VS</Text>
              </View>

              <View style={styles.candidateHeaderCard}>
                <Ionicons name="person-circle" size={64} color={COLORS.primary} />
                <Text style={styles.candidateHeaderName} numberOfLines={2}>
                  {candidate2.fullName}
                </Text>
                <Text style={styles.candidateHeaderParty} numberOfLines={1}>
                  {candidate2.politicalParty}
                </Text>
              </View>
            </View>

            {/* Comparison Table */}
            <View style={styles.comparisonTable}>
              {renderComparisonRow('Age', `${candidate1.age} years`, `${candidate2.age} years`)}
              {renderComparisonRow(
                'Approval',
                `${candidate1.approvalRating}%`,
                `${candidate2.approvalRating}%`
              )}
              {renderComparisonRow(
                'Education',
                candidate1.education.substring(0, 50) + '...',
                candidate2.education.substring(0, 50) + '...'
              )}
              {renderComparisonRow(
                'Top Policy',
                candidate1.policies[0] || 'N/A',
                candidate2.policies[0] || 'N/A'
              )}
              {renderComparisonRow(
                'Key Achievement',
                candidate1.achievements[0] || 'N/A',
                candidate2.achievements[0] || 'N/A'
              )}
            </View>

            {/* Clear Button */}
            <View style={styles.section}>
              <TouchableOpacity style={styles.clearButton} onPress={handleClear}>
                <Ionicons name="close-circle" size={20} color={COLORS.red} />
                <Text style={styles.clearButtonText}>Clear & Compare Others</Text>
              </TouchableOpacity>
            </View>
          </>
        )}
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
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 16,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  section: {
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  pickerContainer: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.darkGray,
    marginBottom: 8,
  },
  pickerWrapper: {
    backgroundColor: COLORS.lightGray,
    borderRadius: 16,
    overflow: 'hidden',
  },
  picker: {
    height: 56,
  },
  buttonRow: {
    gap: 12,
  },
  compareButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
  },
  compareButtonDisabled: {
    opacity: 0.5,
  },
  compareButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: 'bold',
  },
  clearButton: {
    flexDirection: 'row',
    backgroundColor: COLORS.lightGray,
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  clearButtonText: {
    color: COLORS.red,
    fontSize: 16,
    fontWeight: '600',
  },
  comparisonHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 24,
    gap: 8,
  },
  candidateHeaderCard: {
    flex: 1,
    backgroundColor: COLORS.lightGray,
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
  },
  candidateHeaderName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.darkGray,
    textAlign: 'center',
    marginTop: 8,
  },
  candidateHeaderParty: {
    fontSize: 11,
    color: COLORS.gray,
    textAlign: 'center',
    marginTop: 4,
  },
  vsContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  vsText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: 'bold',
  },
  comparisonTable: {
    paddingHorizontal: 16,
    gap: 12,
  },
  comparisonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.lightGray,
    borderRadius: 12,
    overflow: 'hidden',
  },
  comparisonCell: {
    flex: 1,
    padding: 12,
  },
  comparisonLabel: {
    width: 100,
    backgroundColor: COLORS.primary,
    padding: 12,
    alignItems: 'center',
  },
  comparisonLabelText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  comparisonValue: {
    fontSize: 12,
    color: COLORS.darkGray,
    textAlign: 'center',
  },
});

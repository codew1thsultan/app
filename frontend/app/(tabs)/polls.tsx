import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BarChart } from 'react-native-gifted-charts';
import { Picker } from '@react-native-picker/picker';
import { api, COLORS, NIGERIAN_STATES } from '../../utils/api';
import { useAuthStore } from '../../stores/authStore';

interface Candidate {
  id: string;
  fullName: string;
  politicalParty: string;
}

interface PollResult {
  candidateId: string;
  candidateName: string;
  votes: number;
  percentage: number;
}

const ELECTION_TYPES = [
  'Presidential',
  'Governorship',
  'Senate',
  'House of Representatives',
  'House of Assembly',
];

export default function PollsScreen() {
  const user = useAuthStore((state) => state.user);
  const [selectedElection, setSelectedElection] = useState('Presidential');
  const [selectedState, setSelectedState] = useState(user?.residentState || 'Lagos');
  const [selectedCandidate, setSelectedCandidate] = useState('');
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [results, setResults] = useState<PollResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasVoted, setHasVoted] = useState(false);

  useEffect(() => {
    fetchCandidates();
    fetchResults();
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

  const fetchResults = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.append('electionType', selectedElection);
      if (selectedElection !== 'Presidential') {
        params.append('state', selectedState);
      }
      const response = await api.get(`/polls/results?${params.toString()}`);
      setResults(response.data);
    } catch (error) {
      console.error('Failed to fetch results:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleVote = async () => {
    if (!selectedCandidate) {
      Alert.alert('Select Candidate', 'Please select a candidate to vote for');
      return;
    }

    try {
      await api.post('/polls/vote', {
        candidateId: selectedCandidate,
        userId: user?.id,
        state: selectedState,
        electionType: selectedElection,
      });
      
      setHasVoted(true);
      Alert.alert('Success', 'Your vote has been recorded!');
      fetchResults();
    } catch (error) {
      Alert.alert('Error', 'Failed to record vote');
    }
  };

  const chartData = results.map((result, index) => ({
    value: result.votes,
    label: result.candidateName.split(' ')[0],
    frontColor: index === 0 ? COLORS.primary : ['#3B82F6', '#F59E0B', '#EF4444', '#8B5CF6'][index % 4],
  }));

  const totalVotes = results.reduce((sum, r) => sum + r.votes, 0);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Polls & Analytics</Text>
        </View>

        {/* Vote Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Cast Your Vote</Text>
          
          {/* Election Type Picker */}
          <View style={styles.pickerContainer}>
            <Text style={styles.label}>Election Type</Text>
            <View style={styles.pickerWrapper}>
              <Picker
                selectedValue={selectedElection}
                onValueChange={(value) => {
                  setSelectedElection(value);
                  setSelectedCandidate('');
                  setHasVoted(false);
                }}
                style={styles.picker}
              >
                {ELECTION_TYPES.map((type) => (
                  <Picker.Item key={type} label={type} value={type} />
                ))}
              </Picker>
            </View>
          </View>

          {/* State Picker - only for non-presidential */}
          {selectedElection !== 'Presidential' && (
            <View style={styles.pickerContainer}>
              <Text style={styles.label}>State</Text>
              <View style={styles.pickerWrapper}>
                <Picker
                  selectedValue={selectedState}
                  onValueChange={(value) => {
                    setSelectedState(value);
                    setSelectedCandidate('');
                    setHasVoted(false);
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

          {/* Candidate Picker */}
          {candidates.length > 0 && (
            <View style={styles.pickerContainer}>
              <Text style={styles.label}>Who do you support?</Text>
              <View style={styles.pickerWrapper}>
                <Picker
                  selectedValue={selectedCandidate}
                  onValueChange={setSelectedCandidate}
                  style={styles.picker}
                >
                  <Picker.Item label="Select Candidate" value="" />
                  {candidates.map((candidate) => (
                    <Picker.Item
                      key={candidate.id}
                      label={`${candidate.fullName} (${candidate.politicalParty})`}
                      value={candidate.id}
                    />
                  ))}
                </Picker>
              </View>
            </View>
          )}

          {/* Vote Button */}
          <TouchableOpacity
            style={[
              styles.voteButton,
              (!selectedCandidate || hasVoted) && styles.voteButtonDisabled,
            ]}
            onPress={handleVote}
            disabled={!selectedCandidate || hasVoted}
            activeOpacity={0.8}
          >
            <Ionicons
              name={hasVoted ? 'checkmark-circle' : 'radio-button-on'}
              size={20}
              color={COLORS.white}
            />
            <Text style={styles.voteButtonText}>
              {hasVoted ? 'You Voted!' : 'Cast Vote'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Results Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Poll Results</Text>
          
          {loading ? (
            <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 32 }} />
          ) : results.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Ionicons name="bar-chart-outline" size={64} color={COLORS.gray} />
              <Text style={styles.emptyTitle}>No poll results yet</Text>
              <Text style={styles.emptyText}>Be the first to vote!</Text>
            </View>
          ) : (
            <>
              {/* Total Votes */}
              <View style={styles.statsCard}>
                <Ionicons name="people" size={24} color={COLORS.primary} />
                <View style={styles.statsText}>
                  <Text style={styles.statsLabel}>Total Votes</Text>
                  <Text style={styles.statsValue}>{totalVotes.toLocaleString()}</Text>
                </View>
              </View>

              {/* Bar Chart */}
              <View style={styles.chartContainer}>
                <BarChart
                  data={chartData}
                  width={320}
                  height={220}
                  barWidth={40}
                  spacing={20}
                  roundedTop
                  roundedBottom
                  hideRules
                  xAxisThickness={0}
                  yAxisThickness={0}
                  yAxisTextStyle={{ color: COLORS.gray }}
                  noOfSections={4}
                  maxValue={Math.max(...chartData.map(d => d.value)) * 1.2}
                />
              </View>

              {/* Results List */}
              <View style={styles.resultsContainer}>
                {results.map((result, index) => (
                  <View key={result.candidateId} style={styles.resultCard}>
                    <View style={styles.resultRank}>
                      <Text style={styles.resultRankText}>{index + 1}</Text>
                    </View>
                    <View style={styles.resultInfo}>
                      <Text style={styles.resultName} numberOfLines={1}>
                        {result.candidateName}
                      </Text>
                      <Text style={styles.resultVotes}>
                        {result.votes.toLocaleString()} votes
                      </Text>
                    </View>
                    <View style={styles.resultPercentage}>
                      <Text style={styles.resultPercentageText}>
                        {result.percentage}%
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
            </>
          )}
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
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.darkGray,
    marginBottom: 16,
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
  voteButton: {
    backgroundColor: COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 16,
    marginTop: 8,
    gap: 8,
  },
  voteButtonDisabled: {
    opacity: 0.5,
  },
  voteButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: 'bold',
  },
  statsCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.lightGray,
    padding: 20,
    borderRadius: 16,
    marginBottom: 24,
    gap: 16,
  },
  statsText: {
    flex: 1,
  },
  statsLabel: {
    fontSize: 14,
    color: COLORS.gray,
    marginBottom: 4,
  },
  statsValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  chartContainer: {
    alignItems: 'center',
    marginVertical: 24,
    backgroundColor: COLORS.lightGray,
    padding: 16,
    borderRadius: 16,
  },
  resultsContainer: {
    gap: 12,
  },
  resultCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.lightGray,
    padding: 16,
    borderRadius: 16,
    gap: 12,
  },
  resultRank: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  resultRankText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: 'bold',
  },
  resultInfo: {
    flex: 1,
  },
  resultName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.darkGray,
    marginBottom: 4,
  },
  resultVotes: {
    fontSize: 12,
    color: COLORS.gray,
  },
  resultPercentage: {
    backgroundColor: COLORS.white,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  resultPercentageText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  emptyContainer: {
    alignItems: 'center',
    padding: 48,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.darkGray,
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: COLORS.gray,
  },
});

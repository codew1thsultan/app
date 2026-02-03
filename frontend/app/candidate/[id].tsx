import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  SafeAreaView,
  Linking,
  Alert,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { api, COLORS } from '../../utils/api';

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
  biography: string;
  education: string;
  experience: string;
  policies: string[];
  achievements: string[];
  controversies: string[];
  socialMedia: { [key: string]: string };
  runningMate?: { name: string; position: string };
  approvalRating: number;
}

export default function CandidateDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const [candidate, setCandidate] = useState<Candidate | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'about' | 'policies' | 'achievements' | 'controversies'>('about');

  useEffect(() => {
    fetchCandidate();
  }, [id]);

  const fetchCandidate = async () => {
    try {
      const response = await api.get(`/candidates/${id}`);
      setCandidate(response.data);
    } catch (error) {
      console.error('Failed to fetch candidate:', error);
      Alert.alert('Error', 'Failed to load candidate details');
      router.back();
    } finally {
      setLoading(false);
    }
  };

  const handleSocialMedia = (platform: string, url: string) => {
    Linking.openURL(url).catch(() => {
      Alert.alert('Error', 'Could not open link');
    });
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      </SafeAreaView>
    );
  }

  if (!candidate) {
    return null;
  }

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
          <Text style={styles.headerTitle}>Candidate Profile</Text>
          <View style={{ width: 40 }} />
        </View>

        {/* Profile Section */}
        <View style={styles.profileSection}>
          <View style={styles.avatar}>
            <Ionicons name="person" size={64} color={COLORS.white} />
          </View>
          <Text style={styles.name}>{candidate.fullName}</Text>
          <Text style={styles.party}>{candidate.politicalParty}</Text>
          <Text style={styles.position}>{candidate.position}</Text>
          {candidate.state && (
            <Text style={styles.state}>{candidate.state} State</Text>
          )}

          {/* Stats */}
          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text style={styles.statValue}>{candidate.age}</Text>
              <Text style={styles.statLabel}>Age</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statValue}>{candidate.approvalRating}%</Text>
              <Text style={styles.statLabel}>Approval</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statValue}>{candidate.gender}</Text>
              <Text style={styles.statLabel}>Gender</Text>
            </View>
          </View>

          {/* Running Mate */}
          {candidate.runningMate && (
            <View style={styles.runningMateBox}>
              <Ionicons name="people" size={20} color={COLORS.primary} />
              <View style={{ flex: 1 }}>
                <Text style={styles.runningMateLabel}>Running Mate</Text>
                <Text style={styles.runningMateName}>{candidate.runningMate.name}</Text>
                <Text style={styles.runningMatePosition}>{candidate.runningMate.position}</Text>
              </View>
            </View>
          )}
        </View>

        {/* Tabs */}
        <View style={styles.tabs}>
          {[
            { key: 'about', label: 'About', icon: 'information-circle' },
            { key: 'policies', label: 'Policies', icon: 'document-text' },
            { key: 'achievements', label: 'Wins', icon: 'trophy' },
            { key: 'controversies', label: 'Issues', icon: 'alert-circle' },
          ].map((tab) => (
            <TouchableOpacity
              key={tab.key}
              style={[
                styles.tab,
                activeTab === tab.key && styles.tabActive,
              ]}
              onPress={() => setActiveTab(tab.key as any)}
            >
              <Ionicons
                name={tab.icon as any}
                size={20}
                color={activeTab === tab.key ? COLORS.primary : COLORS.gray}
              />
              <Text
                style={[
                  styles.tabText,
                  activeTab === tab.key && styles.tabTextActive,
                ]}
              >
                {tab.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Content */}
        <View style={styles.content}>
          {activeTab === 'about' && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Biography</Text>
              <Text style={styles.sectionText}>{candidate.biography}</Text>

              <Text style={styles.sectionTitle}>Education</Text>
              <Text style={styles.sectionText}>{candidate.education}</Text>

              <Text style={styles.sectionTitle}>Experience</Text>
              <Text style={styles.sectionText}>{candidate.experience}</Text>

              {/* Social Media */}
              {Object.keys(candidate.socialMedia).length > 0 && (
                <>
                  <Text style={styles.sectionTitle}>Follow on Social Media</Text>
                  <View style={styles.socialMediaRow}>
                    {Object.entries(candidate.socialMedia).map(([platform, handle]) => (
                      <TouchableOpacity
                        key={platform}
                        style={styles.socialButton}
                        onPress={() => handleSocialMedia(platform, handle)}
                      >
                        <Ionicons
                          name={platform === 'twitter' ? 'logo-twitter' : 'logo-facebook'}
                          size={20}
                          color={COLORS.primary}
                        />
                        <Text style={styles.socialButtonText}>{handle}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </>
              )}
            </View>
          )}

          {activeTab === 'policies' && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Campaign Policies & Promises</Text>
              {candidate.policies.map((policy, index) => (
                <View key={index} style={styles.listItem}>
                  <View style={styles.bulletPoint} />
                  <Text style={styles.listItemText}>{policy}</Text>
                </View>
              ))}
            </View>
          )}

          {activeTab === 'achievements' && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Key Achievements</Text>
              {candidate.achievements.map((achievement, index) => (
                <View key={index} style={styles.listItem}>
                  <Ionicons name="checkmark-circle" size={20} color={COLORS.success} />
                  <Text style={styles.listItemText}>{achievement}</Text>
                </View>
              ))}
            </View>
          )}

          {activeTab === 'controversies' && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Controversies & Criticisms</Text>
              {candidate.controversies.map((controversy, index) => (
                <View key={index} style={styles.listItem}>
                  <Ionicons name="warning" size={20} color={COLORS.red} />
                  <Text style={styles.listItemText}>{controversy}</Text>
                </View>
              ))}
            </View>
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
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
  profileSection: {
    alignItems: 'center',
    paddingVertical: 24,
    paddingHorizontal: 24,
    backgroundColor: COLORS.primary,
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: COLORS.primary + 'CC',
    borderWidth: 4,
    borderColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  name: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.white,
    textAlign: 'center',
    marginBottom: 4,
  },
  party: {
    fontSize: 16,
    color: COLORS.white + 'CC',
    textAlign: 'center',
    marginBottom: 8,
  },
  position: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.white,
    backgroundColor: COLORS.white + '20',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 12,
    marginBottom: 4,
  },
  state: {
    fontSize: 12,
    color: COLORS.white + 'CC',
  },
  statsRow: {
    flexDirection: 'row',
    marginTop: 24,
    gap: 16,
  },
  statBox: {
    alignItems: 'center',
    backgroundColor: COLORS.white + '20',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.white,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: COLORS.white + 'CC',
  },
  runningMateBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    padding: 16,
    borderRadius: 12,
    marginTop: 16,
    gap: 12,
    width: '100%',
  },
  runningMateLabel: {
    fontSize: 12,
    color: COLORS.gray,
    marginBottom: 4,
  },
  runningMateName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.darkGray,
  },
  runningMatePosition: {
    fontSize: 12,
    color: COLORS.gray,
  },
  tabs: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.lightGray,
    paddingHorizontal: 24,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    gap: 4,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabActive: {
    borderBottomColor: COLORS.primary,
  },
  tabText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.gray,
  },
  tabTextActive: {
    color: COLORS.primary,
  },
  content: {
    paddingHorizontal: 24,
    paddingTop: 24,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.darkGray,
    marginBottom: 12,
    marginTop: 8,
  },
  sectionText: {
    fontSize: 15,
    lineHeight: 24,
    color: COLORS.darkGray,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
    gap: 12,
  },
  bulletPoint: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.primary,
    marginTop: 8,
  },
  listItemText: {
    flex: 1,
    fontSize: 15,
    lineHeight: 22,
    color: COLORS.darkGray,
  },
  socialMediaRow: {
    gap: 12,
  },
  socialButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.lightGray,
    padding: 12,
    borderRadius: 12,
    gap: 8,
  },
  socialButtonText: {
    fontSize: 14,
    color: COLORS.primary,
    fontWeight: '600',
  },
});

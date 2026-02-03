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
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../utils/api';

interface Debate {
  id: string;
  title: string;
  date: string;
  location: string;
  participants: string[];
  summary: string;
  keyPoints: string[];
  moderator?: string;
  type: string; // Presidential, Governorship, etc.
}

const DEBATES: Debate[] = [
  {
    id: '1',
    title: '2027 Presidential Debate - First Edition',
    date: 'January 15, 2027',
    location: 'Lagos Continental Hotel',
    participants: ['Bola Tinubu (APC)', 'Atiku Abubakar (PDP)', 'Peter Obi (LP)', 'Rabiu Kwankwaso (NNPP)'],
    summary: 'The first presidential debate for 2027 focused on economic recovery, security challenges, and youth unemployment. Candidates presented their visions for Nigeria\'s future and engaged in heated discussions about fuel subsidy, currency policy, and job creation.',
    keyPoints: [
      'Tinubu defended current economic reforms and fuel subsidy removal, citing long-term benefits',
      'Atiku proposed economic restructuring and devolution of power to states',
      'Peter Obi emphasized production over consumption and criticized wasteful government spending',
      'Kwankwaso highlighted education and infrastructure development in Kano as a model',
      'All candidates agreed on the need for electoral reforms and INEC independence',
    ],
    moderator: 'Kadaria Ahmed',
    type: 'Presidential',
  },
  {
    id: '2',
    title: 'Lagos Governorship Debate 2027',
    date: 'February 5, 2027',
    location: 'Nigerian Institute of International Affairs, Lagos',
    participants: ['Babajide Sanwo-Olu (APC)', 'Opposition Candidates'],
    summary: 'Lagos governorship candidates debated critical issues facing Africa\'s largest city including traffic congestion, housing crisis, flooding, and waste management. The incumbent governor defended his record while opponents criticized slow pace of development.',
    keyPoints: [
      'Sanwo-Olu highlighted completion of Blue Line rail and ongoing Red Line construction',
      'Candidates debated solutions to Lagos traffic: some proposed more roads, others pushed for mass transit',
      'Housing affordability emerged as major concern with proposals ranging from subsidies to private partnerships',
      'Flood management strategies discussed including drainage systems and urban planning reforms',
      'All agreed on need to expand IGR without over-taxing residents',
    ],
    moderator: 'Seun Okinbaloye',
    type: 'Governorship',
  },
  {
    id: '3',
    title: 'Town Hall: Security & Insecurity in Nigeria',
    date: 'December 10, 2026',
    location: 'Abuja International Conference Centre',
    participants: ['Multiple Presidential Candidates'],
    summary: 'A town hall-style debate focused exclusively on Nigeria\'s security challenges including banditry, terrorism, kidnapping, and farmer-herder conflicts. Citizens asked direct questions about candidates\' plans to restore peace.',
    keyPoints: [
      'Candidates proposed different approaches: military solutions vs community policing vs addressing root causes',
      'Discussion on state police: supporters cited need for local security, opponents worried about abuse',
      'Technology and intelligence gathering highlighted as key to modern security',
      'Border security and weapons smuggling addressed with proposals for better monitoring',
      'Economic solutions proposed: youth employment to reduce recruitment into criminal groups',
    ],
    moderator: 'Chamberlain Usoh',
    type: 'Presidential',
  },
];

export default function DebatesScreen() {
  const router = useRouter();
  const [selectedDebate, setSelectedDebate] = useState<Debate | null>(null);
  const [filter, setFilter] = useState('All');

  const filteredDebates = DEBATES.filter(
    (debate) => filter === 'All' || debate.type === filter
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => {
              if (selectedDebate) {
                setSelectedDebate(null);
              } else {
                router.back();
              }
            }}
          >
            <Ionicons name="arrow-back" size={24} color={COLORS.primary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Candidate Debates</Text>
          <View style={{ width: 40 }} />
        </View>

        {!selectedDebate ? (
          <>
            {/* Hero Section */}
            <View style={styles.heroSection}>
              <View style={styles.heroIcon}>
                <Ionicons name="people" size={64} color={COLORS.white} />
              </View>
              <Text style={styles.heroTitle}>Watch Democracy in Action</Text>
              <Text style={styles.heroSubtitle}>
                Summaries of key debates and discussions
              </Text>
            </View>

            {/* Filter */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filterContainer}
            >
              {['All', 'Presidential', 'Governorship'].map((type) => (
                <TouchableOpacity
                  key={type}
                  style={[
                    styles.filterChip,
                    filter === type && styles.filterChipActive,
                  ]}
                  onPress={() => setFilter(type)}
                >
                  <Text
                    style={[
                      styles.filterChipText,
                      filter === type && styles.filterChipTextActive,
                    ]}
                  >
                    {type}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* Debates List */}
            <View style={styles.debatesSection}>
              {filteredDebates.length === 0 ? (
                <View style={styles.emptyContainer}>
                  <Ionicons name="calendar-outline" size={64} color={COLORS.gray} />
                  <Text style={styles.emptyTitle}>No debates yet</Text>
                  <Text style={styles.emptyText}>Check back for upcoming debates</Text>
                </View>
              ) : (
                filteredDebates.map((debate) => (
                  <TouchableOpacity
                    key={debate.id}
                    style={styles.debateCard}
                    onPress={() => setSelectedDebate(debate)}
                    activeOpacity={0.8}
                  >
                    <View style={styles.debateCardHeader}>
                      <View style={styles.debateTypeContainer}>
                        <Ionicons
                          name={debate.type === 'Presidential' ? 'trophy' : 'ribbon'}
                          size={20}
                          color={COLORS.primary}
                        />
                        <Text style={styles.debateType}>{debate.type}</Text>
                      </View>
                      <View style={styles.dateContainer}>
                        <Ionicons name="calendar" size={16} color={COLORS.gray} />
                        <Text style={styles.dateText}>{debate.date}</Text>
                      </View>
                    </View>

                    <Text style={styles.debateTitle}>{debate.title}</Text>
                    
                    <View style={styles.locationContainer}>
                      <Ionicons name="location" size={16} color={COLORS.gray} />
                      <Text style={styles.locationText}>{debate.location}</Text>
                    </View>

                    <View style={styles.participantsContainer}>
                      <Ionicons name="people" size={16} color={COLORS.gray} />
                      <Text style={styles.participantsText}>
                        {debate.participants.length} participants
                      </Text>
                    </View>

                    <View style={styles.readMoreContainer}>
                      <Text style={styles.readMoreText}>Read Summary</Text>
                      <Ionicons name="chevron-forward" size={20} color={COLORS.primary} />
                    </View>
                  </TouchableOpacity>
                ))
              )}
            </View>
          </>
        ) : (
          /* Debate Detail */
          <View style={styles.detailContainer}>
            <View style={styles.detailHeader}>
              <View style={styles.detailTypeContainer}>
                <Ionicons
                  name={selectedDebate.type === 'Presidential' ? 'trophy' : 'ribbon'}
                  size={24}
                  color={COLORS.white}
                />
                <Text style={styles.detailType}>{selectedDebate.type} Debate</Text>
              </View>
            </View>

            <View style={styles.detailContent}>
              <Text style={styles.detailTitle}>{selectedDebate.title}</Text>

              <View style={styles.detailMetaRow}>
                <View style={styles.detailMeta}>
                  <Ionicons name="calendar" size={20} color={COLORS.primary} />
                  <Text style={styles.detailMetaText}>{selectedDebate.date}</Text>
                </View>
                <View style={styles.detailMeta}>
                  <Ionicons name="location" size={20} color={COLORS.primary} />
                  <Text style={styles.detailMetaText}>{selectedDebate.location}</Text>
                </View>
              </View>

              {selectedDebate.moderator && (
                <View style={styles.moderatorContainer}>
                  <Ionicons name="mic" size={20} color={COLORS.primary} />
                  <View>
                    <Text style={styles.moderatorLabel}>Moderator</Text>
                    <Text style={styles.moderatorName}>{selectedDebate.moderator}</Text>
                  </View>
                </View>
              )}

              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Participants</Text>
                <View style={styles.participantsList}>
                  {selectedDebate.participants.map((participant, index) => (
                    <View key={index} style={styles.participantItem}>
                      <Ionicons name="person-circle" size={24} color={COLORS.primary} />
                      <Text style={styles.participantName}>{participant}</Text>
                    </View>
                  ))}
                </View>
              </View>

              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Summary</Text>
                <Text style={styles.summaryText}>{selectedDebate.summary}</Text>
              </View>

              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Key Points</Text>
                {selectedDebate.keyPoints.map((point, index) => (
                  <View key={index} style={styles.keyPointItem}>
                    <View style={styles.keyPointBullet}>
                      <Text style={styles.keyPointNumber}>{index + 1}</Text>
                    </View>
                    <Text style={styles.keyPointText}>{point}</Text>
                  </View>
                ))}
              </View>
            </View>
          </View>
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
    paddingVertical: 40,
    paddingHorizontal: 24,
    alignItems: 'center',
    marginBottom: 24,
  },
  heroIcon: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: COLORS.white + '20',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  heroTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.white,
    marginBottom: 8,
  },
  heroSubtitle: {
    fontSize: 14,
    color: COLORS.white + 'CC',
    textAlign: 'center',
  },
  filterContainer: {
    paddingHorizontal: 24,
    paddingBottom: 16,
    gap: 8,
  },
  filterChip: {
    backgroundColor: COLORS.lightGray,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
  },
  filterChipActive: {
    backgroundColor: COLORS.primary,
  },
  filterChipText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.darkGray,
  },
  filterChipTextActive: {
    color: COLORS.white,
  },
  debatesSection: {
    paddingHorizontal: 24,
  },
  debateCard: {
    backgroundColor: COLORS.lightGray,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
  },
  debateCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  debateTypeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    gap: 6,
  },
  debateType: {
    fontSize: 12,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  dateText: {
    fontSize: 12,
    color: COLORS.gray,
  },
  debateTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.darkGray,
    marginBottom: 12,
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  locationText: {
    fontSize: 14,
    color: COLORS.gray,
  },
  participantsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 12,
  },
  participantsText: {
    fontSize: 14,
    color: COLORS.gray,
  },
  readMoreContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 4,
  },
  readMoreText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.primary,
  },
  detailContainer: {
    flex: 1,
  },
  detailHeader: {
    backgroundColor: COLORS.primary,
    paddingVertical: 24,
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  detailTypeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  detailType: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  detailContent: {
    paddingHorizontal: 24,
  },
  detailTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.darkGray,
    marginBottom: 20,
  },
  detailMetaRow: {
    gap: 16,
    marginBottom: 20,
  },
  detailMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  detailMetaText: {
    fontSize: 14,
    color: COLORS.darkGray,
  },
  moderatorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.lightGray,
    padding: 16,
    borderRadius: 12,
    gap: 12,
    marginBottom: 24,
  },
  moderatorLabel: {
    fontSize: 12,
    color: COLORS.gray,
    marginBottom: 4,
  },
  moderatorName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.darkGray,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.darkGray,
    marginBottom: 12,
  },
  participantsList: {
    gap: 12,
  },
  participantItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.lightGray,
    padding: 12,
    borderRadius: 12,
    gap: 12,
  },
  participantName: {
    fontSize: 15,
    color: COLORS.darkGray,
    fontWeight: '500',
  },
  summaryText: {
    fontSize: 15,
    lineHeight: 24,
    color: COLORS.darkGray,
  },
  keyPointItem: {
    flexDirection: 'row',
    marginBottom: 16,
    gap: 12,
  },
  keyPointBullet: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  keyPointNumber: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  keyPointText: {
    flex: 1,
    fontSize: 15,
    lineHeight: 22,
    color: COLORS.darkGray,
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

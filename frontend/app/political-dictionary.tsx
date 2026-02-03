import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../utils/api';

interface DictionaryTerm {
  term: string;
  definition: string;
  example?: string;
  category: string;
}

const POLITICAL_TERMS: DictionaryTerm[] = [
  {
    term: 'INEC',
    definition: 'Independent National Electoral Commission - The body responsible for conducting elections in Nigeria. INEC organizes federal, state, and local government elections, registers voters, and ensures free and fair electoral processes.',
    example: 'INEC announced the 2027 election timetable.',
    category: 'Organizations',
  },
  {
    term: 'PVC',
    definition: 'Permanent Voter\'s Card - An official identification card issued by INEC that allows Nigerian citizens to vote in elections. It contains biometric data and must be presented at polling units.',
    example: 'You need your PVC to vote in the 2027 elections.',
    category: 'Electoral Process',
  },
  {
    term: 'Coalition',
    definition: 'A temporary alliance of political parties or candidates to achieve a common goal, often to increase chances of winning an election. Parties may merge votes or support each other\'s candidates.',
    example: 'Opposition parties formed a coalition to challenge the incumbent.',
    category: 'Political Terms',
  },
  {
    term: 'Recall',
    definition: 'A constitutional process allowing constituents to remove an elected representative before the end of their term. Requires signatures from at least 50% of registered voters in the constituency.',
    example: 'Citizens initiated a recall process against their senator.',
    category: 'Political Terms',
  },
  {
    term: 'Electoral College',
    definition: 'In Nigeria, this refers to the system where voters elect representatives who form government. The President must win majority votes and at least 25% in two-thirds of states.',
    category: 'Electoral Process',
  },
  {
    term: 'Polling Unit',
    definition: 'The smallest voting location where registered voters cast their ballots. Each polling unit serves a specific geographic area and has a designated Presiding Officer.',
    example: 'My polling unit is at the primary school near my house.',
    category: 'Electoral Process',
  },
  {
    term: 'Electoral Act',
    definition: 'The law governing electoral processes in Nigeria. It defines procedures for elections, party registration, campaign financing, and dispute resolution.',
    category: 'Laws & Regulations',
  },
  {
    term: 'Running Mate',
    definition: 'A candidate chosen to run alongside a main candidate, typically for Vice President or Deputy Governor positions. They campaign together and serve if elected.',
    example: 'The presidential candidate announced his running mate.',
    category: 'Political Terms',
  },
  {
    term: 'Constituency',
    definition: 'A geographic area represented by an elected official. Nigeria has senatorial, federal, and state constituencies for different levels of representation.',
    example: 'Lagos has 3 senatorial constituencies.',
    category: 'Political Terms',
  },
  {
    term: 'Manifesto',
    definition: 'A public declaration of policies and intentions by a political party or candidate. It outlines their plans if elected to office.',
    example: 'The party released its manifesto for the 2027 elections.',
    category: 'Political Terms',
  },
  {
    term: 'Incumbent',
    definition: 'The current holder of a political office who is seeking re-election. Incumbents often have advantages like name recognition and resources.',
    example: 'The incumbent governor is running for a second term.',
    category: 'Political Terms',
  },
  {
    term: 'Tribunal',
    definition: 'A court that hears election petition cases. The Election Petition Tribunal resolves disputes arising from election results and can order re-elections.',
    example: 'The candidate challenged the results at the tribunal.',
    category: 'Laws & Regulations',
  },
  {
    term: 'Federal Character',
    definition: 'A constitutional principle requiring fair representation of all Nigerian states and ethnic groups in government appointments and institutions.',
    category: 'Constitutional Terms',
  },
  {
    term: 'Zoning',
    definition: 'An informal power-sharing arrangement within political parties where offices rotate between regions or zones to ensure balance and inclusivity.',
    example: 'The party adopted a zoning formula for its presidential ticket.',
    category: 'Political Terms',
  },
  {
    term: 'Electoral Offence',
    definition: 'Illegal activities during elections such as vote buying, ballot stuffing, violence, or impersonation. These are punishable under the Electoral Act.',
    category: 'Laws & Regulations',
  },
  {
    term: 'Political Party',
    definition: 'An organized group seeking political power through elections. Nigeria has 18 registered political parties including APC, PDP, LP, and NNPP.',
    example: 'She joined the Labour Party last year.',
    category: 'Organizations',
  },
  {
    term: 'Primary Election',
    definition: 'Internal party elections to select candidates who will represent the party in general elections. Methods include direct, indirect, and consensus.',
    example: 'The party conducted primaries to choose its governorship candidate.',
    category: 'Electoral Process',
  },
  {
    term: 'Campaign',
    definition: 'Organized efforts by candidates and parties to win voter support. Includes rallies, advertisements, debates, and door-to-door canvassing.',
    example: 'The presidential campaign kicked off in January.',
    category: 'Political Terms',
  },
];

const CATEGORIES = ['All', 'Organizations', 'Electoral Process', 'Political Terms', 'Laws & Regulations', 'Constitutional Terms'];

export default function PoliticalDictionaryScreen() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [expandedTerm, setExpandedTerm] = useState<string | null>(null);

  const filteredTerms = POLITICAL_TERMS.filter((term) => {
    const matchesSearch = term.term.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         term.definition.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || term.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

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
          <Text style={styles.headerTitle}>Political Dictionary</Text>
          <View style={{ width: 40 }} />
        </View>

        {/* Hero Section */}
        <View style={styles.heroSection}>
          <View style={styles.heroIcon}>
            <Ionicons name="book" size={64} color={COLORS.white} />
          </View>
          <Text style={styles.heroTitle}>Learn Nigerian Politics</Text>
          <Text style={styles.heroSubtitle}>
            Understanding key political terms and concepts
          </Text>
        </View>

        {/* Search Bar */}
        <View style={styles.searchSection}>
          <View style={styles.searchBar}>
            <Ionicons name="search" size={20} color={COLORS.gray} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search terms..."
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholderTextColor={COLORS.gray}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')}>
                <Ionicons name="close-circle" size={20} color={COLORS.gray} />
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Category Filters */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoriesContainer}
        >
          {CATEGORIES.map((category) => (
            <TouchableOpacity
              key={category}
              style={[
                styles.categoryChip,
                selectedCategory === category && styles.categoryChipActive,
              ]}
              onPress={() => setSelectedCategory(category)}
            >
              <Text
                style={[
                  styles.categoryChipText,
                  selectedCategory === category && styles.categoryChipTextActive,
                ]}
              >
                {category}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Terms List */}
        <View style={styles.termsSection}>
          <Text style={styles.resultsCount}>
            {filteredTerms.length} term{filteredTerms.length !== 1 ? 's' : ''} found
          </Text>

          {filteredTerms.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Ionicons name="search-outline" size={64} color={COLORS.gray} />
              <Text style={styles.emptyTitle}>No terms found</Text>
              <Text style={styles.emptyText}>Try a different search or category</Text>
            </View>
          ) : (
            filteredTerms.map((term, index) => (
              <TouchableOpacity
                key={index}
                style={styles.termCard}
                onPress={() => setExpandedTerm(expandedTerm === term.term ? null : term.term)}
                activeOpacity={0.8}
              >
                <View style={styles.termHeader}>
                  <View style={styles.termTitleContainer}>
                    <Text style={styles.termTitle}>{term.term}</Text>
                    <View style={styles.categoryBadge}>
                      <Text style={styles.categoryBadgeText}>{term.category}</Text>
                    </View>
                  </View>
                  <Ionicons
                    name={expandedTerm === term.term ? 'chevron-up' : 'chevron-down'}
                    size={24}
                    color={COLORS.primary}
                  />
                </View>

                {expandedTerm === term.term && (
                  <View style={styles.termContent}>
                    <View style={styles.definitionContainer}>
                      <Ionicons name="information-circle" size={20} color={COLORS.primary} />
                      <Text style={styles.definitionLabel}>Definition</Text>
                    </View>
                    <Text style={styles.definitionText}>{term.definition}</Text>

                    {term.example && (
                      <>
                        <View style={styles.exampleContainer}>
                          <Ionicons name="bulb" size={20} color="#F59E0B" />
                          <Text style={styles.exampleLabel}>Example</Text>
                        </View>
                        <Text style={styles.exampleText}>{term.example}</Text>
                      </>
                    )}
                  </View>
                )}
              </TouchableOpacity>
            ))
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
  searchSection: {
    paddingHorizontal: 24,
    marginBottom: 16,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.lightGray,
    borderRadius: 16,
    paddingHorizontal: 16,
    height: 48,
    gap: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: COLORS.darkGray,
  },
  categoriesContainer: {
    paddingHorizontal: 24,
    paddingBottom: 16,
    gap: 8,
  },
  categoryChip: {
    backgroundColor: COLORS.lightGray,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
  },
  categoryChipActive: {
    backgroundColor: COLORS.primary,
  },
  categoryChipText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.darkGray,
  },
  categoryChipTextActive: {
    color: COLORS.white,
  },
  termsSection: {
    paddingHorizontal: 24,
  },
  resultsCount: {
    fontSize: 14,
    color: COLORS.gray,
    marginBottom: 16,
  },
  termCard: {
    backgroundColor: COLORS.lightGray,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  termHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  termTitleContainer: {
    flex: 1,
  },
  termTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: 8,
  },
  categoryBadge: {
    backgroundColor: COLORS.white,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  categoryBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.primary,
  },
  termContent: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.white,
  },
  definitionContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  definitionLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  definitionText: {
    fontSize: 15,
    lineHeight: 22,
    color: COLORS.darkGray,
    marginBottom: 16,
  },
  exampleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  exampleLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#F59E0B',
  },
  exampleText: {
    fontSize: 14,
    fontStyle: 'italic',
    color: COLORS.gray,
    backgroundColor: COLORS.white,
    padding: 12,
    borderRadius: 8,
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

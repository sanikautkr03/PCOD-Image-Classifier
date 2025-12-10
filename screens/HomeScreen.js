// src/screens/HomeScreen.js
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Header from '../components/common/Header';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import { COLORS } from '../constants/colors';
import { useCycleData } from '../hooks/useFirebaseData';

const HomeScreen = ({ navigation }) => {
  const { cycleData } = useCycleData();
  const [currentDate] = useState(new Date());

  // 🩸 Calculate cycle day
  const calculateCycleDay = () => {
    if (!cycleData || !cycleData.lastPeriodDate) return 1;
    const lastPeriod = new Date(cycleData.lastPeriodDate);
    const diffTime = Math.abs(currentDate - lastPeriod);
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  // 🔮 Determine phase
  const getCyclePhase = (day) => {
    if (day <= 5) return { phase: 'Menstrual', color: COLORS.periodActive };
    if (day <= 13) return { phase: 'Follicular', color: COLORS.info };
    if (day <= 15) return { phase: 'Ovulation', color: COLORS.ovulation };
    return { phase: 'Luteal', color: COLORS.tertiary };
  };

  const cycleDay = calculateCycleDay();
  const currentPhase = getCyclePhase(cycleDay);

  // 🔹 INSIGHT CARD COMPONENT (clickable)
  const InsightCard = ({ title, value, subtitle, icon, colors, onPress }) => (
    <TouchableOpacity style={styles.insightCard} onPress={onPress}>
      <LinearGradient colors={colors} style={styles.insightGradient}>
        <Text style={styles.insightIcon}>{icon}</Text>
        <Text style={styles.insightValue}>{value}</Text>
        <Text style={styles.insightTitle}>{title}</Text>
        {subtitle && <Text style={styles.insightSubtitle}>{subtitle}</Text>}
      </LinearGradient>
    </TouchableOpacity>
  );

  // 🔹 QUICK ACTION BUTTON COMPONENT
  const QuickActionButton = ({ title, icon, onPress, colors }) => (
    <TouchableOpacity style={styles.quickActionButton} onPress={onPress}>
      <LinearGradient colors={colors} style={styles.quickActionGradient}>
        <Text style={styles.quickActionIcon}>{icon}</Text>
        <Text style={styles.quickActionText}>{title}</Text>
      </LinearGradient>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <Header
        title="Hello! 👋"
        subtitle="How are you feeling today?"
        rightIcon="⚙️"
        onRightIconPress={() => navigation.navigate('Profile')}
      />

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* 🩸 Cycle Status */}
        <Card>
          <View style={styles.cycleStatus}>
            <View style={styles.cycleInfo}>
              <Text style={styles.cycleTitle}>Your Cycle</Text>
              <Text style={styles.cycleDay}>Day {cycleDay}</Text>
              <Text style={[styles.cyclePhase, { color: currentPhase.color }]}>
                {currentPhase.phase} Phase
              </Text>
            </View>
            <View style={styles.cycleVisualization}>
              <View style={styles.cycleCircle}>
                <Text style={styles.cycleDayLarge}>{cycleDay}</Text>
              </View>
            </View>
          </View>
        </Card>

        {/* 💡 Today's Insights */}
        <Text style={styles.sectionTitle}>Today's Insights</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.insightsContainer}
        >
          <InsightCard
            title="Symptoms"
            value="Log Now"
            icon="📝"
            colors={COLORS.gradientPrimary}
            onPress={() => navigation.navigate('Symptoms')}
          />
          <InsightCard
            title="Fertility"
            value={cycleDay === 14 ? 'High' : 'Low'}
            subtitle="Chance to conceive"
            icon="💊"
            colors={COLORS.gradientSecondary}
            onPress={() => navigation.navigate('Cycle')}
          />
          <InsightCard
            title="PCOD Risk"
            value="Check"
            icon="🔮"
            colors={COLORS.gradientMixed}
            onPress={() => navigation.navigate('Prediction')}
          />
          <InsightCard
            title="Discharge"
            value="Decreased"
            icon="💧"
            colors={COLORS.gradientTertiary}
            onPress={() => navigation.navigate('Symptoms')}
          />
        </ScrollView>

        {/* ⚡ Quick Actions */}
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.quickActions}>
          <QuickActionButton
            title="Track Period"
            icon="🩸"
            onPress={() => navigation.navigate('Cycle')}
            colors={COLORS.gradientSecondary}
          />
          <QuickActionButton
            title="Log Symptoms"
            icon="📊"
            onPress={() => navigation.navigate('Symptoms')}
            colors={COLORS.gradientPrimary}
          />
        </View>

        <View style={styles.quickActions}>
          <QuickActionButton
            title="PCOD Risk"
            icon="🔮"
            onPress={() => navigation.navigate('Prediction')}
            colors={COLORS.gradientMixed}
          />
          <QuickActionButton
            title="FAQ Bot"
            icon="🤖"
            onPress={() => navigation.navigate('FAQBotScreen')}
            colors={COLORS.gradientTertiary}
          />
        </View>

        {/* 🏥 Health Reminder */}
        <Card style={styles.reminderCard}>
          <LinearGradient
            colors={['#F3E8FF', '#EDE9FE']}
            style={styles.reminderGradient}
          >
            <Text style={styles.reminderIcon}>🏥</Text>
            <Text style={styles.reminderTitle}>Health Checkup Reminder</Text>
            <Text style={styles.reminderText}>
              It's time for your regular gynecological checkup. Book an
              appointment with your healthcare provider.
            </Text>
            <Button
              title="Schedule Appointment"
              style={styles.reminderButton}
              gradient={COLORS.gradientPrimary}
            />
          </LinearGradient>
        </Card>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { flex: 1, paddingHorizontal: 20 },
  cycleStatus: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cycleInfo: { flex: 1 },
  cycleTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  cycleDay: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  cyclePhase: {
    fontSize: 16,
    fontWeight: '500',
    marginTop: 4,
  },
  cycleVisualization: { alignItems: 'center' },
  cycleCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.lightBackground,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: COLORS.primary,
  },
  cycleDayLarge: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginTop: 24,
    marginBottom: 16,
  },
  insightsContainer: { marginBottom: 8 },
  insightCard: { marginRight: 16, borderRadius: 20, overflow: 'hidden' },
  insightGradient: {
    padding: 20,
    width: 140,
    height: 120,
    justifyContent: 'center',
    alignItems: 'center',
  },
  insightIcon: { fontSize: 24, marginBottom: 8 },
  insightValue: { fontSize: 18, fontWeight: 'bold', color: COLORS.textWhite },
  insightTitle: {
    fontSize: 14,
    color: COLORS.textWhite,
    textAlign: 'center',
    marginTop: 4,
  },
  insightSubtitle: {
    fontSize: 12,
    color: COLORS.textWhite,
    opacity: 0.8,
    textAlign: 'center',
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  quickActionButton: { flex: 0.48, borderRadius: 15, overflow: 'hidden' },
  quickActionGradient: {
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 100,
  },
  quickActionIcon: { fontSize: 32, marginBottom: 8 },
  quickActionText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textWhite,
    textAlign: 'center',
  },
  reminderCard: { marginTop: 8, marginBottom: 32, padding: 0 },
  reminderGradient: { padding: 20, borderRadius: 15 },
  reminderIcon: { fontSize: 40, textAlign: 'center', marginBottom: 12 },
  reminderTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary,
    textAlign: 'center',
    marginBottom: 8,
  },
  reminderText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 16,
  },
  reminderButton: { alignSelf: 'center' },
});

export default HomeScreen;
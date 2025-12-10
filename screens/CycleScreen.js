// src/screens/CycleScreen.js
import React, {useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import {Calendar} from 'react-native-calendars';
import { LinearGradient } from 'expo-linear-gradient';
import Header from '../components/common/Header';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import {COLORS} from '../constants/colors';
import {FLOW_INTENSITY} from '../constants/symptoms';
import {useCycleData} from '../hooks/useCycleData';

const CycleScreen = () => {
  const {cycleData, updateCycleData, addPeriodDay} = useCycleData();
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedFlow, setSelectedFlow] = useState('medium');
  const [showFlowSelector, setShowFlowSelector] = useState(false);

  const formatDateString = (date) => {
    return date.toISOString().split('T')[0];
  };

  const handleDatePress = (day) => {
    setSelectedDate(day.dateString);
    setShowFlowSelector(true);
  };

  const handleFlowSelection = (flowType) => {
    if (selectedDate) {
      addPeriodDay(selectedDate, flowType);
      setShowFlowSelector(false);
      setSelectedDate(null);
    }
  };

  const getMarkedDates = () => {
    const marked = {};
    
    // Mark period days
    cycleData.periodDays?.forEach(day => {
      marked[day.date] = {
        selected: true,
        selectedColor: COLORS.periodActive,
        selectedTextColor: COLORS.textWhite,
      };
    });

    // Mark predicted fertile window
    if (cycleData.lastPeriodDate) {
      const lastPeriod = new Date(cycleData.lastPeriodDate);
      for (let i = 10; i <= 17; i++) {
        const fertileDate = new Date(lastPeriod);
        fertileDate.setDate(fertileDate.getDate() + i);
        const dateString = formatDateString(fertileDate);
        
        if (!marked[dateString]) {
          marked[dateString] = {
            marked: true,
            dotColor: COLORS.fertileWindow,
          };
        }
      }

      // Mark ovulation day
      const ovulationDate = new Date(lastPeriod);
      ovulationDate.setDate(ovulationDate.getDate() + 14);
      const ovulationString = formatDateString(ovulationDate);
      
      marked[ovulationString] = {
        ...marked[ovulationString],
        marked: true,
        dotColor: COLORS.ovulation,
      };
    }

    // Mark selected date
    if (selectedDate) {
      marked[selectedDate] = {
        ...marked[selectedDate],
        selected: true,
        selectedColor: COLORS.primary,
        selectedTextColor: COLORS.textWhite,
      };
    }

    return marked;
  };

  const calculateNextPeriod = () => {
    if (!cycleData.lastPeriodDate) return 'Unknown';
    const lastPeriod = new Date(cycleData.lastPeriodDate);
    const nextPeriod = new Date(lastPeriod);
    nextPeriod.setDate(nextPeriod.getDate() + (cycleData.averageCycle || 28));
    
    const today = new Date();
    const diffTime = nextPeriod - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return 'Overdue';
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Tomorrow';
    return `${diffDays} days`;
  };

  const FlowSelector = () => (
    <Card style={styles.flowSelector}>
      <Text style={styles.flowTitle}>Select Flow Intensity</Text>
      <Text style={styles.flowDate}>Date: {selectedDate}</Text>
      <View style={styles.flowOptions}>
        {FLOW_INTENSITY.map(flow => (
          <TouchableOpacity
            key={flow.id}
            style={[
              styles.flowOption,
              {backgroundColor: flow.color},
              selectedFlow === flow.id && styles.selectedFlowOption,
            ]}
            onPress={() => setSelectedFlow(flow.id)}>
            <Text style={styles.flowOptionText}>{flow.name}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <View style={styles.flowActions}>
        <Button
          title="Cancel"
          onPress={() => setShowFlowSelector(false)}
          style={styles.flowButton}
          gradient={[COLORS.textSecondary, COLORS.textLight]}
        />
        <Button
          title="Save"
          onPress={() => handleFlowSelection(selectedFlow)}
          style={styles.flowButton}
          gradient={COLORS.gradientSecondary}
        />
      </View>
    </Card>
  );

  return (
    <View style={styles.container}>
      <Header
        title="Cycle Tracking"
        subtitle="Track your menstrual cycle"
        gradient={COLORS.gradientSecondary}
      />

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Cycle Overview */}
        <Card>
          <View style={styles.cycleOverview}>
            <View style={styles.overviewItem}>
              <Text style={styles.overviewLabel}>Next Period</Text>
              <Text style={styles.overviewValue}>{calculateNextPeriod()}</Text>
            </View>
            <View style={styles.overviewItem}>
              <Text style={styles.overviewLabel}>Cycle Length</Text>
              <Text style={styles.overviewValue}>
                {cycleData.averageCycle || 28} days
              </Text>
            </View>
            <View style={styles.overviewItem}>
              <Text style={styles.overviewLabel}>Period Length</Text>
              <Text style={styles.overviewValue}>
                {cycleData.averagePeriod || 5} days
              </Text>
            </View>
          </View>
        </Card>

        {/* Calendar */}
        <Card>
          <Text style={styles.sectionTitle}>Period Calendar</Text>
          <Calendar
            onDayPress={handleDatePress}
            markedDates={getMarkedDates()}
            theme={{
              backgroundColor: COLORS.cardBackground,
              calendarBackground: COLORS.cardBackground,
              textSectionTitleColor: COLORS.textPrimary,
              selectedDayBackgroundColor: COLORS.primary,
              selectedDayTextColor: COLORS.textWhite,
              todayTextColor: COLORS.primary,
              dayTextColor: COLORS.textPrimary,
              textDisabledColor: COLORS.textLight,
              dotColor: COLORS.primary,
              selectedDotColor: COLORS.textWhite,
              arrowColor: COLORS.primary,
              monthTextColor: COLORS.textPrimary,
              textDayFontWeight: '500',
              textMonthFontWeight: 'bold',
              textDayHeaderFontWeight: '600',
            }}
          />
        </Card>

        {/* Legend */}
        <Card>
          <Text style={styles.sectionTitle}>Legend</Text>
          <View style={styles.legend}>
            <LegendItem
              color={COLORS.periodActive}
              label="Period Days"
              icon="🩸"
            />
            <LegendItem
              color={COLORS.fertileWindow}
              label="Fertile Window"
              icon="🌱"
            />
            <LegendItem
              color={COLORS.ovulation}
              label="Ovulation"
              icon="🥚"
            />
          </View>
        </Card>

        {/* Cycle Stats */}
        <Card>
          <Text style={styles.sectionTitle}>Cycle Statistics</Text>
          <View style={styles.stats}>
            <StatItem
              title="Average Cycle"
              value={`${cycleData.averageCycle || 28} days`}
              icon="📅"
              colors={COLORS.gradientPrimary}
            />
            <StatItem
              title="Last Period"
              value={cycleData.lastPeriodDate ? 
                new Date(cycleData.lastPeriodDate).toLocaleDateString() : 
                'Not tracked'
              }
              icon="🩸"
              colors={COLORS.gradientSecondary}
            />
          </View>
        </Card>

        {/* Quick Actions */}
        <Card>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.quickActions}>
            <Button
              title="Start Period Today"
              onPress={() => {
                const today = formatDateString(new Date());
                updateCycleData({lastPeriodDate: today});
                Alert.alert('Success', 'Period started today!');
              }}
              gradient={COLORS.gradientSecondary}
              style={styles.actionButton}
            />
            <Button
              title="End Period"
              onPress={() => {
                Alert.alert('Success', 'Period ended!');
              }}
              gradient={COLORS.gradientPrimary}
              style={styles.actionButton}
            />
          </View>
        </Card>

        {showFlowSelector && <FlowSelector />}
      </ScrollView>
    </View>
  );
};

const LegendItem = ({color, label, icon}) => (
  <View style={styles.legendItem}>
    <View style={[styles.legendColor, {backgroundColor: color}]}>
      <Text style={styles.legendIcon}>{icon}</Text>
    </View>
    <Text style={styles.legendLabel}>{label}</Text>
  </View>
);

const StatItem = ({title, value, icon, colors}) => (
  <View style={styles.statItem}>
    <LinearGradient colors={colors} style={styles.statGradient}>
      <Text style={styles.statIcon}>{icon}</Text>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statTitle}>{title}</Text>
    </LinearGradient>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  cycleOverview: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  overviewItem: {
    alignItems: 'center',
  },
  overviewLabel: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  overviewValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 16,
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  legendItem: {
    alignItems: 'center',
  },
  legendColor: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  legendIcon: {
    fontSize: 16,
  },
  legendLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  stats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statItem: {
    flex: 0.48,
    borderRadius: 15,
    overflow: 'hidden',
  },
  statGradient: {
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 100,
  },
  statIcon: {
    fontSize: 24,
    marginBottom: 8,
  },
  statValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.textWhite,
    textAlign: 'center',
  },
  statTitle: {
    fontSize: 12,
    color: COLORS.textWhite,
    opacity: 0.9,
    marginTop: 4,
    textAlign: 'center',
  },
  quickActions: {
    gap: 12,
  },
  actionButton: {
    marginVertical: 4,
  },
  flowSelector: {
    marginTop: 20,
    marginBottom: 32,
  },
  flowTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
    textAlign: 'center',
    marginBottom: 8,
  },
  flowDate: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: 20,
  },
  flowOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  flowOption: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 20,
    marginBottom: 8,
    width: '48%',
    alignItems: 'center',
  },
  selectedFlowOption: {
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  flowOptionText: {
    color: COLORS.textWhite,
    fontWeight: '600',
  },
  flowActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  flowButton: {
    flex: 1,
  },
});

export default CycleScreen;
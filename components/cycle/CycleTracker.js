// src/components/cycle/CycleTracker.js
import React from 'react';
import {View, Text, StyleSheet} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import {COLORS} from '../../constants/colors';
import {useCycleData} from '../../hooks/useCycleData';

const CycleTracker = () => {
  const {cycleData} = useCycleData();

  const calculateCycleDay = () => {
    if (!cycleData.lastPeriodDate) return 1;
    const lastPeriod = new Date(cycleData.lastPeriodDate);
    const today = new Date();
    const diffTime = today - lastPeriod;
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const cycleDay = calculateCycleDay();

  const getPhase = (day) => {
    if (day <= 5) return {name: 'Menstrual', color: COLORS.periodActive};
    if (day <= 13) return {name: 'Follicular', color: COLORS.info};
    if (day <= 15) return {name: 'Ovulation', color: COLORS.ovulation};
    return {name: 'Luteal', color: COLORS.tertiary};
  };

  const phase = getPhase(cycleDay);

  return (
    <LinearGradient colors={COLORS.gradientPrimary} style={styles.container}>
      <Text style={styles.title}>Cycle Day</Text>
      <Text style={styles.day}>{cycleDay}</Text>
      <Text style={[styles.phase, {color: phase.color}]}>
        {phase.name} Phase
      </Text>
      <Text style={styles.length}>
        Avg Cycle: {cycleData.averageCycle || 28} days
      </Text>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 14,
    color: COLORS.textWhite,
    marginBottom: 4,
  },
  day: {
    fontSize: 36,
    fontWeight: 'bold',
    color: COLORS.textWhite,
  },
  phase: {
    fontSize: 16,
    fontWeight: '600',
    marginVertical: 6,
  },
  length: {
    fontSize: 12,
    color: COLORS.textWhite,
    opacity: 0.9,
  },
});

export default CycleTracker;
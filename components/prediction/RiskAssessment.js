// src/components/prediction/RiskAssessment.js
import React from 'react';
import {View, Text, StyleSheet} from 'react-native';
import {COLORS} from '../../constants/colors';

const RiskAssessment = ({riskLevel = 'Unknown', score = null}) => {
  const getColor = () => {
    if (score === null) return COLORS.textSecondary;
    if (score < 30) return COLORS.success;
    if (score < 70) return COLORS.warning;
    return COLORS.error;
  };

  const getText = () => {
    if (score === null) return 'No assessment yet';
    if (score < 30) return 'Low Risk';
    if (score < 70) return 'Moderate Risk';
    return 'High Risk';
  };

  return (
    <View style={styles.container}>
      <View style={[styles.circle, {backgroundColor: getColor()}]}>
        <Text style={styles.score}>{score !== null ? `${score}%` : '---'}</Text>
      </View>
      <Text style={styles.level}>{getText()}</Text>
      <Text style={styles.tip}>
        {score >= 70
          ? '⚠️ Consider consulting a doctor soon.'
          : score >= 30
          ? '🟡 Maintain a healthy lifestyle and track regularly.'
          : '✅ Keep up with your healthy habits!'}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  circle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  score: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.textWhite,
  },
  level: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  tip: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    paddingHorizontal: 16,
    lineHeight: 20,
  },
});

export default RiskAssessment;
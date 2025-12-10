// src/components/symptoms/SymptomCard.js
import React from 'react';
import {View, Text, StyleSheet, TouchableOpacity} from 'react-native';
import {COLORS} from '../../constants/colors';

const SymptomCard = ({symptom, isSelected, severity, onToggle, compact}) => {
  return (
    <TouchableOpacity
      style={[
        styles.card,
        compact && styles.compactCard,
        isSelected && styles.selectedCard,
      ]}
      onPress={onToggle}>
      <Text style={styles.icon}>{symptom.icon}</Text>
      <Text
        style={[
          styles.name,
          compact && styles.compactName,
          isSelected && {color: COLORS.primary},
        ]}>
        {symptom.name}
      </Text>
      {!compact && (
        <Text style={styles.severity}>Severity: {severity}</Text>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.lightBackground,
    borderRadius: 12,
    padding: 16,
    marginRight: 12,
    alignItems: 'center',
    minWidth: 100,
  },
  compactCard: {
    padding: 12,
    minWidth: 80,
  },
  selectedCard: {
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  icon: {
    fontSize: 24,
    marginBottom: 6,
  },
  name: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textPrimary,
    textAlign: 'center',
  },
  compactName: {
    fontSize: 10,
  },
  severity: {
    marginTop: 4,
    fontSize: 10,
    color: COLORS.textSecondary,
  },
});

export default SymptomCard;
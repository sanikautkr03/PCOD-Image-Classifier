// src/components/symptoms/SymptomTracker.js
import React from 'react';
import {View, Text, StyleSheet, ScrollView} from 'react-native';
import Card from '../common/Card';
import Button from '../common/Button';
import SymptomCard from './SymptomCard';
import {COLORS} from '../../constants/colors';
import {PCOD_SYMPTOMS} from '../../constants/symptoms';
import {useSymptomData} from '../../hooks/useSymptomData';

const SymptomTracker = () => {
  const {symptomData, addSymptomEntry} = useSymptomData();

  const handleQuickLog = (symptom) => {
    const entry = {
      date: new Date().toISOString().split('T')[0],
      symptoms: [{id: symptom.id, severity: 1}],
      timestamp: new Date().toISOString(),
    };
    addSymptomEntry(entry);
  };

  return (
    <Card>
      <Text style={styles.title}>Quick Symptom Log</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {PCOD_SYMPTOMS.map((symptom) => (
          <SymptomCard
            key={symptom.id}
            symptom={symptom}
            isSelected={false}
            severity={1}
            onToggle={() => handleQuickLog(symptom)}
            compact
          />
        ))}
      </ScrollView>

      <Button
        title="Go to Full Tracker"
        gradient={COLORS.gradientPrimary}
        style={styles.button}
      />
    </Card>
  );
};

const styles = StyleSheet.create({
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 12,
  },
  button: {
    marginTop: 12,
  },
});

export default SymptomTracker;
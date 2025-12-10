// src/screens/SymptomsScreen.js
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import Header from '../components/common/Header';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import { COLORS } from '../constants/colors';
import { PCOD_SYMPTOMS, MOOD_OPTIONS, DISCHARGE_TYPES } from '../constants/symptoms';
import FirebaseService from '../services/FirebaseService'; // ✅ Directly use FirebaseService instead of hook

const SymptomsScreen = () => {
  const [symptomLogs, setSymptomLogs] = useState([]); // ✅ Local state for recent entries
  const [selectedSymptoms, setSelectedSymptoms] = useState([]);
  const [selectedMood, setSelectedMood] = useState(null);
  const [selectedDischarge, setSelectedDischarge] = useState(null);
  const [severityLevels, setSeverityLevels] = useState({});

  const handleSymptomToggle = (symptomId) => {
    if (selectedSymptoms.includes(symptomId)) {
      setSelectedSymptoms(selectedSymptoms.filter((id) => id !== symptomId));
      const newSeverity = { ...severityLevels };
      delete newSeverity[symptomId];
      setSeverityLevels(newSeverity);
    } else {
      setSelectedSymptoms([...selectedSymptoms, symptomId]);
      setSeverityLevels({ ...severityLevels, [symptomId]: 1 });
    }
  };

  const handleSeverityChange = (symptomId, severity) => {
    setSeverityLevels({ ...severityLevels, [symptomId]: severity });
  };

  const handleSaveSymptoms = async () => {
    if (selectedSymptoms.length === 0 && !selectedMood && !selectedDischarge) {
      Alert.alert('Oops!', 'Please select at least one symptom, mood, or discharge.');
      return;
    }

    const entry = {
      date: new Date().toISOString().split('T')[0],
      symptoms: selectedSymptoms.map((id) => ({
        id,
        severity: severityLevels[id] || 1,
      })),
      mood: selectedMood,
      discharge: selectedDischarge,
      timestamp: new Date().toISOString(),
    };

    try {
      await FirebaseService.saveSymptomEntry(entry); // ✅ Correct method
      Alert.alert('✅ Success', 'Symptoms logged successfully!');

      // Refresh local list
      const updatedLogs = await FirebaseService.getRecentSymptoms(10);
      setSymptomLogs(updatedLogs);

      // Reset form
      setSelectedSymptoms([]);
      setSelectedMood(null);
      setSelectedDischarge(null);
      setSeverityLevels({});
    } catch (error) {
      console.error('Add symptom log error:', error);
      Alert.alert('Error', 'Failed to save symptoms. Please try again.');
    }
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 1:
        return COLORS.success;
      case 2:
        return COLORS.warning;
      case 3:
        return COLORS.error;
      default:
        return COLORS.textLight;
    }
  };

  const getSeverityText = (severity) => {
    switch (severity) {
      case 1:
        return 'Mild';
      case 2:
        return 'Moderate';
      case 3:
        return 'Severe';
      default:
        return 'None';
    }
  };

  return (
    <View style={styles.container}>
      <Header
        title="Symptom Tracker"
        subtitle="Log your daily symptoms"
        gradient={COLORS.gradientPrimary}
      />

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* PCOD Symptoms */}
        <Card>
          <Text style={styles.sectionTitle}>PCOD Symptoms</Text>
          <Text style={styles.sectionSubtitle}>
            Select any symptoms you're experiencing today
          </Text>

          <View style={styles.symptomsGrid}>
            {PCOD_SYMPTOMS.map((symptom) => (
              <SymptomCard
                key={symptom.id}
                symptom={symptom}
                isSelected={selectedSymptoms.includes(symptom.id)}
                severity={severityLevels[symptom.id] || 1}
                onToggle={() => handleSymptomToggle(symptom.id)}
                onSeverityChange={(severity) =>
                  handleSeverityChange(symptom.id, severity)
                }
                getSeverityColor={getSeverityColor}
                getSeverityText={getSeverityText}
              />
            ))}
          </View>
        </Card>

        {/* Mood Tracker */}
        <Card>
          <Text style={styles.sectionTitle}>How are you feeling?</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.moodContainer}>
            {MOOD_OPTIONS.map((mood) => (
              <TouchableOpacity
                key={mood.id}
                style={[
                  styles.moodOption,
                  { borderColor: mood.color },
                  selectedMood === mood.id && {
                    backgroundColor: mood.color,
                    borderWidth: 2,
                  },
                ]}
                onPress={() => setSelectedMood(mood.id)}>
                <Text style={styles.moodIcon}>{mood.icon}</Text>
                <Text
                  style={[
                    styles.moodText,
                    selectedMood === mood.id && styles.selectedMoodText,
                  ]}>
                  {mood.name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </Card>

        {/* Discharge Tracker */}
        <Card>
          <Text style={styles.sectionTitle}>Vaginal Discharge</Text>
          <View style={styles.dischargeContainer}>
            {DISCHARGE_TYPES.map((discharge) => (
              <TouchableOpacity
                key={discharge.id}
                style={[
                  styles.dischargeOption,
                  { backgroundColor: discharge.color },
                  selectedDischarge === discharge.id && styles.selectedDischarge,
                ]}
                onPress={() => setSelectedDischarge(discharge.id)}>
                <Text style={styles.dischargeText}>{discharge.name}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </Card>

        {/* Recent Entries */}
        <Card>
          <Text style={styles.sectionTitle}>Recent Entries</Text>
          {symptomLogs?.length > 0 ? (
            symptomLogs.slice(-5).reverse().map((entry, index) => (
              <View key={index} style={styles.entryItem}>
                <Text style={styles.entryDate}>
                  {new Date(entry.date).toLocaleDateString()}
                </Text>
                <Text style={styles.entrySymptoms}>
                  {entry.symptoms.length} symptoms logged
                </Text>
                {entry.mood && (
                  <Text style={styles.entryMood}>
                    Mood: {MOOD_OPTIONS.find((m) => m.id === entry.mood)?.name}
                  </Text>
                )}
              </View>
            ))
          ) : (
            <Text style={styles.noEntries}>No entries yet</Text>
          )}
        </Card>

        {/* Save Button */}
        {(selectedSymptoms.length > 0 || selectedMood || selectedDischarge) && (
          <Button
            title="Save Today's Symptoms"
            onPress={handleSaveSymptoms}
            gradient={COLORS.gradientMixed}
            style={styles.saveButton}
          />
        )}

        <View style={styles.bottomPadding} />
      </ScrollView>
    </View>
  );
};

const SymptomCard = ({
  symptom,
  isSelected,
  severity,
  onToggle,
  onSeverityChange,
  getSeverityColor,
  getSeverityText,
}) => (
  <TouchableOpacity
    style={[styles.symptomCard, isSelected && styles.selectedSymptomCard]}
    onPress={onToggle}>
    <View style={styles.symptomHeader}>
      <Text style={styles.symptomIcon}>{symptom.icon}</Text>
      <Text
        style={[
          styles.symptomName,
          isSelected && styles.selectedSymptomName,
        ]}>
        {symptom.name}
      </Text>
    </View>

    {isSelected && (
      <View style={styles.severitySelector}>
        <Text style={styles.severityLabel}>Severity:</Text>
        <View style={styles.severityButtons}>
          {[1, 2, 3].map((level) => (
            <TouchableOpacity
              key={level}
              style={[
                styles.severityButton,
                { backgroundColor: getSeverityColor(level) },
                severity === level && styles.selectedSeverity,
              ]}
              onPress={() => onSeverityChange(level)}>
              <Text style={styles.severityButtonText}>
                {getSeverityText(level)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    )}
  </TouchableOpacity>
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
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 16,
  },
  symptomsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  symptomCard: {
    width: '48%',
    backgroundColor: COLORS.lightBackground,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedSymptomCard: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.cardBackground,
  },
  symptomHeader: {
    alignItems: 'center',
    marginBottom: 8,
  },
  symptomIcon: {
    fontSize: 24,
    marginBottom: 8,
  },
  symptomName: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textPrimary,
    textAlign: 'center',
  },
  selectedSymptomName: {
    color: COLORS.primary,
  },
  severitySelector: {
    marginTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 12,
  },
  severityLabel: {
    fontSize: 10,
    color: COLORS.textSecondary,
    marginBottom: 8,
    textAlign: 'center',
  },
  severityButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  severityButton: {
    flex: 1,
    paddingVertical: 6,
    paddingHorizontal: 4,
    borderRadius: 8,
    marginHorizontal: 2,
    alignItems: 'center',
  },
  selectedSeverity: {
    borderWidth: 2,
    borderColor: COLORS.textPrimary,
  },
  severityButtonText: {
    fontSize: 8,
    color: COLORS.textWhite,
    fontWeight: '600',
  },
  moodContainer: {
    marginBottom: 8,
  },
  moodOption: {
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginRight: 12,
    borderRadius: 20,
    borderWidth: 2,
    minWidth: 80,
  },
  moodIcon: {
    fontSize: 24,
    marginBottom: 4,
  },
  moodText: {
    fontSize: 12,
    color: COLORS.textPrimary,
    fontWeight: '600',
  },
  selectedMoodText: {
    color: COLORS.textWhite,
  },
  dischargeContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  dischargeOption: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 20,
    marginBottom: 8,
    width: '48%',
    alignItems: 'center',
  },
  selectedDischarge: {
    borderWidth: 2,
    borderColor: COLORS.textPrimary,
  },
  dischargeText: {
    fontSize: 14,
    color: COLORS.textPrimary,
    fontWeight: '600',
  },
  entryItem: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  entryDate: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  entrySymptoms: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  entryMood: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  noEntries: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    paddingVertical: 20,
  },
  saveButton: {
    marginVertical: 20,
  },
  bottomPadding: {
    height: 32,
  },
});

export default SymptomsScreen;
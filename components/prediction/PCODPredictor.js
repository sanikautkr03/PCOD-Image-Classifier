// src/components/prediction/PCODPredictor.js
import React, {useState} from 'react';
import {View, Text, StyleSheet, TextInput} from 'react-native';
import Button from '../common/Button';
import {COLORS} from '../../constants/colors';
import {predictPCODRisk} from '../../utils/MLmodel';

const PCODPredictor = () => {
  const [form, setForm] = useState({
    age: '',
    weight: '',
    cycleLength: '',
    periodLength: '',
  });
  const [result, setResult] = useState(null);

  const handlePredict = async () => {
    const risk = await predictPCODRisk(form);
    setResult(risk);
  };

  const InputField = ({label, value, keyName}) => (
    <View style={styles.inputContainer}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={styles.input}
        keyboardType="numeric"
        value={value}
        onChangeText={(text) => setForm({...form, [keyName]: text})}
      />
    </View>
  );

  return (
    <View>
      <InputField label="Age" value={form.age} keyName="age" />
      <InputField label="Weight (kg)" value={form.weight} keyName="weight" />
      <InputField
        label="Cycle Length (days)"
        value={form.cycleLength}
        keyName="cycleLength"
      />
      <InputField
        label="Period Length (days)"
        value={form.periodLength}
        keyName="periodLength"
      />

      <Button
        title="Predict Risk"
        gradient={COLORS.gradientMixed}
        style={styles.button}
        onPress={handlePredict}
      />

      {result && (
        <Text style={styles.resultText}>Predicted Risk: {result}%</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  inputContainer: {
    marginBottom: 12,
  },
  label: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  input: {
    backgroundColor: COLORS.lightBackground,
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    color: COLORS.textPrimary,
  },
  button: {
    marginTop: 16,
  },
  resultText: {
    marginTop: 16,
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.primary,
    textAlign: 'center',
  },
});

export default PCODPredictor;
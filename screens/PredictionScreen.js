// src/screens/PredictionScreen.js
import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import {LinearGradient} from 'expo-linear-gradient';
import Header from '../components/common/Header';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import {COLORS} from '../constants/colors';
import {useSymptomData} from '../hooks/useSymptomData';
import {useCycleData} from '../hooks/useCycleData';
import {calculatePCODRisk} from '../utils/MLmodel';
import { TextInput } from 'react-native';

const PredictionScreen = () => {
  const {symptomData} = useSymptomData();
  const {cycleData} = useCycleData();
  const [riskAssessment, setRiskAssessment] = useState(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const [assessmentForm, setAssessmentForm] = useState({
    age: '',
    weight: '',
    height: '',
    familyHistory: null,
    irregularPeriods: null,
    weightGain: null,
    excessHairGrowth: null,
    acne: null,
    hairLoss: null,
  });

  useEffect(() => {
    // Auto-fill form with existing symptom data
    if (symptomData.entries && symptomData.entries.length > 0) {
      const recentEntries = symptomData.entries.slice(-10);
      const symptomCounts = {};
      
      recentEntries.forEach(entry => {
        entry.symptoms.forEach(symptom => {
          symptomCounts[symptom.id] = (symptomCounts[symptom.id] || 0) + 1;
        });
      });

      setAssessmentForm(prev => ({
        ...prev,
        irregularPeriods: symptomCounts['irregular_periods'] > 3,
        weightGain: symptomCounts['weight_gain'] > 3,
        excessHairGrowth: symptomCounts['excess_hair_growth'] > 3,
        acne: symptomCounts['acne'] > 3,
        hairLoss: symptomCounts['hair_loss'] > 3,
      }));
    }
  }, [symptomData]);

  const handleCalculateRisk = () => {
    // Validate form
    if (!assessmentForm.age || !assessmentForm.weight || !assessmentForm.height) {
      Alert.alert('Missing Information', 'Please fill in your age, weight, and height');
      return;
    }

    setIsCalculating(true);
    
    // Calculate BMI
    const heightInMeters = parseFloat(assessmentForm.height) / 100;
    const bmi = parseFloat(assessmentForm.weight) / (heightInMeters * heightInMeters);

    // Use ML model to calculate risk
    const risk = calculatePCODRisk({
      ...assessmentForm,
      bmi,
      cycleData,
      symptomData,
    });

    setRiskAssessment(risk);
    setIsCalculating(false);
  };

  const getRiskColor = (level) => {
    switch (level) {
      case 'low': return COLORS.success;
      case 'moderate': return COLORS.warning;
      case 'high': return COLORS.error;
      default: return COLORS.textLight;
    }
  };

  const getRiskGradient = (level) => {
    switch (level) {
      case 'low': return ['#10B981', '#34D399'];
      case 'moderate': return ['#F59E0B', '#FBBF24'];
      case 'high': return ['#EF4444', '#F87171'];
      default: return COLORS.gradientPrimary;
    }
  };

  const FormField = ({ label, value, onChangeText, placeholder, keyboardType = 'default' }) => (
  <View style={styles.formField}>
    <Text style={styles.formLabel}>{label}</Text>
    <View style={styles.inputContainer}>
      <TextInput
        style={styles.inputText}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={COLORS.textSecondary}
        keyboardType={keyboardType}
      />
    </View>
  </View>
);

  const BooleanField = ({label, value, onChange}) => (
    <View style={styles.booleanField}>
      <Text style={styles.booleanLabel}>{label}</Text>
      <View style={styles.booleanButtons}>
        <TouchableOpacity
          style={[
            styles.booleanButton,
            value === true && styles.booleanButtonActive
          ]}
          onPress={() => onChange(true)}>
          <Text style={[
            styles.booleanButtonText,
            value === true && styles.booleanButtonTextActive
          ]}>Yes</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.booleanButton,
            value === false && styles.booleanButtonActive
          ]}
          onPress={() => onChange(false)}>
          <Text style={[
            styles.booleanButtonText,
            value === false && styles.booleanButtonTextActive
          ]}>No</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <Header
        title="PCOD Prediction"
        subtitle="AI-powered risk assessment"
        gradient={COLORS.gradientMixed}
      />

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Assessment Form */}
        <Card>
          <Text style={styles.sectionTitle}>Basic Information</Text>
          
          <FormField
            label="Age (years)"
            value={assessmentForm.age}
            onChangeText={(text) => setAssessmentForm({...assessmentForm, age: text})}
            placeholder="Enter your age"
            keyboardType="numeric"
          />
          
          <FormField
            label="Weight (kg)"
            value={assessmentForm.weight}
            onChangeText={(text) => setAssessmentForm({...assessmentForm, weight: text})}
            placeholder="Enter your weight"
            keyboardType="numeric"
          />
          
          <FormField
            label="Height (cm)"
            value={assessmentForm.height}
            onChangeText={(text) => setAssessmentForm({...assessmentForm, height: text})}
            placeholder="Enter your height"
            keyboardType="numeric"
          />
        </Card>

        <Card>
          <Text style={styles.sectionTitle}>Medical History</Text>
          
          <BooleanField
            label="Family history of PCOD/PCOS?"
            value={assessmentForm.familyHistory}
            onChange={(val) => setAssessmentForm({...assessmentForm, familyHistory: val})}
          />
          
          <BooleanField
            label="Irregular menstrual cycles?"
            value={assessmentForm.irregularPeriods}
            onChange={(val) => setAssessmentForm({...assessmentForm, irregularPeriods: val})}
          />
          
          <BooleanField
            label="Recent unexplained weight gain?"
            value={assessmentForm.weightGain}
            onChange={(val) => setAssessmentForm({...assessmentForm, weightGain: val})}
          />
          
          <BooleanField
            label="Excess hair growth (face, chest, back)?"
            value={assessmentForm.excessHairGrowth}
            onChange={(val) => setAssessmentForm({...assessmentForm, excessHairGrowth: val})}
          />
          
          <BooleanField
            label="Persistent acne?"
            value={assessmentForm.acne}
            onChange={(val) => setAssessmentForm({...assessmentForm, acne: val})}
          />
          
          <BooleanField
            label="Hair thinning or loss?"
            value={assessmentForm.hairLoss}
            onChange={(val) => setAssessmentForm({...assessmentForm, hairLoss: val})}
          />
        </Card>

        <Button
          title={isCalculating ? "Calculating..." : "Calculate PCOD Risk"}
          onPress={handleCalculateRisk}
          gradient={COLORS.gradientMixed}
          style={styles.calculateButton}
          disabled={isCalculating}
        />

        {/* Risk Assessment Result */}
        {riskAssessment && (
          <>
            <Card style={styles.resultCard}>
              <LinearGradient
                colors={getRiskGradient(riskAssessment.level)}
                style={styles.resultGradient}>
                <Text style={styles.resultTitle}>Your PCOD Risk Assessment</Text>
                <View style={styles.riskMeter}>
                  <Text style={styles.riskPercentage}>
                    {Math.round(riskAssessment.probability * 100)}%
                  </Text>
                  <Text style={styles.riskLevel}>
                    {riskAssessment.level.toUpperCase()} RISK
                  </Text>
                </View>
                <Text style={styles.resultDisclaimer}>
                  ⚠️ This is an AI-based assessment and not a medical diagnosis
                </Text>
              </LinearGradient>
            </Card>

            <Card>
              <Text style={styles.sectionTitle}>Risk Factors Identified</Text>
              {riskAssessment.factors.map((factor, index) => (
                <View key={index} style={styles.factorItem}>
                  <View style={[
                    styles.factorIndicator,
                    {backgroundColor: getRiskColor(factor.severity)}
                  ]} />
                  <View style={styles.factorContent}>
                    <Text style={styles.factorName}>{factor.name}</Text>
                    <Text style={styles.factorDescription}>{factor.description}</Text>
                  </View>
                </View>
              ))}
            </Card>

            <Card>
              <Text style={styles.sectionTitle}>Recommendations</Text>
              {riskAssessment.recommendations.map((rec, index) => (
                <View key={index} style={styles.recommendationItem}>
                  <Text style={styles.recommendationIcon}>{rec.icon}</Text>
                  <View style={styles.recommendationContent}>
                    <Text style={styles.recommendationTitle}>{rec.title}</Text>
                    <Text style={styles.recommendationText}>{rec.text}</Text>
                  </View>
                </View>
              ))}
            </Card>

            <Card>
              <View style={styles.medicalAdvice}>
                <Text style={styles.medicalIcon}>🏥</Text>
                <Text style={styles.medicalTitle}>Consult a Healthcare Professional</Text>
                <Text style={styles.medicalText}>
                  {riskAssessment.level === 'high' 
                    ? 'We strongly recommend scheduling an appointment with a gynecologist for proper diagnosis and treatment.'
                    : 'Consider discussing these results with your healthcare provider during your next checkup.'
                  }
                </Text>
                <Button
                  title="Find Gynecologists Nearby"
                  gradient={COLORS.gradientPrimary}
                  style={styles.medicalButton}
                />
              </View>
            </Card>
          </>
        )}

        {/* Information Cards */}
        <Card>
          <Text style={styles.sectionTitle}>About PCOD/PCOS</Text>
          <Text style={styles.infoText}>
            Polycystic Ovary Disease (PCOD) is a common hormonal disorder affecting women of reproductive age. 
            Early detection and lifestyle modifications can significantly improve outcomes.
          </Text>
          
          <View style={styles.infoStats}>
            <InfoStat value="1 in 10" label="Women affected" />
            <InfoStat value="70%" label="Can be managed" />
            <InfoStat value="Early" label="Detection helps" />
          </View>
        </Card>

        <Card>
          <Text style={styles.sectionTitle}>How Our AI Works</Text>
          <Text style={styles.infoText}>
            Our ML model analyzes multiple factors including symptoms, cycle patterns, BMI, 
            and medical history to provide a risk assessment. The model is trained on medical 
            research data but should not replace professional medical advice.
          </Text>
        </Card>

        <View style={styles.bottomPadding} />
      </ScrollView>
    </View>
  );
};

const InfoStat = ({value, label}) => (
  <View style={styles.infoStat}>
    <Text style={styles.infoStatValue}>{value}</Text>
    <Text style={styles.infoStatLabel}>{label}</Text>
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
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 16,
  },
  formField: {
    marginBottom: 20,
  },
  formLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.lightBackground,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  inputText: {
    flex: 1,
    fontSize: 16,
    color: COLORS.textPrimary,
  },

  booleanLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  booleanButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  booleanButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: COLORS.lightBackground,
    borderWidth: 2,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  booleanButtonActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  booleanButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  booleanButtonTextActive: {
    color: COLORS.textWhite,
  },
  calculateButton: {
    marginVertical: 20,
  },
  resultCard: {
    padding: 0,
    marginTop: 8,
  },
  resultGradient: {
    padding: 24,
    borderRadius: 15,
    alignItems: 'center',
  },
  resultTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textWhite,
    marginBottom: 20,
  },
  riskMeter: {
    alignItems: 'center',
    marginVertical: 20,
  },
  riskPercentage: {
    fontSize: 64,
    fontWeight: 'bold',
    color: COLORS.textWhite,
  },
  riskLevel: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.textWhite,
    marginTop: 8,
    letterSpacing: 2,
  },
  resultDisclaimer: {
    fontSize: 12,
    color: COLORS.textWhite,
    textAlign: 'center',
    marginTop: 16,
    opacity: 0.9,
  },
  factorItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  factorIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginTop: 4,
    marginRight: 12,
  },
  factorContent: {
    flex: 1,
  },
  factorName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  factorDescription: {
    fontSize: 14,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
  recommendationItem: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  recommendationIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  recommendationContent: {
    flex: 1,
  },
  recommendationTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  recommendationText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
  medicalAdvice: {
    alignItems: 'center',
  },
  medicalIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  medicalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary,
    textAlign: 'center',
    marginBottom: 8,
  },
  medicalText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 16,
  },
  medicalButton: {
    alignSelf: 'stretch',
  },
  infoText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    lineHeight: 22,
    marginBottom: 16,
  },
  infoStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  infoStat: {
    alignItems: 'center',
  },
  infoStatValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: 4,
  },
  infoStatLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  bottomPadding: {
    height: 32,
  },
});

export default PredictionScreen;
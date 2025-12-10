// src/utils/mlModel.js
import {PCOD_SYMPTOMS} from '../constants/symptoms';

/**
 * Simple ML-like model for PCOD risk prediction
 * In production, this would be replaced with a TensorFlow Lite model
 */
export const calculatePCODRisk = (data) => {
  let riskScore = 0;
  const factors = [];
  const recommendations = [];

  // BMI Factor (0-30 points)
  if (data.bmi) {
    if (data.bmi >= 30) {
      riskScore += 30;
      factors.push({
        name: 'High BMI',
        severity: 'high',
        description: `Your BMI is ${data.bmi.toFixed(1)}, which is above the healthy range`,
      });
    } else if (data.bmi >= 25) {
      riskScore += 15;
      factors.push({
        name: 'Elevated BMI',
        severity: 'moderate',
        description: `Your BMI is ${data.bmi.toFixed(1)}, slightly above normal range`,
      });
    }
  }

  // Family History (0-20 points)
  if (data.familyHistory === true) {
    riskScore += 20;
    factors.push({
      name: 'Family History',
      severity: 'moderate',
      description: 'Having a family history increases your risk',
    });
  }

  // Irregular Periods (0-25 points)
  if (data.irregularPeriods === true) {
    riskScore += 25;
    factors.push({
      name: 'Irregular Menstrual Cycles',
      severity: 'high',
      description: 'Irregular periods are a primary symptom of PCOD',
    });
  }

  // Weight Gain (0-10 points)
  if (data.weightGain === true) {
    riskScore += 10;
    factors.push({
      name: 'Recent Weight Gain',
      severity: 'moderate',
      description: 'Unexplained weight gain can indicate hormonal imbalance',
    });
  }

  // Excess Hair Growth (0-15 points)
  if (data.excessHairGrowth === true) {
    riskScore += 15;
    factors.push({
      name: 'Hirsutism',
      severity: 'moderate',
      description: 'Excess hair growth indicates elevated androgen levels',
    });
  }

  // Acne (0-10 points)
  if (data.acne === true) {
    riskScore += 10;
    factors.push({
      name: 'Persistent Acne',
      severity: 'low',
      description: 'Hormonal acne can be a sign of PCOD',
    });
  }

  // Hair Loss (0-10 points)
  if (data.hairLoss === true) {
    riskScore += 10;
    factors.push({
      name: 'Hair Thinning',
      severity: 'moderate',
      description: 'Hair loss can result from hormonal imbalances',
    });
  }

  // Symptom Frequency Analysis (0-20 points)
  if (data.symptomData?.entries) {
    const recentEntries = data.symptomData.entries.slice(-30);
    const uniqueSymptoms = new Set();
    
    recentEntries.forEach(entry => {
      entry.symptoms.forEach(symptom => {
        uniqueSymptoms.add(symptom.id);
      });
    });

    if (uniqueSymptoms.size >= 5) {
      riskScore += 20;
      factors.push({
        name: 'Multiple Symptoms',
        severity: 'high',
        description: `You've reported ${uniqueSymptoms.size} different symptoms recently`,
      });
    } else if (uniqueSymptoms.size >= 3) {
      riskScore += 10;
    }
  }

  // Cycle Irregularity (0-15 points)
  if (data.cycleData?.averageCycle) {
    const cycleLength = data.cycleData.averageCycle;
    if (cycleLength > 35 || cycleLength < 21) {
      riskScore += 15;
      factors.push({
        name: 'Abnormal Cycle Length',
        severity: 'high',
        description: `Your average cycle is ${cycleLength} days (normal: 21-35 days)`,
      });
    }
  }

  // Calculate probability (0-100%)
  const probability = Math.min(riskScore / 100, 1);
  
  // Determine risk level
  let level;
  if (probability < 0.3) {
    level = 'low';
  } else if (probability < 0.6) {
    level = 'moderate';
  } else {
    level = 'high';
  }

  // Generate recommendations
  if (data.bmi && data.bmi >= 25) {
    recommendations.push({
      icon: '🏃‍♀️',
      title: 'Maintain Healthy Weight',
      text: 'Regular exercise and balanced diet can help manage PCOD symptoms',
    });
  }

  recommendations.push({
    icon: '🥗',
    title: 'Dietary Changes',
    text: 'Focus on low-GI foods, increase fiber intake, and reduce processed foods',
  });

  if (data.irregularPeriods) {
    recommendations.push({
      icon: '📅',
      title: 'Track Your Cycle',
      text: 'Continue monitoring your cycle patterns to identify trends',
    });
  }

  recommendations.push({
    icon: '💊',
    title: 'Consider Supplements',
    text: 'Consult your doctor about supplements like Inositol, Vitamin D, and Omega-3',
  });

  recommendations.push({
    icon: '😌',
    title: 'Stress Management',
    text: 'Practice yoga, meditation, or mindfulness to reduce stress levels',
  });

  if (level === 'high') {
    recommendations.unshift({
      icon: '🏥',
      title: 'Seek Medical Consultation',
      text: 'Schedule an appointment with a gynecologist for proper diagnosis',
    });
  }

  return {
    probability,
    level,
    riskScore,
    factors: factors.length > 0 ? factors : [{
      name: 'No Significant Risk Factors',
      severity: 'low',
      description: 'Based on the information provided, no major risk factors were identified',
    }],
    recommendations,
  };
};
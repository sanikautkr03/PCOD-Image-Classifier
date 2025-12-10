// src/constants/symptoms.js
export const PCOD_SYMPTOMS = [
  {
    id: 'irregular_periods',
    name: 'Irregular Periods',
    icon: '🩸',
    category: 'menstrual',
    weight: 0.9,
  },
  {
    id: 'weight_gain',
    name: 'Weight Gain',
    icon: '⚖️',
    category: 'physical',
    weight: 0.7,
  },
  {
    id: 'acne',
    name: 'Acne',
    icon: '🔴',
    category: 'skin',
    weight: 0.6,
  },
  {
    id: 'hair_loss',
    name: 'Hair Loss',
    icon: '👩‍🦲',
    category: 'physical',
    weight: 0.7,
  },
  {
    id: 'excess_hair_growth',
    name: 'Excess Hair Growth',
    icon: '🧔‍♀️',
    category: 'physical',
    weight: 0.8,
  },
  {
    id: 'mood_swings',
    name: 'Mood Swings',
    icon: '😤',
    category: 'emotional',
    weight: 0.5,
  },
  {
    id: 'fatigue',
    name: 'Fatigue',
    icon: '😴',
    category: 'physical',
    weight: 0.4,
  },
  {
    id: 'pelvic_pain',
    name: 'Pelvic Pain',
    icon: '😖',
    category: 'physical',
    weight: 0.6,
  },
  {
    id: 'difficulty_conceiving',
    name: 'Difficulty Conceiving',
    icon: '🤱',
    category: 'reproductive',
    weight: 0.8,
  },
  {
    id: 'insulin_resistance',
    name: 'Insulin Resistance',
    icon: '🍯',
    category: 'metabolic',
    weight: 0.7,
  },
];

export const MOOD_OPTIONS = [
  {id: 'happy', name: 'Happy', icon: '😊', color: '#10B981'},
  {id: 'sad', name: 'Sad', icon: '😢', color: '#6B7280'},
  {id: 'anxious', name: 'Anxious', icon: '😰', color: '#F59E0B'},
  {id: 'irritated', name: 'Irritated', icon: '😤', color: '#EF4444'},
  {id: 'energetic', name: 'Energetic', icon: '⚡', color: '#8B5CF6'},
  {id: 'tired', name: 'Tired', icon: '😴', color: '#9CA3AF'},
];

export const FLOW_INTENSITY = [
  {id: 'light', name: 'Light', color: '#FCA5A5'},
  {id: 'medium', name: 'Medium', color: '#EF4444'},
  {id: 'heavy', name: 'Heavy', color: '#DC2626'},
  {id: 'spotting', name: 'Spotting', color: '#FDE68A'},
];

export const DISCHARGE_TYPES = [
  {id: 'none', name: 'None', color: '#E5E7EB'},
  {id: 'dry', name: 'Dry', color: '#FEF3C7'},
  {id: 'sticky', name: 'Sticky', color: '#FDE68A'},
  {id: 'creamy', name: 'Creamy', color: '#FBBF24'},
  {id: 'egg_white', name: 'Egg White', color: '#10B981'},
];
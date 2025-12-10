# PCOD Health Assistant - React Native App

A comprehensive women's health tracking application with AI-powered PCOD risk assessment, menstrual cycle tracking, and symptom monitoring.

## 🎯 Features

- **Cycle Tracking**: Track menstrual periods, fertile windows, and ovulation
- **Symptom Monitoring**: Log daily PCOD symptoms with severity levels
- **AI Risk Assessment**: ML-based PCOD risk prediction
- **Mood & Health Tracking**: Monitor mood patterns and vaginal discharge
- **Privacy First**: Anonymous mode and secure local data storage
- **Beautiful UI**: Modern gradient design with purple-red theme

## 📱 Screenshots Features

- Dashboard with cycle overview
- Calendar-based period tracking
- Comprehensive symptom tracker
- PCOD risk assessment with recommendations
- User profile and privacy settings

## 🚀 Setup Instructions

### Prerequisites

- Node.js (v14 or higher)
- React Native CLI
- Android Studio (for Android) or Xcode (for iOS)
- npm or yarn package manager

### Installation

1. **Create a new React Native project:**
```bash
npx react-native init PCODHealthAssistant
cd PCODHealthAssistant
```

2. **Install dependencies:**
```bash
npm install @react-navigation/native @react-navigation/bottom-tabs @react-navigation/stack
npm install react-native-screens react-native-safe-area-context
npm install react-native-vector-icons react-native-linear-gradient
npm install react-native-calendars react-native-chart-kit react-native-svg
npm install @react-native-async-storage/async-storage
```

3. **iOS specific setup:**
```bash
cd ios
pod install
cd ..
```

4. **Android specific setup:**

Add to `android/app/build.gradle`:
```gradle
apply from: "../../node_modules/react-native-vector-icons/fonts.gradle"
```

Add to `android/settings.gradle`:
```gradle
include ':react-native-linear-gradient'
project(':react-native-linear-gradient').projectDir = new File(rootProject.projectDir, '../node_modules/react-native-linear-gradient/android')
```

### Running the App

**For Android:**
```bash
npx react-native run-android
```

**For iOS:**
```bash
npx react-native run-ios
```

## 📂 Project Structure

```
PCODHealthAssistant/
├── App.js                          # Main app entry point
├── src/
│   ├── components/
│   │   ├── common/
│   │   │   ├── Button.js          # Gradient button component
│   │   │   ├── Card.js            # Card wrapper component
│   │   │   └── Header.js          # Screen header with gradient
│   │   ├── cycle/
│   │   │   ├── CycleTracker.js    # Cycle tracking components
│   │   │   └── PeriodCalendar.js  # Calendar view
│   │   ├── symptoms/
│   │   │   ├── SymptomTracker.js  # Symptom logging
│   │   │   └── SymptomCard.js     # Individual symptom card
│   │   └── prediction/
│   │       ├── PCODPredictor.js   # Risk assessment UI
│   │       └── RiskAssessment.js  # Risk visualization
│   ├── screens/
│   │   ├── HomeScreen.js          # Dashboard
│   │   ├── CycleScreen.js         # Period tracking
│   │   ├── SymptomsScreen.js      # Symptom logging
│   │   ├── PredictionScreen.js    # PCOD risk assessment
│   │   └── ProfileScreen.js       # User profile & settings
│   ├── navigation/
│   │   └── AppNavigator.js        # Bottom tab navigation
│   ├── utils/
│   │   ├── storage.js             # AsyncStorage helpers
│   │   ├── dateHelpers.js         # Date calculation utilities
│   │   └── mlModel.js             # PCOD risk calculation
│   ├── constants/
│   │   ├── colors.js              # App color theme
│   │   └── symptoms.js            # PCOD symptoms data
│   └── hooks/
│       ├── useCycleData.js        # Cycle data management
│       └── useSymptomData.js      # Symptom data management
```

## 🎨 Design System

### Color Theme

The app uses a vibrant purple-red gradient theme:

- **Primary**: Purple (#8B5CF6)
- **Secondary**: Red (#EF4444)
- **Tertiary**: Amber (#F59E0B)
- **Gradients**: Purple-to-red, red gradients, amber gradients

### Components

All components use:
- LinearGradient for visual appeal
- Consistent padding and spacing
- Shadow effects for depth
- Rounded corners (borderRadius: 12-25)

## 🔒 Privacy & Data Storage

- All data stored locally using AsyncStorage
- Anonymous mode to hide personal identifiers
- No data sent to external servers
- Export functionality for user data backup

## 🧠 ML Model

The PCOD risk assessment uses a weighted scoring system based on:

- BMI (Body Mass Index)
- Family history
- Menstrual cycle irregularity
- Symptom frequency and severity
- Cycle length abnormalities

**Risk Levels:**
- Low: < 30% probability
- Moderate: 30-60% probability
- High: > 60% probability

### Future Enhancement
Replace the current rule-based system with:
- TensorFlow Lite model
- Train on medical datasets
- More accurate predictions
- Real-time symptom analysis

## 📊 Data Models

### Cycle Data
```javascript
{
  lastPeriodDate: "2024-01-15",
  averageCycle: 28,
  averagePeriod: 5,
  periodDays: [{date: "2024-01-15", flowType: "medium"}],
  fertileDays: []
}
```

### Symptom Data
```javascript
{
  entries: [{
    date: "2024-01-15",
    symptoms: [{id: "acne", severity: 2}],
    mood: "happy",
    discharge: "egg_white",
    timestamp: "2024-01-15T10:00:00Z"
  }],
  lastUpdated: "2024-01-15T10:00:00Z"
}
```

## 🛠️ Customization

### Adding New Symptoms

Edit `src/constants/symptoms.js`:

```javascript
{
  id: 'new_symptom',
  name: 'Symptom Name',
  icon: '🔴',
  category: 'physical',
  weight: 0.7,
}
```

### Changing Color Theme

Edit `src/constants/colors.js`:

```javascript
export const COLORS = {
  primary: '#YOUR_COLOR',
  gradientMixed: ['#COLOR1', '#COLOR2'],
  // ... more colors
};
```

### Modifying ML Model

Edit `src/utils/mlModel.js` to adjust:
- Risk factor weights
- Scoring thresholds
- Recommendations logic

## 🚧 Future Enhancements

- [ ] Integration with TensorFlow Lite
- [ ] Cloud sync (optional, with encryption)
- [ ] Community forum
- [ ] Doctor consultation booking
- [ ] Medication reminders
- [ ] Exercise and diet tracking
- [ ] Push notifications
- [ ] Data visualization charts
- [ ] Multi-language support
- [ ] Dark mode

## 📱 API Integration (Coming Soon)

```javascript
// Example: Healthcare provider integration
const bookAppointment = async (doctorId, date) => {
  const response = await fetch('API_ENDPOINT', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({doctorId, date, symptoms})
  });
  return response.json();
};
```

## 🧪 Testing

```bash
# Run tests
npm test

# Run tests with coverage
npm test -- --coverage
```

## 📄 License

This project is licensed under the MIT License.

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a pull request

## ⚠️ Medical Disclaimer

This app is for informational purposes only and should not replace professional medical advice. Always consult with a qualified healthcare provider for diagnosis and treatment of PCOD/PCOS.

## 📞 Support

For issues or questions:
- Open a GitHub issue
- Email: support@pcodhealth.app
- Visit: www.pcodhealth.app

## 🙏 Acknowledgments

- React Native community
- Medical research on PCOD/PCOS
- Women's health advocates
- Open source contributors

---

**Built with ❤️ for women's health awareness**
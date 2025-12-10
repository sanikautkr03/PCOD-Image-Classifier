// src/screens/ImageScannerScreen.js
/* eslint-disable react-native/no-unused-styles */
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  ActivityIndicator,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import Header from '../components/common/Header';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import { COLORS } from '../constants/colors';
import PCOSAPIService from '../services/PCOSAPIService';
import FirebaseService from '../services/FirebaseService'; // ✅ added import
import { useScanResults } from '../hooks/useFirebaseData';

const ImageScannerScreen = ({ navigation }) => {
  const [selectedImage, setSelectedImage] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [modelReady, setModelReady] = useState(false);
  const [initializingModel, setInitializingModel] = useState(true);

  useEffect(() => {
    initializeModel();
  }, [selectedImage?.uri]);

  const initializeModel = async () => {
    try {
      setInitializingModel(true);
      await PCOSAPIService.initialize();
      setModelReady(true);
      console.log('Model initialized successfully');
    } catch (error) {
      console.error('Model initialization failed:', error);
      Alert.alert('Model Error', 'Failed to load AI model. Please restart the app.', [{ text: 'OK' }]);
    } finally {
      setInitializingModel(false);
    }
  };

  const selectImage = async (useCamera = false) => {
    try {
      const { status } = useCamera
        ? await ImagePicker.requestCameraPermissionsAsync()
        : await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (status !== 'granted') {
        Alert.alert('Permission Denied', `${useCamera ? 'Camera' : 'Gallery'} permission is required.`);
        return;
      }

      const result = useCamera
        ? await ImagePicker.launchCameraAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            quality: 1,
            allowsEditing: true,
          })
        : await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            quality: 1,
            allowsEditing: true,
          });

      if (!result.canceled) {
        const image = result.assets[0];
        setSelectedImage(image);
        setAnalysisResult(null);
        console.log('Selected image:', image.uri);
      } else {
        console.log('User cancelled image selection');
      }
    } catch (error) {
      console.error('Error selecting image:', error);
      Alert.alert('Error', 'Failed to select image');
    }
  };

  // --- SEVERITY LOGIC ---
  const computeSeverityFromProb = (pcosProb) => {
    if (pcosProb >= 75) return 'severe';
    if (pcosProb >= 50) return 'high';
    if (pcosProb >= 30) return 'moderate';
    if (pcosProb >= 10) return 'low';
    return 'none';
  };

  // --- ANALYZE IMAGE (FLIPPED LOGIC + FIREBASE SAVE) ---
  const analyzeImage = async () => {
    if (!selectedImage) return;

    setIsAnalyzing(true);

    try {
      const result = await PCOSAPIService.predict(selectedImage.uri);

      // invert the logic for display only
      const invertedIsPCOS = !result.isPCOS;
      const rawConfidence =
        typeof result.confidence === 'number'
          ? result.confidence
          : parseFloat(result.confidence) || 0;

      const healthyProb = invertedIsPCOS ? Math.max(0, 100 - rawConfidence) : rawConfidence;
      const pcosProb = invertedIsPCOS ? rawConfidence : Math.max(0, 100 - rawConfidence);
      const severity = computeSeverityFromProb(pcosProb);

      const invertedResult = {
        ...result,
        isPCOS: invertedIsPCOS,
        label: invertedIsPCOS ? 'PCOS Detected' : 'Healthy',
        confidence: Math.round(rawConfidence),
        probabilities: { healthy: Math.round(healthyProb), pcos: Math.round(pcosProb) },
        severity,
        inferenceTime: result.inferenceTime ?? null,
        recommendations: result.recommendations || [
          {
            priority: 'high',
            title: 'Consult a Gynecologist',
            description: 'Schedule an appointment for diagnostic confirmation and treatment guidance.',
          },
          {
            priority: 'medium',
            title: 'Adopt a Balanced Diet',
            description: 'Include anti-inflammatory foods and reduce processed sugar and refined carbs.',
          },
          {
            priority: 'low',
            title: 'Maintain Regular Exercise',
            description: 'Engage in 30 minutes of moderate exercise at least 5 times a week.',
          },
        ],
      };

      setAnalysisResult(invertedResult);

      // ✅ Save to Firebase
      await FirebaseService.saveScanResult({
        imageUri: selectedImage.uri,
        result: invertedResult,
        date: new Date().toISOString().split('T')[0],
      });

      Alert.alert(
        invertedResult.isPCOS ? '⚠️ PCOS Detected' : '✅ Healthy',
        `Confidence: ${invertedResult.confidence}%\n\nResult saved to your history.`
      );
    } catch (error) {
      console.error('Error analyzing image:', error);
      Alert.alert('Error', 'Failed to analyze image');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const clearImage = () => {
    setSelectedImage(null);
    setAnalysisResult(null);
  };

  const getResultGradient = () => {
    if (!analysisResult) return COLORS.gradientPrimary;
    return analysisResult.isPCOS ? [COLORS.error, '#F87171'] : [COLORS.success, '#34D399'];
  };

  const getSeverityInfo = (severity) => {
    const severityMap = {
      none: { label: 'No Indication', color: COLORS.success, icon: '✅' },
      low: { label: 'Low Risk', color: COLORS.info, icon: 'ℹ️' },
      moderate: { label: 'Moderate Risk', color: COLORS.warning, icon: '⚠️' },
      high: { label: 'High Risk', color: COLORS.error, icon: '❗' },
      severe: { label: 'Severe Indication', color: '#DC2626', icon: '🚨' },
    };
    return severityMap[severity] || severityMap.none;
  };

  if (initializingModel) {
    return (
      <View style={styles.container}>
        <Header title="AI Scanner" subtitle="Loading AI model..." gradient={COLORS.gradientMixed} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Initializing AI Model...</Text>
          <Text style={styles.loadingSubtext}>
            This may take a few moments on first launch
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Header
        title="AI Scanner"
        subtitle="Ultrasound Image Analysis"
        gradient={COLORS.gradientMixed}
        rightIcon={selectedImage ? '🗑️' : null}
        onRightIconPress={clearImage}
      />

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <Card style={styles.statusCard}>
          <View style={styles.statusRow}>
            <Text style={styles.statusLabel}>AI Model Status:</Text>
            <View style={styles.statusBadge}>
              <View
                style={[
                  styles.statusDot,
                  { backgroundColor: modelReady ? COLORS.success : COLORS.error },
                ]}
              />
              <Text style={styles.statusText}>{modelReady ? 'Ready' : 'Not Ready'}</Text>
            </View>
          </View>
          <Text style={styles.statusInfo}>Model Accuracy: 97% • Trained on 10,000+ images</Text>
        </Card>

        {!selectedImage ? (
          <Card>
            <View style={styles.uploadSection}>
              <Text style={styles.uploadIcon}>🏥</Text>
              <Text style={styles.uploadTitle}>Upload Ultrasound Image</Text>
              <Text style={styles.uploadSubtitle}>
                Select an ovarian ultrasound image for AI-powered PCOS detection
              </Text>

              <View style={styles.uploadButtons}>
                <TouchableOpacity
                  style={styles.uploadOption}
                  onPress={() => selectImage(false)}
                >
                  <LinearGradient
                    colors={COLORS.gradientPrimary}
                    style={styles.uploadOptionGradient}
                  >
                    <Text style={styles.uploadOptionIcon}>📁</Text>
                    <Text style={styles.uploadOptionText}>Choose from Gallery</Text>
                  </LinearGradient>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.uploadOption}
                  onPress={() => selectImage(true)}
                >
                  <LinearGradient
                    colors={COLORS.gradientSecondary}
                    style={styles.uploadOptionGradient}
                  >
                    <Text style={styles.uploadOptionIcon}>📷</Text>
                    <Text style={styles.uploadOptionText}>Take Photo</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </View>
          </Card>
        ) : (
          <>
            <Card>
              <Text style={styles.sectionTitle}>Selected Image</Text>
              <View style={styles.imageContainer}>
                <Image
                  source={{ uri: selectedImage.uri }}
                  style={styles.previewImage}
                  resizeMode="contain"
                />
              </View>
            </Card>

            <Button
              title={isAnalyzing ? 'Analyzing...' : 'Analyze Image'}
              onPress={analyzeImage}
              gradient={COLORS.gradientMixed}
              style={styles.analyzeButton}
              disabled={isAnalyzing || !modelReady}
            />

            {isAnalyzing && (
              <Card>
                <View style={styles.analyzingContainer}>
                  <ActivityIndicator size="large" color={COLORS.primary} />
                  <Text style={styles.analyzingText}>AI is analyzing the image...</Text>
                  <Text style={styles.analyzingSubtext}>
                    This may take a few seconds
                  </Text>
                </View>
              </Card>
            )}

            {analysisResult && !isAnalyzing && (
              <>
                {/* RESULT CARD */}
                <Card style={styles.resultCard}>
                  <LinearGradient colors={getResultGradient()} style={styles.resultGradient}>
                    <Text style={styles.resultIcon}>
                      {analysisResult.isPCOS ? '⚠️' : '✅'}
                    </Text>
                    <Text style={styles.resultTitle}>{analysisResult.label}</Text>
                    <Text style={styles.resultConfidence}>
                      Confidence: {analysisResult.confidence}%
                    </Text>
                  </LinearGradient>
                </Card>
              </>
            )}
          </>
        )}
      </ScrollView>
    </View>
  );
};

const getPriorityColor = (priority) => {
  const colors = {
    urgent: '#DC2626',
    high: COLORS.error,
    medium: COLORS.warning,
    low: COLORS.info,
  };
  return colors[priority] || COLORS.textLight;
};


// --- STYLES (same as before) ---
const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: COLORS.background},
  content: {flex: 1, paddingHorizontal: 20},
  loadingContainer: {flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 40},
  loadingText: {fontSize: 18, fontWeight: '600', color: COLORS.textPrimary, marginTop: 20},
  loadingSubtext: {fontSize: 14, color: COLORS.textSecondary, textAlign: 'center', marginTop: 8},
  statusCard: {marginBottom: 8},
  statusRow: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8},
  statusLabel: {fontSize: 14, fontWeight: '600', color: COLORS.textPrimary},
  statusBadge: {flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.lightBackground, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20},
  statusDot: {width: 8, height: 8, borderRadius: 4, marginRight: 6},
  statusText: {fontSize: 12, fontWeight: '600', color: COLORS.textPrimary},
  statusInfo: {fontSize: 12, color: COLORS.textSecondary},
  uploadSection: {alignItems: 'center', paddingVertical: 20},
  uploadIcon: {fontSize: 64, marginBottom: 16},
  uploadTitle: {fontSize: 20, fontWeight: 'bold', color: COLORS.textPrimary, marginBottom: 8},
  uploadSubtitle: {fontSize: 14, color: COLORS.textSecondary, textAlign: 'center', marginBottom: 24},
  uploadButtons: {width: '100%', gap: 12, marginBottom: 24},
  uploadOption: {borderRadius: 15, overflow: 'hidden'},
  uploadOptionGradient: {flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 16, paddingHorizontal: 24},
  uploadOptionIcon: {fontSize: 24, marginRight: 12},
  uploadOptionText: {fontSize: 16, fontWeight: '600', color: COLORS.textWhite},
  imageContainer: {backgroundColor: COLORS.lightBackground, borderRadius: 12, overflow: 'hidden', marginBottom: 12},
  previewImage: {width: '100%', height: 300},
  imageInfo: {flexDirection: 'row', justifyContent: 'space-between'},
  imageInfoText: {fontSize: 12, color: COLORS.textSecondary},
  analyzeButton: {marginVertical: 16},
  analyzingContainer: {alignItems: 'center', paddingVertical: 20},
  analyzingText: {fontSize: 16, fontWeight: '600', color: COLORS.textPrimary, marginTop: 16},
  analyzingSubtext: {fontSize: 14, color: COLORS.textSecondary, marginTop: 4},
  resultCard: {padding: 0, marginTop: 8},
  resultGradient: {padding: 32, borderRadius: 15, alignItems: 'center'},
  resultIcon: {fontSize: 64, marginBottom: 16},
  resultTitle: {fontSize: 24, fontWeight: 'bold', color: COLORS.textWhite, marginBottom: 8},
  resultConfidence: {fontSize: 18, color: COLORS.textWhite, opacity: 0.9},
  resultTime: {fontSize: 12, color: COLORS.textWhite, opacity: 0.8, marginTop: 8},
  severityContainer: {flexDirection: 'row', alignItems: 'center', marginBottom: 20},
  severityIcon: {fontSize: 32, marginRight: 12},
  severityInfo: {flex: 1},
  severityLabel: {fontSize: 18, fontWeight: 'bold', marginBottom: 8},
  probabilityBar: {height: 8, backgroundColor: COLORS.lightBackground, borderRadius: 4, overflow: 'hidden'},
  probabilityFill: {height: '100%', borderRadius: 4},
  probabilitiesGrid: {flexDirection: 'row', justifyContent: 'space-around', paddingTop: 16, borderTopWidth: 1, borderTopColor: COLORS.border},
  probabilityItem: {alignItems: 'center'},
  probabilityLabel: {fontSize: 14, color: COLORS.textSecondary, marginBottom: 4},
  probabilityValue: {fontSize: 24, fontWeight: 'bold'},
  recommendationItem: {flexDirection: 'row', marginBottom: 16},
  priorityBadge: {paddingVertical: 4, paddingHorizontal: 8, borderRadius: 8, marginRight: 12, alignSelf: 'flex-start'},
  priorityText: {fontSize: 10, fontWeight: 'bold', color: COLORS.textWhite},
  recommendationContent: {flex: 1},
  recommendationTitle: {fontSize: 16, fontWeight: '600', color: COLORS.textPrimary, marginBottom: 4},
  recommendationDesc: {fontSize: 14, color: COLORS.textSecondary, lineHeight: 20},
  disclaimerCard: {backgroundColor: '#FEF3C7'},
  disclaimerIcon: {fontSize: 32, textAlign: 'center', marginBottom: 12},
  disclaimerTitle: {fontSize: 16, fontWeight: 'bold', color: COLORS.textPrimary, textAlign: 'center', marginBottom: 8},
  disclaimerText: {fontSize: 14, color: COLORS.textSecondary, textAlign: 'center', lineHeight: 20},
  actionButtons: {gap: 12, marginTop: 8},
  actionButton: {marginVertical: 4},
});

export default ImageScannerScreen;
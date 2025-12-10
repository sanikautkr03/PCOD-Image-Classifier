
// src/services/PCOSAPIService.js
// API-based PCOS Model Service for Snack/Expo
// This works without native TensorFlow modules!

// src/services/PCOSAPIService.js
import * as FileSystem from 'expo-file-system';
import { Alert } from 'react-native';

// services/PCOSAPIService.js
const API_URL = 'https://pcos-api-g6qe.onrender.com'; // Replace with your deployed URL

class PCOSAPIService {
  constructor() {
    this.isReady = false;
    this.apiUrl = API_URL;
  }

  async initialize() {
    try {
      console.log('Checking API health...');
      const response = await fetch(`${this.apiUrl}/health`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!response.ok) throw new Error('API not responding');

      const data = await response.json();
      this.isReady = data.status === 'healthy';
      console.log('✅ API ready');
      return true;
    } catch (error) {
      console.error('API initialization failed:', error);
      throw error;
    }
  }

  async imageToBase64(imageUri) {
    try {
      const base64 = await FileSystem.readAsStringAsync(imageUri, {
        encoding: FileSystem.EncodingType.Base64,
      });
      return base64;
    } catch (error) {
      console.error('Error converting image:', error);
      throw error;
    }
  }

  async predict(imageUri) {
    if (!this.isReady) await this.initialize();

    try {
      console.log('Starting prediction...');
      const startTime = Date.now();

      const base64Image = await this.imageToBase64(imageUri);

      const response = await fetch(`${this.apiUrl}/predict`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: base64Image }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Prediction failed');
      }

      const result = await response.json();
      result.inferenceTime = Date.now() - startTime;
      
      console.log('Prediction complete:', result);
      return result;
    } catch (error) {
      console.error('Prediction error:', error);
      throw error;
    }
  }

  getModelInfo() {
    return {
      isReady: this.isReady,
      apiUrl: this.apiUrl,
      version: '1.0.0',
      type: 'API',
    };
  }
}

export default new PCOSAPIService();
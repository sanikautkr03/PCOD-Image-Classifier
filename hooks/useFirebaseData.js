// src/hooks/useFirebaseData.js
import {useState, useEffect} from 'react';
import FirebaseService from '../services/FirebaseService';

/**
 * Hook for user profile management
 */
export const useUserProfile = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      setLoading(true);
      const userId = FirebaseService.getCurrentUserId();
      
      if (!userId) {
        // Sign in anonymously if no user
        await FirebaseService.signInAnonymous();
        const newUserId = FirebaseService.getCurrentUserId();
        
        // Create initial profile
        const newProfile = await FirebaseService.createUserProfile(newUserId, {
          anonymousMode: true,
        });
        setProfile(newProfile);
      } else {
        const userProfile = await FirebaseService.getUserProfile(userId);
        setProfile(userProfile);
      }
    } catch (err) {
      console.error('Load profile error:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const updateProfile = async (updates) => {
    try {
      const userId = FirebaseService.getCurrentUserId();
      await FirebaseService.updateUserProfile(userId, updates);
      setProfile({...profile, ...updates});
    } catch (err) {
      console.error('Update profile error:', err);
      setError(err.message);
      throw err;
    }
  };

  return {
    profile,
    loading,
    error,
    updateProfile,
    refreshProfile: loadProfile,
  };
};

/**
 * Hook for cycle data management
 */
export const useCycleData = () => {
  const [cycleRecords, setCycleRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadCycleRecords();
  }, []);

  const loadCycleRecords = async () => {
    try {
      setLoading(true);
      const userId = FirebaseService.getCurrentUserId();
      
      if (userId) {
        const records = await FirebaseService.getCycleRecords(userId);
        setCycleRecords(records);
      }
    } catch (err) {
      console.error('Load cycle records error:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const addCycleRecord = async (recordData) => {
    try {
      const userId = FirebaseService.getCurrentUserId();
      const newRecord = await FirebaseService.addCycleRecord(userId, recordData);
      setCycleRecords([newRecord, ...cycleRecords]);
      return newRecord;
    } catch (err) {
      console.error('Add cycle record error:', err);
      throw err;
    }
  };

  const updateCycleRecord = async (recordId, updates) => {
    try {
      const userId = FirebaseService.getCurrentUserId();
      await FirebaseService.updateCycleRecord(userId, recordId, updates);
      
      setCycleRecords(
        cycleRecords.map(record =>
          record.id === recordId ? {...record, ...updates} : record
        )
      );
    } catch (err) {
      console.error('Update cycle record error:', err);
      throw err;
    }
  };

  const deleteCycleRecord = async (recordId) => {
    try {
      const userId = FirebaseService.getCurrentUserId();
      await FirebaseService.deleteCycleRecord(userId, recordId);
      
      setCycleRecords(cycleRecords.filter(record => record.id !== recordId));
    } catch (err) {
      console.error('Delete cycle record error:', err);
      throw err;
    }
  };

  const getLastPeriodDate = () => {
    if (cycleRecords.length === 0) return null;
    return cycleRecords[0].date;
  };

  const calculateAverageCycle = () => {
    if (cycleRecords.length < 2) return 28;

    // Group records by period
    const periods = [];
    let currentPeriod = [];

    cycleRecords.sort((a, b) => new Date(a.date) - new Date(b.date));

    for (let i = 0; i < cycleRecords.length; i++) {
      if (i === 0) {
        currentPeriod.push(cycleRecords[i]);
      } else {
        const prevDate = new Date(cycleRecords[i - 1].date);
        const currDate = new Date(cycleRecords[i].date);
        const daysDiff = (currDate - prevDate) / (1000 * 60 * 60 * 24);

        if (daysDiff > 7) {
          // New period
          periods.push(currentPeriod);
          currentPeriod = [cycleRecords[i]];
        } else {
          currentPeriod.push(cycleRecords[i]);
        }
      }
    }

    if (currentPeriod.length > 0) {
      periods.push(currentPeriod);
    }

    if (periods.length < 2) return 28;

    // Calculate cycle lengths
    const cycleLengths = [];
    for (let i = 1; i < periods.length; i++) {
      const prevStart = new Date(periods[i - 1][0].date);
      const currStart = new Date(periods[i][0].date);
      const cycleLength = (currStart - prevStart) / (1000 * 60 * 60 * 24);
      cycleLengths.push(cycleLength);
    }

    const average = cycleLengths.reduce((a, b) => a + b, 0) / cycleLengths.length;
    return Math.round(average);
  };

  return {
    cycleRecords,
    loading,
    error,
    addCycleRecord,
    updateCycleRecord,
    deleteCycleRecord,
    refreshCycleRecords: loadCycleRecords,
    getLastPeriodDate,
    calculateAverageCycle,
  };
};

/**
 * Hook for symptom logs management
 */
export const useSymptomLogs = () => {
  const [symptomLogs, setSymptomLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadSymptomLogs();
  }, []);

  const loadSymptomLogs = async () => {
    try {
      setLoading(true);
      const userId = FirebaseService.getCurrentUserId();
      
      if (userId) {
        const logs = await FirebaseService.getSymptomLogs(userId);
        setSymptomLogs(logs);
      }
    } catch (err) {
      console.error('Load symptom logs error:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const addSymptomLog = async (logData) => {
    try {
      const userId = FirebaseService.getCurrentUserId();
      const newLog = await FirebaseService.addSymptomLog(userId, logData);
      setSymptomLogs([newLog, ...symptomLogs]);
      return newLog;
    } catch (err) {
      console.error('Add symptom log error:', err);
      throw err;
    }
  };

  const getSymptomsByDateRange = async (startDate, endDate) => {
    try {
      const userId = FirebaseService.getCurrentUserId();
      return await FirebaseService.getSymptomLogsByDateRange(
        userId,
        startDate,
        endDate
      );
    } catch (err) {
      console.error('Get symptoms by date error:', err);
      throw err;
    }
  };

  const getSymptomFrequency = (symptomId, days = 30) => {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);

    const recentLogs = symptomLogs.filter(
      log => new Date(log.date) >= cutoffDate
    );

    let count = 0;
    recentLogs.forEach(log => {
      if (log.symptoms.some(s => s.id === symptomId)) {
        count++;
      }
    });

    return {
      count,
      frequency: (count / days) * 100,
    };
  };

  const getMostCommonSymptoms = (limit = 5) => {
    const symptomCounts = {};

    symptomLogs.forEach(log => {
      log.symptoms.forEach(symptom => {
        if (!symptomCounts[symptom.id]) {
          symptomCounts[symptom.id] = 0;
        }
        symptomCounts[symptom.id]++;
      });
    });

    return Object.entries(symptomCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit)
      .map(([id, count]) => ({id, count}));
  };

  return {
    symptomLogs,
    loading,
    error,
    addSymptomLog,
    getSymptomsByDateRange,
    getSymptomFrequency,
    getMostCommonSymptoms,
    refreshSymptomLogs: loadSymptomLogs,
  };
};

/**
 * Hook for scan results management (without images)
 */
export const useScanResults = () => {
  const [scanResults, setScanResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadScanResults();
  }, []);

  const loadScanResults = async () => {
    try {
      setLoading(true);
      const userId = FirebaseService.getCurrentUserId();
      
      if (userId) {
        const scans = await FirebaseService.getScanResults(userId);
        setScanResults(scans);
      }
    } catch (err) {
      console.error('Load scan results error:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Save just the analysis result, no image upload
  const saveScanResult = async (result) => {
    try {
      const userId = FirebaseService.getCurrentUserId();
      const newScan = await FirebaseService.saveScanResult(userId, result);
      setScanResults([newScan, ...scanResults]);
      return newScan;
    } catch (err) {
      console.error('Save scan result error:', err);
      throw err;
    }
  };

  const deleteScanResult = async (scanId) => {
    try {
      const userId = FirebaseService.getCurrentUserId();
      await FirebaseService.deleteScanResult(userId, scanId);
      
      setScanResults(scanResults.filter(scan => scan.id !== scanId));
    } catch (err) {
      console.error('Delete scan result error:', err);
      throw err;
    }
  };

  const getRecentPCOSDetections = () => {
    return scanResults.filter(scan => scan.result.isPCOS);
  };

  const getAverageConfidence = () => {
    if (scanResults.length === 0) return 0;
    
    const total = scanResults.reduce((sum, scan) => sum + scan.result.confidence, 0);
    return total / scanResults.length;
  };

  return {
    scanResults,
    loading,
    error,
    saveScanResult, // Only saves text results, no image
    deleteScanResult,
    refreshScanResults: loadScanResults,
    getRecentPCOSDetections,
    getAverageConfidence,
  };
};

/**
 * Hook for authentication
 */
export const useAuth = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    FirebaseService.initialize();
    
    // Listen to auth state
    const checkAuth = () => {
      const currentUser = FirebaseService.getCurrentUserId();
      setUser(currentUser);
      setLoading(false);
    };

    checkAuth();
    const interval = setInterval(checkAuth, 1000);
    
    return () => clearInterval(interval);
  }, []);

  const signInAnonymous = async () => {
    try {
      const user = await FirebaseService.signInAnonymous();
      setUser(user.uid);
      return user;
    } catch (error) {
      throw error;
    }
  };

  const signUpWithEmail = async (email, password) => {
    try {
      const user = await FirebaseService.signUpWithEmail(email, password);
      setUser(user.uid);
      return user;
    } catch (error) {
      throw error;
    }
  };

  const signInWithEmail = async (email, password) => {
    try {
      const user = await FirebaseService.signInWithEmail(email, password);
      setUser(user.uid);
      return user;
    } catch (error) {
      throw error;
    }
  };

  const signOut = async () => {
    try {
      await FirebaseService.signOutUser();
      setUser(null);
    } catch (error) {
      throw error;
    }
  };

  return {
    user,
    loading,
    signInAnonymous,
    signUpWithEmail,
    signInWithEmail,
    signOut,
  };
};
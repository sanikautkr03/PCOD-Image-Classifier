// src/hooks/useSymptomData.js - Updated with Firebase
import {useState, useEffect} from 'react';
import FirebaseService from '../services/FirebaseService';

export const useSymptomData = () => {
  const [symptomData, setSymptomData] = useState({
    entries: [],
    lastUpdated: null,
  });
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    loadSymptomData();
  }, []);

  const loadSymptomData = async () => {
    try {
      setLoading(true);
      const symptoms = await FirebaseService.getRecentSymptoms(30);
      
      setSymptomData({
        entries: symptoms,
        lastUpdated: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Error loading symptom data:', error);
    } finally {
      setLoading(false);
    }
  };

  const addSymptomEntry = async (entry) => {
    try {
      setSyncing(true);
      await FirebaseService.saveSymptomEntry(entry);
      
      // Reload to get updated list
      await loadSymptomData();
      
      console.log('Symptom entry saved and synced');
    } catch (error) {
      console.error('Error adding symptom entry:', error);
      throw error;
    } finally {
      setSyncing(false);
    }
  };

  const updateSymptomEntry = async (symptomId, updatedEntry) => {
    try {
      setSyncing(true);
      await FirebaseService.updateSymptomEntry(symptomId, updatedEntry);
      await loadSymptomData();
      
      console.log('Symptom entry updated and synced');
    } catch (error) {
      console.error('Error updating symptom entry:', error);
      throw error;
    } finally {
      setSyncing(false);
    }
  };

  const deleteSymptomEntry = async (symptomId) => {
    try {
      setSyncing(true);
      await FirebaseService.deleteSymptomEntry(symptomId);
      await loadSymptomData();
      
      console.log('Symptom entry deleted and synced');
    } catch (error) {
      console.error('Error deleting symptom entry:', error);
      throw error;
    } finally {
      setSyncing(false);
    }
  };

  const syncData = async () => {
    try {
      setSyncing(true);
      await loadSymptomData();
      console.log('Symptom data synced from Firebase');
    } catch (error) {
      console.error('Error syncing symptom data:', error);
      throw error;
    } finally {
      setSyncing(false);
    }
  };

  return {
    symptomData,
    loading,
    syncing,
    addSymptomEntry,
    updateSymptomEntry,
    deleteSymptomEntry,
    syncData,
  };
};
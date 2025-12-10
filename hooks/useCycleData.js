// src/hooks/useCycleData.js - Updated with Firebase integration
import {useState, useEffect} from 'react';
import FirebaseService from '../services/FirebaseService';

export const useCycleData = () => {
  const [cycleData, setCycleData] = useState({
    lastPeriodDate: null,
    averageCycle: 28,
    averagePeriod: 5,
    periodDays: [],
    fertileDays: [],
  });
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    loadCycleData();
  }, []);

  const loadCycleData = async () => {
    try {
      setLoading(true);
      
      // Load cycle data from Firebase
      const data = await FirebaseService.getCycleData();
      
      if (data) {
        setCycleData(data);
      }
      
      // Load period days
      const periodDays = await FirebaseService.getAllPeriodDays();
      if (periodDays && periodDays.length > 0) {
        setCycleData(prev => ({
          ...prev,
          periodDays: periodDays.map(p => ({
            date: p.date,
            flowType: p.flowType,
            id: p.id
          }))
        }));
      }
    } catch (error) {
      console.error('Error loading cycle data:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateCycleData = async (newData) => {
    try {
      setSyncing(true);
      
      const updated = {...cycleData, ...newData};
      setCycleData(updated);
      
      // Save to Firebase
      await FirebaseService.saveCycleData(updated);
      
      console.log('Cycle data synced to Firebase');
    } catch (error) {
      console.error('Error updating cycle data:', error);
      throw error;
    } finally {
      setSyncing(false);
    }
  };

  const addPeriodDay = async (date, flowType) => {
    try {
      setSyncing(true);
      
      // Save to Firebase
      await FirebaseService.addPeriodDay(date, flowType);
      
      // Update local state
      const existingIndex = cycleData.periodDays.findIndex(
        day => day.date === date
      );
      
      let updatedPeriodDays;
      if (existingIndex >= 0) {
        updatedPeriodDays = [...cycleData.periodDays];
        updatedPeriodDays[existingIndex] = {date, flowType};
      } else {
        updatedPeriodDays = [...cycleData.periodDays, {date, flowType}];
      }

      // Sort by date
      updatedPeriodDays.sort((a, b) => new Date(a.date) - new Date(b.date));

      // Update last period date if this is the most recent
      const latestPeriodDate = updatedPeriodDays[updatedPeriodDays.length - 1].date;
      
      await updateCycleData({
        periodDays: updatedPeriodDays,
        lastPeriodDate: latestPeriodDate,
      });
      
      console.log('Period day added and synced');
    } catch (error) {
      console.error('Error adding period day:', error);
      throw error;
    } finally {
      setSyncing(false);
    }
  };

  const deletePeriodDay = async (periodDayId) => {
    try {
      setSyncing(true);
      
      // Delete from Firebase
      await FirebaseService.deletePeriodDay(periodDayId);
      
      // Update local state
      const updatedPeriodDays = cycleData.periodDays.filter(
        day => day.id !== periodDayId
      );
      
      setCycleData(prev => ({
        ...prev,
        periodDays: updatedPeriodDays
      }));
      
      console.log('Period day deleted and synced');
    } catch (error) {
      console.error('Error deleting period day:', error);
      throw error;
    } finally {
      setSyncing(false);
    }
  };

  const calculateAverageCycle = () => {
    if (cycleData.periodDays.length < 2) return 28;

    const periods = cycleData.periodDays
      .filter((day, index, arr) => {
        if (index === 0) return true;
        const prevDate = new Date(arr[index - 1].date);
        const currDate = new Date(day.date);
        const daysDiff = (currDate - prevDate) / (1000 * 60 * 60 * 24);
        return daysDiff > 7;
      });

    if (periods.length < 2) return 28;

    const cycles = [];
    for (let i = 1; i < periods.length; i++) {
      const diff = (new Date(periods[i].date) - new Date(periods[i - 1].date)) / 
                   (1000 * 60 * 60 * 24);
      cycles.push(diff);
    }

    const average = cycles.reduce((a, b) => a + b, 0) / cycles.length;
    return Math.round(average);
  };

  const syncData = async () => {
    try {
      setSyncing(true);
      await loadCycleData();
      console.log('Cycle data synced from Firebase');
    } catch (error) {
      console.error('Error syncing cycle data:', error);
      throw error;
    } finally {
      setSyncing(false);
    }
  };

  return {
    cycleData,
    loading,
    syncing,
    updateCycleData,
    addPeriodDay,
    deletePeriodDay,
    calculateAverageCycle,
    syncData,
  };
};
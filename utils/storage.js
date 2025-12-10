// src/utils/storage.js
import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  CYCLE_DATA: '@pcod_cycle_data',
  SYMPTOM_DATA: '@pcod_symptom_data',
  USER_PROFILE: '@pcod_user_profile',
};

export const saveData = async (key, data) => {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(data));
    return true;
  } catch (error) {
    console.error('Error saving data:', error);
    return false;
  }
};

export const getData = async (key) => {
  try {
    const data = await AsyncStorage.getItem(key);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.error('Error getting data:', error);
    return null;
  }
};

export const clearAllData = async () => {
  try {
    await AsyncStorage.multiRemove(Object.values(KEYS));
    return true;
  } catch (error) {
    console.error('Error clearing data:', error);
    return false;
  }
};

export const saveCycleData = (data) => saveData(KEYS.CYCLE_DATA, data);
export const getCycleData = () => getData(KEYS.CYCLE_DATA);

export const saveSymptomData = (data) => saveData(KEYS.SYMPTOM_DATA, data);
export const getSymptomData = () => getData(KEYS.SYMPTOM_DATA);

export const saveUserProfile = (data) => saveData(KEYS.USER_PROFILE, data);
export const getUserProfile = () => getData(KEYS.USER_PROFILE);
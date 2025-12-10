// src/services/FirebaseService.js
import {
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  addDoc,
  serverTimestamp
} from 'firebase/firestore';
import { db, auth } from '../config/firebase';

/**
 * Centralized Firebase Service
 * Handles: Profiles, Cycles, Periods, Symptoms, AI Scans, Progress
 */
class FirebaseService {
  constructor() {
    this.userId = null; // Will be set dynamically
  }

  // =====================================================
  // 🔹 USER MANAGEMENT
  // =====================================================

  /** Get currently signed-in user ID (if using Firebase Auth) */
  // Inside FirebaseService.js
  getCurrentUserId() {
    const user = auth.currentUser;
    return user ? user.uid : null;
  }

  /** Set current user manually (for anonymous use) */
  setUserId(userId) {
    this.userId = userId;
  }

  /** Generate an anonymous user ID if no auth is used */
  generateUserId() {
    return 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }

  /** Ensure userId is always available */
  async getUserId() {
    if (!this.userId) {
      const storedUserId = await this.getFromLocalStorage('userId');
      if (storedUserId) {
        this.userId = storedUserId;
      } else {
        this.userId = this.generateUserId();
        await this.saveToLocalStorage('userId', this.userId);
      }
    }
    return this.userId;
  }

  // =====================================================
  // 🔹 PROFILE OPERATIONS
  // =====================================================

  async saveProfile(profileData) {
    try {
      const uid = await this.getUserId();
      const profileRef = doc(db, 'users', uid);

      const data = {
        ...profileData,
        userId: uid,
        updatedAt: serverTimestamp(),
        createdAt: profileData.createdAt || serverTimestamp(),
      };

      await setDoc(profileRef, data, { merge: true });
      console.log('✅ Profile saved successfully');
      return { success: true, uid };
    } catch (error) {
      console.error('❌ Error saving profile:', error);
      throw error;
    }
  }

  async getProfile() {
    try {
      const uid = await this.getUserId();
      const profileRef = doc(db, 'users', uid);
      const profileSnap = await getDoc(profileRef);

      return profileSnap.exists() ? profileSnap.data() : null;
    } catch (error) {
      console.error('❌ Error getting profile:', error);
      throw error;
    }
  }

  async updateProfile(updates) {
    try {
      const uid = await this.getUserId();
      const profileRef = doc(db, 'users', uid);

      await updateDoc(profileRef, {
        ...updates,
        updatedAt: serverTimestamp(),
      });

      console.log('✅ Profile updated successfully');
      return { success: true };
    } catch (error) {
      console.error('❌ Error updating profile:', error);
      throw error;
    }
  }

  // =====================================================
  // 🔹 CYCLE TRACKING
  // =====================================================

  async saveCycleData(cycleData) {
    const uid = await this.getUserId();
    const cycleRef = doc(db, 'users', uid, 'cycleData', 'current');
    const data = { ...cycleData, updatedAt: serverTimestamp(), userId: uid };
    await setDoc(cycleRef, data, { merge: true });
  }

  async getCycleData() {
    const uid = await this.getUserId();
    const cycleRef = doc(db, 'users', uid, 'cycleData', 'current');
    const snap = await getDoc(cycleRef);
    return snap.exists() ? snap.data() : null;
  }

  /**
   * ✅ New method to fetch all cycle records
   */
  async getCycleRecords(limitCount = 30) {
    try {
      const uid = await this.getUserId();
      const cyclesRef = collection(db, 'users', uid, 'cycleData');

      const q = query(
        cyclesRef,
        orderBy('updatedAt', 'desc'),
        limit(limitCount)
      );

      const snapshot = await getDocs(q);
      return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
      console.error('Error loading cycle records:', error);
      throw error;
    }
  }

  // =====================================================
  // 🔹 PERIOD DAYS
  // =====================================================

  async addPeriodDay(date, flowType) {
    const uid = await this.getUserId();
    const ref = collection(db, 'users', uid, 'periodDays');
    await addDoc(ref, { date, flowType, createdAt: serverTimestamp(), userId: uid });
  }

  async getAllPeriodDays() {
    const uid = await this.getUserId();
    const ref = collection(db, 'users', uid, 'periodDays');
    const q = query(ref, orderBy('date', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  }

  // =====================================================
  // 🔹 SYMPTOM TRACKING
  // =====================================================

  async saveSymptomEntry(symptomData) {
    const uid = await this.getUserId();
    const ref = collection(db, 'users', uid, 'symptoms');
    await addDoc(ref, { ...symptomData, userId: uid, createdAt: serverTimestamp() });
  }

  async getRecentSymptoms(limitCount = 30) {
    const uid = await this.getUserId();
    const ref = collection(db, 'users', uid, 'symptoms');
    const q = query(ref, orderBy('date', 'desc'), limit(limitCount));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  }
  
  /**
 * Get all symptom logs (for history screens)
 */
  async getSymptomLogs() {
    try {
      const userId = await this.getUserId();
      const symptomRef = collection(db, 'users', userId, 'symptoms');
      const q = query(symptomRef, orderBy('date', 'desc'));
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
      console.error('Error getting symptom logs:', error);
      throw error;
    }
  }

  // =====================================================
  // 🔹 AI SCAN RESULTS
  // =====================================================

  async saveScanResult(scanData) {
    const uid = await this.getUserId();
    const ref = collection(db, 'users', uid, 'scanResults');
    await addDoc(ref, { ...scanData, userId: uid, createdAt: serverTimestamp() });
  }

  async getScanHistory(limitCount = 20) {
    const uid = await this.getUserId();
    const ref = collection(db, 'users', uid, 'scanResults');
    const q = query(ref, orderBy('createdAt', 'desc'), limit(limitCount));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  }

  // =====================================================
  // 🔹 PROGRESS TRACKING
  // =====================================================

  async saveDailyProgress(date, progressData) {
    const uid = await this.getUserId();
    const ref = doc(db, 'users', uid, 'progress', date);
    await setDoc(ref, { ...progressData, userId: uid, updatedAt: serverTimestamp() }, { merge: true });
  }

  async getProgressData(startDate, endDate) {
    const uid = await this.getUserId();
    const ref = collection(db, 'users', uid, 'progress');
    const q = query(ref, where('date', '>=', startDate), where('date', '<=', endDate), orderBy('date', 'asc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  }

  // =====================================================
  // 🔹 UTILITIES
  // =====================================================

  async saveToLocalStorage(key, value) {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        localStorage.setItem(key, JSON.stringify(value));
      }
    } catch (e) {
      console.error('Local storage save error:', e);
    }
  }

  async getFromLocalStorage(key) {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const v = localStorage.getItem(key);
        return v ? JSON.parse(v) : null;
      }
      return null;
    } catch (e) {
      console.error('Local storage get error:', e);
      return null;
    }
  }

  async clearAllData() {
    const uid = await this.getUserId();
    const subCollections = ['periodDays', 'symptoms', 'scanResults', 'progress', 'cycleData'];
    for (const name of subCollections) {
      const ref = collection(db, 'users', uid, name);
      const snap = await getDocs(ref);
      const deletes = snap.docs.map(d => deleteDoc(d.ref));
      await Promise.all(deletes);
    }
  }
}

// Export singleton
export default new FirebaseService();
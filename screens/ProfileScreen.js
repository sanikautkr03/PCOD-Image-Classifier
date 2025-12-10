// src/screens/ProfileScreen.js
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Header from '../components/common/Header';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import { COLORS } from '../constants/colors';
import FirebaseService from '../services/FirebaseService';
import { collection, getDocs as fetchDocs, doc, getDoc, updateDoc } from 'firebase/firestore';
import { auth, db } from '../config/firebase';
import { signOut } from 'firebase/auth';

const ProfileScreen = ({ navigation }) => {
  const [anonymousMode, setAnonymousMode] = useState(false);
  const [notifications, setNotifications] = useState(true);
  const [periodReminders, setPeriodReminders] = useState(true);
  const [symptomReminders, setSymptomReminders] = useState(true);
  const [profile, setProfile] = useState({
    name: '',
    email: '',
    age: '',
    height: '',
    weight: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editMode, setEditMode] = useState(false);

  // 🔹 Test Firestore connection (optional)
  useEffect(() => {
    (async () => {
      try {
        const testRef = collection(db, 'test');
        const snap = await fetchDocs(testRef);
        console.log('✅ Firestore connected! Docs:', snap.size);
      } catch (err) {
        console.error('❌ Firestore test failed:', err);
      }
    })();
  }, []);

  // 🔹 Load profile data from Firestore
  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      setLoading(true);
      const user = auth.currentUser;
      if (!user) {
        Alert.alert('Error', 'No authenticated user found.');
        return;
      }

      const profileRef = doc(db, 'users', user.uid);
      const profileSnap = await getDoc(profileRef);

      if (profileSnap.exists()) {
        const data = profileSnap.data();
        setProfile({
          name: data.name || '',
          email: data.email || user.email || '',
          age: data.age || '',
          height: data.height || '',
          weight: data.weight || '',
        });
        setAnonymousMode(data.anonymousMode || false);
        setNotifications(data.notifications !== false);
        setPeriodReminders(data.periodReminders !== false);
        setSymptomReminders(data.symptomReminders !== false);
      } else {
        // If no doc, create a new one
        await updateDoc(profileRef, { email: user.email, createdAt: new Date().toISOString() });
        setProfile({ ...profile, email: user.email });
      }
    } catch (error) {
      console.error('Error loading profile:', error);
      Alert.alert('Error', 'Failed to load profile data');
    } finally {
      setLoading(false);
    }
  };

  // 🔹 Save profile changes
  const saveProfile = async () => {
    try {
      setSaving(true);
      const user = auth.currentUser;
      if (!user) {
        Alert.alert('Error', 'User not authenticated');
        return;
      }

      const profileRef = doc(db, 'users', user.uid);
      await updateDoc(profileRef, {
        ...profile,
        anonymousMode,
        notifications,
        periodReminders,
        symptomReminders,
        updatedAt: new Date().toISOString(),
      });

      Alert.alert('Success', 'Profile saved successfully!');
      setEditMode(false);
    } catch (error) {
      console.error('Error saving profile:', error);
      Alert.alert('Error', 'Failed to save profile');
    } finally {
      setSaving(false);
    }
  };

  // 🔹 Logout logic
  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigation.replace('Login');
      Alert.alert('Logged Out', 'You have been successfully logged out.');
    } catch (error) {
      console.error('Logout error:', error);
      Alert.alert('Error', 'Failed to log out.');
    }
  };

  const handleClearData = async () => {
    Alert.alert(
      'Clear All Data',
      'Are you sure you want to delete all your data? This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: async () => {
            try {
              await FirebaseService.clearAllData();
              Alert.alert('Success', 'All data has been deleted.');
              setProfile({ name: '', email: '', age: '', height: '', weight: '' });
            } catch (error) {
              Alert.alert('Error', 'Failed to clear data');
            }
          },
        },
      ]
    );
  };

  const handleExportData = async () => {
    try {
      const user = auth.currentUser;
      if (!user) {
        Alert.alert('Error', 'No user found.');
        return;
      }

      const profileData = await FirebaseService.getProfile();
      const cycleData = await FirebaseService.getCycleData();
      const periodDays = await FirebaseService.getAllPeriodDays();
      const symptoms = await FirebaseService.getRecentSymptoms(100);
      const scanHistory = await FirebaseService.getScanHistory(50);

      const exportData = {
        profile: profileData,
        cycleData,
        periodDays,
        symptoms,
        scanHistory,
        exportDate: new Date().toISOString(),
      };

      console.log('Export data:', exportData);
      Alert.alert('Export Ready', 'Your data has been logged in the console.');
    } catch (error) {
      console.error('Export error:', error);
      Alert.alert('Error', 'Failed to export data.');
    }
  };

  // 🔹 Helper UI Components
  const SettingItem = ({ title, description, value, onValueChange }) => (
    <View style={styles.settingItem}>
      <View style={styles.settingInfo}>
        <Text style={styles.settingTitle}>{title}</Text>
        {description && <Text style={styles.settingDescription}>{description}</Text>}
      </View>
      <Switch
        value={value}
        onValueChange={(val) => onValueChange(val)}
        trackColor={{ false: COLORS.border, true: COLORS.primary }}
        thumbColor={value ? COLORS.textWhite : COLORS.textLight}
      />
    </View>
  );

  const MenuItem = ({ icon, title, subtitle, onPress, color = COLORS.primary }) => (
    <TouchableOpacity style={styles.menuItem} onPress={onPress}>
      <View style={[styles.menuIcon, { backgroundColor: color }]}>
        <Text style={styles.menuIconText}>{icon}</Text>
      </View>
      <View style={styles.menuContent}>
        <Text style={styles.menuTitle}>{title}</Text>
        {subtitle && <Text style={styles.menuSubtitle}>{subtitle}</Text>}
      </View>
      <Text style={styles.menuArrow}>›</Text>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.container}>
        <Header title="Profile & Settings" subtitle="Loading..." gradient={COLORS.gradientTertiary} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Loading profile...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Header
        title="Profile & Settings"
        subtitle="Manage your account"
        gradient={COLORS.gradientTertiary}
      />

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Profile Card */}
        <Card>
          <View style={styles.profileHeader}>
            <LinearGradient colors={COLORS.gradientMixed} style={styles.avatar}>
              <Text style={styles.avatarText}>
                {profile.name ? profile.name.charAt(0).toUpperCase() : '👤'}
              </Text>
            </LinearGradient>
            <View style={styles.profileInfo}>
              <Text style={styles.profileName}>
                {anonymousMode ? 'Anonymous User' : profile.name || 'Welcome User'}
              </Text>
              <Text style={styles.profileEmail}>
                {anonymousMode ? 'Privacy Mode Active' : profile.email || 'Add email'}
              </Text>
            </View>
          </View>

          {editMode ? (
            <View style={styles.editForm}>
              {['Name', 'Email', 'Age', 'Height (cm)', 'Weight (kg)'].map((label, idx) => (
                <TextInput
                  key={idx}
                  style={styles.input}
                  placeholder={label}
                  keyboardType={label.includes('Age') || label.includes('Height') || label.includes('Weight') ? 'numeric' : 'default'}
                  value={profile[label.toLowerCase().split(' ')[0]] || ''}
                  onChangeText={(text) => setProfile({ ...profile, [label.toLowerCase().split(' ')[0]]: text })}
                />
              ))}

              <View style={styles.editButtons}>
                <Button
                  title="Cancel"
                  onPress={() => {
                    setEditMode(false);
                    loadProfile();
                  }}
                  style={styles.editButton}
                  gradient={[COLORS.textSecondary, COLORS.textLight]}
                />
                <Button
                  title={saving ? 'Saving...' : 'Save'}
                  onPress={saveProfile}
                  style={styles.editButton}
                  gradient={COLORS.gradientPrimary}
                  disabled={saving}
                />
              </View>
            </View>
          ) : (
            <>
              {(profile.age || profile.height || profile.weight) && (
                <View style={styles.profileStats}>
                  {profile.age && (
                    <View style={styles.statItem}>
                      <Text style={styles.statLabel}>Age</Text>
                      <Text style={styles.statValue}>{profile.age} yrs</Text>
                    </View>
                  )}
                  {profile.height && (
                    <View style={styles.statItem}>
                      <Text style={styles.statLabel}>Height</Text>
                      <Text style={styles.statValue}>{profile.height} cm</Text>
                    </View>
                  )}
                  {profile.weight && (
                    <View style={styles.statItem}>
                      <Text style={styles.statLabel}>Weight</Text>
                      <Text style={styles.statValue}>{profile.weight} kg</Text>
                    </View>
                  )}
                </View>
              )}
              <Button
                title="Edit Profile"
                gradient={COLORS.gradientPrimary}
                style={styles.editProfileButton}
                onPress={() => setEditMode(true)}
              />
            </>
          )}
        </Card>

        {/* Notifications */}
        <Card>
          <Text style={styles.sectionTitle}>Notifications</Text>
          <SettingItem title="Enable Notifications" value={notifications} onValueChange={setNotifications} />
          <SettingItem title="Period Reminders" value={periodReminders} onValueChange={setPeriodReminders} />
          <SettingItem title="Symptom Reminders" value={symptomReminders} onValueChange={setSymptomReminders} />
        </Card>

        {/* Privacy Settings */}
        <Card>
          <Text style={styles.sectionTitle}>Privacy & Security</Text>
          <SettingItem
            title="Anonymous Mode"
            description="Hide email and personal identifiers"
            value={anonymousMode}
            onValueChange={setAnonymousMode}
          />
        </Card>

        {/* Data Management */}
        <Card>
          <Text style={styles.sectionTitle}>Data Management</Text>
          <MenuItem icon="📤" title="Export Data" subtitle="Download your health data" onPress={handleExportData} color={COLORS.info} />
          <MenuItem icon="🗑️" title="Clear All Data" subtitle="Delete all tracked data" onPress={handleClearData} color={COLORS.error} />
        </Card>

        {/* Logout */}
        <Card>
          <TouchableOpacity onPress={handleLogout}>
            <Text style={{ color: 'red', fontSize: 18, fontWeight: '600', textAlign: 'center', paddingVertical: 10 }}>
              Logout
            </Text>
          </TouchableOpacity>
        </Card>
      </ScrollView>
    </View>
  );
};

// --- Styles ---
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { flex: 1, paddingHorizontal: 20 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { fontSize: 16, color: COLORS.textSecondary, marginTop: 16 },
  profileHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  avatar: { width: 70, height: 70, borderRadius: 35, justifyContent: 'center', alignItems: 'center', marginRight: 16 },
  avatarText: { fontSize: 32, color: COLORS.textWhite, fontWeight: 'bold' },
  profileInfo: { flex: 1 },
  profileName: { fontSize: 20, fontWeight: 'bold', color: COLORS.textPrimary, marginBottom: 4 },
  profileEmail: { fontSize: 14, color: COLORS.textSecondary },
  profileStats: { flexDirection: 'row', justifyContent: 'space-around', paddingVertical: 16, borderTopWidth: 1, borderTopColor: COLORS.border, marginBottom: 16 },
  statItem: { alignItems: 'center' },
  statLabel: { fontSize: 12, color: COLORS.textSecondary },
  statValue: { fontSize: 16, fontWeight: 'bold', color: COLORS.textPrimary },
  editForm: { marginTop: 16 },
  input: { backgroundColor: COLORS.lightBackground, borderRadius: 12, paddingHorizontal: 16, paddingVertical: 12, fontSize: 16, color: COLORS.textPrimary, marginBottom: 12, borderWidth: 1, borderColor: COLORS.border },
  editButtons: { flexDirection: 'row', gap: 12, marginTop: 8 },
  editButton: { flex: 1 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 16 },
  settingItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  settingInfo: { flex: 1, marginRight: 12 },
  settingTitle: { fontSize: 16, fontWeight: '600', color: COLORS.textPrimary },
  settingDescription: { fontSize: 12, color: COLORS.textSecondary },
  menuItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  menuIcon: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  menuIconText: { fontSize: 20 },
  menuContent: { flex: 1 },
  menuTitle: { fontSize: 16, fontWeight: '600', color: COLORS.textPrimary },
  menuSubtitle: { fontSize: 12, color: COLORS.textSecondary },
  menuArrow: { fontSize: 24, color: COLORS.textLight },
});

export default ProfileScreen;
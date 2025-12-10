// App.js
import React from 'react';
import {StatusBar, SafeAreaView} from 'react-native';
import AppNavigator from './navigation/AppNavigator';
import {COLORS} from './constants/colors';
import FirebaseService from './services/FirebaseService';

const App = () => {
  return (
    <SafeAreaView style={{flex: 1, backgroundColor: COLORS.background}}>
      <StatusBar
        barStyle="light-content"
        backgroundColor={COLORS.primary}
        translucent={false}
      />
       FirebaseService.initialize();
      <AppNavigator />
    </SafeAreaView>
  );
};

export default App;
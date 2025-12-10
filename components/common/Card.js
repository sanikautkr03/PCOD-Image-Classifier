// src/components/common/Card.js
import React from 'react';
import {View, StyleSheet} from 'react-native';
import {COLORS} from '../../constants/colors';

const Card = ({children, style, noPadding = false}) => {
  return (
    <View style={[styles.container, style, noPadding && styles.noPadding]}>
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.cardBackground,
    borderRadius: 15,
    padding: 20,
    marginVertical: 8,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
  },
  noPadding: {
    padding: 0,
  },
});

export default Card;
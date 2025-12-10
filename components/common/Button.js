// src/components/common/Button.js
import React from 'react';
import {TouchableOpacity, Text, StyleSheet} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {COLORS} from '../../constants/colors';

const Button = ({
  title,
  onPress,
  style,
  textStyle,
  gradient = COLORS.gradientMixed,
  disabled = false,
}) => {
  return (
    <TouchableOpacity
      style={[styles.container, style, disabled && styles.disabled]}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.8}>
      <LinearGradient colors={gradient} style={styles.gradient}>
        <Text style={[styles.text, textStyle]}>{title}</Text>
      </LinearGradient>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 25,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  gradient: {
    paddingVertical: 15,
    paddingHorizontal: 30,
    alignItems: 'center',
  },
  text: {
    color: COLORS.textWhite,
    fontSize: 16,
    fontWeight: '600',
  },
  disabled: {
    opacity: 0.5,
  },
});

export default Button;



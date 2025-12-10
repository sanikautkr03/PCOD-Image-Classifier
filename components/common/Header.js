// src/components/common/Header.js
import React from 'react';
import {View, Text, StyleSheet, TouchableOpacity} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {COLORS} from '../../constants/colors';

const Header = ({
  title,
  subtitle,
  rightIcon,
  onRightIconPress,
  gradient = COLORS.gradientMixed,
}) => {
  return (
    <LinearGradient colors={gradient} style={styles.container}>
      <View style={styles.content}>
        <View style={styles.textContainer}>
          <Text style={styles.title}>{title}</Text>
          {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
        </View>
        {rightIcon && (
          <TouchableOpacity onPress={onRightIconPress} style={styles.iconButton}>
            <Text style={styles.icon}>{rightIcon}</Text>
          </TouchableOpacity>
        )}
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
  },
  content: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.textWhite,
  },
  subtitle: {
    fontSize: 16,
    color: COLORS.textWhite,
    opacity: 0.9,
    marginTop: 4,
  },
  iconButton: {
    padding: 8,
  },
  icon: {
    fontSize: 24,
    color: COLORS.textWhite,
  },
});

export default Header;
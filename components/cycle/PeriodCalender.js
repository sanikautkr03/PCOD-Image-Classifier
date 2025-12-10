// src/components/cycle/PeriodCalendar.js
import React, {useState} from 'react';
import {View, Text, StyleSheet, TouchableOpacity} from 'react-native';
import {Calendar} from 'react-native-calendars';
import {COLORS} from '../../constants/colors';
import {useCycleData} from '../../hooks/useCycleData';
import {FLOW_INTENSITY} from '../../constants/symptoms';

const PeriodCalendar = () => {
  const {cycleData, addPeriodDay} = useCycleData();
  const [selectedDate, setSelectedDate] = useState(null);

  const formatDateString = (date) => date.toISOString().split('T')[0];

  const getMarkedDates = () => {
    const marked = {};

    // Period days
    cycleData.periodDays?.forEach((day) => {
      marked[day.date] = {
        selected: true,
        selectedColor: COLORS.periodActive,
        selectedTextColor: COLORS.textWhite,
      };
    });

    // Fertile window (days 10–17 after last period)
    if (cycleData.lastPeriodDate) {
      const lastPeriod = new Date(cycleData.lastPeriodDate);
      for (let i = 10; i <= 17; i++) {
        const fertileDate = new Date(lastPeriod);
        fertileDate.setDate(fertileDate.getDate() + i);
        const dateString = formatDateString(fertileDate);
        marked[dateString] = {
          marked: true,
          dotColor: COLORS.fertileWindow,
        };
      }

      // Ovulation (day 14 after last period)
      const ovulationDate = new Date(lastPeriod);
      ovulationDate.setDate(ovulationDate.getDate() + 14);
      const ovulationString = formatDateString(ovulationDate);
      marked[ovulationString] = {
        ...marked[ovulationString],
        marked: true,
        dotColor: COLORS.ovulation,
      };
    }

    return marked;
  };

  const handleDayPress = (day) => {
    setSelectedDate(day.dateString);
    // Default flow = medium
    addPeriodDay(day.dateString, 'medium');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Period Calendar</Text>
      <Calendar
        onDayPress={handleDayPress}
        markedDates={getMarkedDates()}
        theme={{
          backgroundColor: COLORS.cardBackground,
          calendarBackground: COLORS.cardBackground,
          todayTextColor: COLORS.primary,
          dayTextColor: COLORS.textPrimary,
          arrowColor: COLORS.primary,
          monthTextColor: COLORS.textPrimary,
          textDayFontWeight: '500',
          textMonthFontWeight: 'bold',
          textDayHeaderFontWeight: '600',
        }}
      />

      {selectedDate && (
        <View style={styles.flowInfo}>
          <Text style={styles.flowLabel}>
            Added period on {selectedDate} with default flow
          </Text>
          <View style={styles.flowOptions}>
            {FLOW_INTENSITY.map((flow) => (
              <TouchableOpacity
                key={flow.id}
                style={[styles.flowDot, {backgroundColor: flow.color}]}
              />
            ))}
          </View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: 12,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  flowInfo: {
    marginTop: 12,
    alignItems: 'center',
  },
  flowLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginBottom: 8,
  },
  flowOptions: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  flowDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    marginHorizontal: 4,
  },
});

export default PeriodCalendar;
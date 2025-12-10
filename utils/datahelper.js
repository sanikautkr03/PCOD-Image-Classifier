// src/utils/dateHelpers.js
export const formatDate = (date) => {
  return date.toISOString().split('T')[0];
};

export const getDaysBetween = (date1, date2) => {
  const diffTime = Math.abs(date2 - date1);
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

export const addDays = (date, days) => {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
};

export const getMonthName = (date) => {
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  return months[date.getMonth()];
};

export const calculateCyclePhase = (currentDay, cycleLength = 28) => {
  if (currentDay <= 5) {
    return {name: 'Menstrual', color: '#EF4444', description: 'Period phase'};
  } else if (currentDay <= 13) {
    return {name: 'Follicular', color: '#3B82F6', description: 'Pre-ovulation'};
  } else if (currentDay <= 15) {
    return {name: 'Ovulation', color: '#8B5CF6', description: 'Fertile window'};
  } else {
    return {name: 'Luteal', color: '#F59E0B', description: 'Pre-menstrual'};
  }
};

export const predictNextPeriod = (lastPeriodDate, cycleLength = 28) => {
  const nextPeriod = addDays(new Date(lastPeriodDate), cycleLength);
  const today = new Date();
  const daysUntil = getDaysBetween(today, nextPeriod);
  
  return {
    date: nextPeriod,
    daysUntil,
    formatted: formatDate(nextPeriod),
  };
};

export const getFertileWindow = (lastPeriodDate, cycleLength = 28) => {
  const ovulationDay = Math.floor(cycleLength / 2);
  const fertileStart = addDays(new Date(lastPeriodDate), ovulationDay - 5);
  const fertileEnd = addDays(new Date(lastPeriodDate), ovulationDay + 1);
  
  return {
    start: fertileStart,
    end: fertileEnd,
    ovulationDate: addDays(new Date(lastPeriodDate), ovulationDay),
  };
};


import createContextHook from '@nkzw/create-context-hook';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState, useCallback } from 'react';

export interface SmokingRecord {
  id: number;
  timestamp: string;
  date: string;
  hour: number;
}

export interface DailyStats {
  date: string;
  count: number;
}

export interface HourlyStats {
  hour: number;
  count: number;
}

const STORAGE_KEY = 'smoking_records';

export const [SmokingProvider, useSmoking] = createContextHook(() => {
  const [records, setRecords] = useState<SmokingRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const saveRecords = useCallback(async (newRecords: SmokingRecord[]) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newRecords));
    } catch (error) {
      console.error('Save records error:', error);
    }
  }, []);

  const loadStoredRecords = useCallback(async () => {
    try {
      const storedRecords = await AsyncStorage.getItem(STORAGE_KEY);
      if (storedRecords) {
        const parsed = JSON.parse(storedRecords);
        // Sort by timestamp descending
        const sorted = parsed.sort((a: SmokingRecord, b: SmokingRecord) => 
          new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
        );
        setRecords(sorted);
      }
    } catch (error) {
      console.error('Load records error:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const addSmokingRecord = useCallback(async () => {
    const now = new Date();
    const timestamp = now.toISOString();
    const date = now.toISOString().split('T')[0];
    const hour = now.getHours();

    try {
      const newRecord: SmokingRecord = {
        id: Date.now(),
        timestamp,
        date,
        hour
      };
      
      const updatedRecords = [newRecord, ...records];
      setRecords(updatedRecords);
      await saveRecords(updatedRecords);
    } catch (error) {
      console.error('Add record error:', error);
    }
  }, [records, saveRecords]);

  const resetAllData = useCallback(async () => {
    try {
      await AsyncStorage.removeItem(STORAGE_KEY);
      setRecords([]);
    } catch (error) {
      console.error('Reset data error:', error);
    }
  }, []);

  const getTodayCount = useCallback(() => {
    const today = new Date().toISOString().split('T')[0];
    return records.filter(record => record.date === today).length;
  }, [records]);

  const getTodayHourlyData = useCallback((): HourlyStats[] => {
    const today = new Date().toISOString().split('T')[0];
    const todayRecords = records.filter(record => record.date === today);
    
    const hourlyData: HourlyStats[] = [];
    for (let hour = 0; hour < 24; hour++) {
      const count = todayRecords.filter(record => record.hour === hour).length;
      hourlyData.push({ hour, count });
    }
    
    return hourlyData;
  }, [records]);

  const getDailyStats = useCallback((days: number): DailyStats[] => {
    const stats: { [date: string]: number } = {};
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(endDate.getDate() - days + 1);

    for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
      const dateStr = d.toISOString().split('T')[0];
      stats[dateStr] = 0;
    }

    records.forEach(record => {
      if (stats.hasOwnProperty(record.date)) {
        stats[record.date]++;
      }
    });

    return Object.entries(stats).map(([date, count]) => ({ date, count }));
  }, [records]);

  const getWeeklyStats = useCallback((weeks: number): DailyStats[] => {
    const stats: { [week: string]: number } = {};
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(endDate.getDate() - (weeks * 7) + 1);

    for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 7)) {
      const weekStart = new Date(d);
      weekStart.setDate(weekStart.getDate() - weekStart.getDay());
      const weekStr = weekStart.toISOString().split('T')[0];
      stats[weekStr] = 0;
    }

    records.forEach(record => {
      const recordDate = new Date(record.date);
      const weekStart = new Date(recordDate);
      weekStart.setDate(weekStart.getDate() - weekStart.getDay());
      const weekStr = weekStart.toISOString().split('T')[0];
      
      if (stats.hasOwnProperty(weekStr)) {
        stats[weekStr]++;
      }
    });

    return Object.entries(stats).map(([date, count]) => ({ date, count }));
  }, [records]);

  const getMonthlyStats = useCallback((months: number): DailyStats[] => {
    const stats: { [month: string]: number } = {};
    const endDate = new Date();
    const startDate = new Date();
    startDate.setMonth(endDate.getMonth() - months + 1);
    startDate.setDate(1);

    for (let d = new Date(startDate); d <= endDate; d.setMonth(d.getMonth() + 1)) {
      const monthStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      stats[monthStr] = 0;
    }

    records.forEach(record => {
      const recordDate = new Date(record.date);
      const monthStr = `${recordDate.getFullYear()}-${String(recordDate.getMonth() + 1).padStart(2, '0')}`;
      
      if (stats.hasOwnProperty(monthStr)) {
        stats[monthStr]++;
      }
    });

    return Object.entries(stats).map(([date, count]) => ({ date, count }));
  }, [records]);

  const getYearlyStats = useCallback((years: number): DailyStats[] => {
    const stats: { [year: string]: number } = {};
    const endYear = new Date().getFullYear();
    const startYear = endYear - years + 1;

    for (let year = startYear; year <= endYear; year++) {
      stats[year.toString()] = 0;
    }

    records.forEach(record => {
      const recordDate = new Date(record.date);
      const yearStr = recordDate.getFullYear().toString();
      
      if (stats.hasOwnProperty(yearStr)) {
        stats[yearStr]++;
      }
    });

    return Object.entries(stats).map(([date, count]) => ({ date, count }));
  }, [records]);

  const getMostCommonHour = useCallback((): number => {
    const hourCounts: { [hour: number]: number } = {};
    
    records.forEach(record => {
      hourCounts[record.hour] = (hourCounts[record.hour] || 0) + 1;
    });

    let maxCount = 0;
    let mostCommonHour = 0;
    
    Object.entries(hourCounts).forEach(([hour, count]) => {
      if (count > maxCount) {
        maxCount = count;
        mostCommonHour = parseInt(hour);
      }
    });

    return mostCommonHour;
  }, [records]);

  const getMostCommonDay = useCallback((): string => {
    const dayCounts: { [day: number]: number } = {};
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    
    records.forEach(record => {
      const day = new Date(record.date).getDay();
      dayCounts[day] = (dayCounts[day] || 0) + 1;
    });

    let maxCount = 0;
    let mostCommonDay = 0;
    
    Object.entries(dayCounts).forEach(([day, count]) => {
      if (count > maxCount) {
        maxCount = count;
        mostCommonDay = parseInt(day);
      }
    });

    return dayNames[mostCommonDay];
  }, [records]);

  const getDailyAverage = useCallback((): number => {
    if (records.length === 0) return 0;
    
    const uniqueDates = [...new Set(records.map(record => record.date))];
    return Math.round((records.length / uniqueDates.length) * 10) / 10;
  }, [records]);

  // useEffect must be called after all other hooks
  useEffect(() => {
    loadStoredRecords();
  }, [loadStoredRecords]);

  return {
    records,
    isLoading,
    addSmokingRecord,
    resetAllData,
    getTodayCount,
    getTodayHourlyData,
    getDailyStats,
    getWeeklyStats,
    getMonthlyStats,
    getYearlyStats,
    getMostCommonHour,
    getMostCommonDay,
    getDailyAverage,
  };
});
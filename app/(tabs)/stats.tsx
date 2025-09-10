import React, { useState } from "react";
import { StyleSheet, Text, View, TouchableOpacity, ScrollView } from "react-native";
import { useSmoking } from "@/hooks/smoking-store";
import { Chart } from "@/components/BarChart";

type Period = 'daily' | 'weekly' | 'monthly' | 'yearly';
type ChartType = 'bar' | 'line';

export default function StatsScreen() {
  const [selectedPeriod, setSelectedPeriod] = useState<Period>('daily');
  const [chartType, setChartType] = useState<ChartType>('bar');
  const { 
    getDailyStats, 
    getWeeklyStats, 
    getMonthlyStats, 
    getYearlyStats,
    getDailyAverage,
    getMostCommonHour,
    getMostCommonDay,
    isLoading 
  } = useSmoking();

  const getStatsData = () => {
    const validPeriod = selectedPeriod && selectedPeriod.trim() ? selectedPeriod : 'daily';
    
    switch (validPeriod) {
      case 'daily':
        return getDailyStats(7).map(item => ({
          label: new Date(item.date).toLocaleDateString('en-US', { weekday: 'short' }),
          value: item.count
        }));
      case 'weekly':
        return getWeeklyStats(4).map(item => ({
          label: new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          value: item.count
        }));
      case 'monthly':
        return getMonthlyStats(6).map(item => ({
          label: new Date(item.date + '-01').toLocaleDateString('en-US', { month: 'short' }),
          value: item.count
        }));
      case 'yearly':
        return getYearlyStats(3).map(item => ({
          label: item.date,
          value: item.count
        }));
      default:
        return [];
    }
  };

  const statsData = getStatsData();
  const maxValue = Math.max(...statsData.map(item => item.value), 1);
  const dailyAverage = getDailyAverage();
  const mostCommonHour = getMostCommonHour();
  const mostCommonDay = getMostCommonDay();

  const getPeriodTitle = () => {
    switch (selectedPeriod) {
      case 'daily': return 'Last 7 Days';
      case 'weekly': return 'Last 4 Weeks';
      case 'monthly': return 'Last 6 Months';
      case 'yearly': return 'Last 3 Years';
      default: return '';
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        {isLoading ? (
          <View style={styles.loadingContainer}>
            <Text>Loading...</Text>
          </View>
        ) : (
          <>
            <View style={styles.periodSelector}>
              {(['daily', 'weekly', 'monthly', 'yearly'] as Period[]).map((period) => (
                <TouchableOpacity
                  key={period}
                  style={[
                    styles.periodButton,
                    selectedPeriod === period && styles.periodButtonActive
                  ]}
                  onPress={() => setSelectedPeriod(period)}
                >
                  <Text style={[
                    styles.periodButtonText,
                    selectedPeriod === period && styles.periodButtonTextActive
                  ]}>
                    {period.charAt(0).toUpperCase() + period.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.chartContainer}>
              <Text style={styles.chartTitle}>{getPeriodTitle()}</Text>
              <Chart 
                data={statsData}
                height={240}
                maxValue={maxValue}
                type={chartType}
                onTypeChange={setChartType}
                color={selectedPeriod === 'daily' ? '#ff6b6b' : selectedPeriod === 'weekly' ? '#4ecdc4' : selectedPeriod === 'monthly' ? '#45b7d1' : '#96ceb4'}
                showValues={true}
              />
            </View>

            <View style={styles.statsContainer}>
              <Text style={styles.statsTitle}>Statistics</Text>
              
              <View style={styles.statRow}>
                <Text style={styles.statLabel}>Daily Average:</Text>
                <Text style={styles.statValue}>{dailyAverage} cigarettes</Text>
              </View>

              <View style={styles.statRow}>
                <Text style={styles.statLabel}>Most Common Hour:</Text>
                <Text style={styles.statValue}>{mostCommonHour}:00</Text>
              </View>

              <View style={styles.statRow}>
                <Text style={styles.statLabel}>Most Common Day:</Text>
                <Text style={styles.statValue}>{mostCommonDay}</Text>
              </View>
            </View>
          </>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center' as const,
    alignItems: 'center' as const,
  },
  content: {
    padding: 20,
  },
  periodSelector: {
    flexDirection: 'row' as const,
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 6,
    marginBottom: 24,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  periodButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center' as const,
    borderRadius: 8,
    marginHorizontal: 2,
  },
  periodButtonActive: {
    backgroundColor: '#3b82f6',
    elevation: 2,
    shadowColor: '#3b82f6',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.3,
    shadowRadius: 2,
  },
  periodButtonText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500' as const,
  },
  periodButtonTextActive: {
    color: 'white',
    fontWeight: 'bold' as const,
  },
  chartContainer: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 24,
    marginBottom: 24,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: 'bold' as const,
    marginBottom: 20,
    textAlign: 'center' as const,
    color: '#2c3e50',
    letterSpacing: 0.5,
  },
  statsContainer: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 24,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  statsTitle: {
    fontSize: 20,
    fontWeight: 'bold' as const,
    marginBottom: 20,
    color: '#2c3e50',
    letterSpacing: 0.5,
  },
  statRow: {
    flexDirection: 'row' as const,
    justifyContent: 'space-between' as const,
    alignItems: 'center' as const,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  statLabel: {
    fontSize: 16,
    color: '#64748b',
    fontWeight: '500' as const,
  },
  statValue: {
    fontSize: 16,
    fontWeight: 'bold' as const,
    color: '#1e293b',
  },
});
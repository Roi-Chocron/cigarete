import React, { useState } from "react";
import { StyleSheet, Text, View, TouchableOpacity, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useSmoking } from "@/hooks/smoking-store";
import { Chart } from "@/components/BarChart";
import { QuickSmokeWidget } from "@/components/QuickSmokeWidget";

type ChartType = 'bar' | 'line';

export default function HomeScreen() {
  const [chartType, setChartType] = useState<ChartType>('bar');
  const insets = useSafeAreaInsets();
  const { 
    addSmokingRecord, 
    getTodayCount, 
    getTodayHourlyData, 
    isLoading 
  } = useSmoking();

  const todayCount = getTodayCount();
  const hourlyData = getTodayHourlyData();

  return (
    <ScrollView style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.content}>
        {isLoading ? (
          <View style={styles.loadingContainer}>
            <Text>Loading...</Text>
          </View>
        ) : (
          <>
            <View style={styles.buttonContainer}>
              <TouchableOpacity 
                style={styles.smokeButton} 
                onPress={addSmokingRecord}
                activeOpacity={0.8}
              >
                <Text style={styles.smokeButtonText}>Smoked 🚬</Text>
              </TouchableOpacity>
              
              <Text style={styles.countText}>
                Today you smoked: {todayCount} cigarettes
              </Text>
            </View>

            <QuickSmokeWidget />

            <View style={styles.chartContainer}>
              <Text style={styles.chartTitle}>Today&apos;s Smoking Pattern (by Hour)</Text>
              {hourlyData.length > 0 ? (
                <Chart 
                  data={hourlyData.map(item => ({ label: `${item.hour}h`, value: item.count }))}
                  height={280}
                  maxValue={Math.max(...hourlyData.map(item => item.count), 1)}
                  type={chartType}
                  onTypeChange={setChartType}
                  color="#ff6b6b"
                  showValues={true}
                />
              ) : (
                <View style={styles.noDataContainer}>
                  <Text style={styles.noDataText}>No data for today yet</Text>
                  <Text style={styles.noDataSubtext}>Log your first cigarette to see the chart</Text>
                </View>
              )}
            </View>

            <QuickSmokeWidget floating={true} />
          </>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    padding: 20,
  },
  buttonContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  smokeButton: {
    backgroundColor: '#ff6b6b',
    paddingHorizontal: 50,
    paddingVertical: 25,
    borderRadius: 60,
    marginBottom: 25,
    elevation: 8,
    shadowColor: '#ff6b6b',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    transform: [{ scale: 1 }],
  },
  smokeButtonText: {
    color: 'white',
    fontSize: 28,
    fontWeight: 'bold' as const,
    letterSpacing: 1,
  },
  countText: {
    fontSize: 20,
    color: '#333',
    textAlign: 'center' as const,
    fontWeight: '600' as const,
    marginTop: 5,
  },
  chartContainer: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 24,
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
  noDataContainer: {
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    paddingVertical: 40,
  },
  noDataText: {
    fontSize: 16,
    color: '#666',
    fontWeight: '600' as const,
    marginBottom: 8,
  },
  noDataSubtext: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center' as const,
  },
});
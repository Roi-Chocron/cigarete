import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Svg, { Rect, Polyline, Circle, Line, Text as SvgText } from 'react-native-svg';

interface ChartData {
  label: string;
  value: number;
}

type ChartType = 'bar' | 'line';

interface ChartProps {
  data: ChartData[];
  height: number;
  maxValue: number;
  type?: ChartType;
  onTypeChange?: (type: ChartType) => void;
  color?: string;
  showValues?: boolean;
}

export const Chart: React.FC<ChartProps> = ({ 
  data, 
  height, 
  maxValue, 
  type = 'bar',
  onTypeChange,
  color = '#2f95dc',
  showValues = true
}) => {
  const chartHeight = height - 80;
  const chartWidth = 340;
  const padding = 40;
  const actualChartHeight = chartHeight - padding * 2;
  const actualChartWidth = chartWidth - padding * 2;
  
  const barWidth = data.length > 0 ? actualChartWidth / data.length : actualChartWidth;
  const minBarWidth = 8;
  const maxBarWidth = 40;
  const finalBarWidth = Math.max(minBarWidth, Math.min(maxBarWidth, barWidth));
  
  const renderBarChart = () => {
    return data.map((item, index) => {
      const barHeight = maxValue > 0 ? (item.value / maxValue) * actualChartHeight : 0;
      const x = padding + index * finalBarWidth + finalBarWidth * 0.1;
      const y = padding + actualChartHeight - barHeight;
      
      return (
        <React.Fragment key={`bar-${index}`}>
          <Rect
            x={x}
            y={y}
            width={finalBarWidth * 0.8}
            height={barHeight}
            fill={color}
            rx={3}
          />
          {showValues && item.value > 0 && (
            <SvgText
              x={x + (finalBarWidth * 0.8) / 2}
              y={y - 5}
              fontSize="10"
              fill="#666"
              textAnchor="middle"
            >
              {item.value}
            </SvgText>
          )}
        </React.Fragment>
      );
    });
  };
  
  const renderLineChart = () => {
    if (data.length === 0) return null;
    
    const points = data.map((item, index) => {
      const x = padding + index * finalBarWidth + finalBarWidth * 0.5;
      const y = maxValue > 0 
        ? padding + actualChartHeight - (item.value / maxValue) * actualChartHeight
        : padding + actualChartHeight;
      return `${x},${y}`;
    }).join(' ');
    
    return (
      <React.Fragment>
        <Polyline
          points={points}
          fill="none"
          stroke={color}
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {data.map((item, index) => {
          const x = padding + index * finalBarWidth + finalBarWidth * 0.5;
          const y = maxValue > 0 
            ? padding + actualChartHeight - (item.value / maxValue) * actualChartHeight
            : padding + actualChartHeight;
          
          return (
            <React.Fragment key={`point-${index}`}>
              <Circle
                cx={x}
                cy={y}
                r="4"
                fill={color}
                stroke="white"
                strokeWidth="2"
              />
              {showValues && item.value > 0 && (
                <SvgText
                  x={x}
                  y={y - 10}
                  fontSize="10"
                  fill="#666"
                  textAnchor="middle"
                >
                  {item.value}
                </SvgText>
              )}
            </React.Fragment>
          );
        })}
      </React.Fragment>
    );
  };
  
  const renderGridLines = () => {
    const gridLines = [];
    const steps = 5;
    
    for (let i = 0; i <= steps; i++) {
      const y = padding + (actualChartHeight / steps) * i;
      const value = Math.round(maxValue * (1 - i / steps));
      
      gridLines.push(
        <React.Fragment key={`grid-${i}`}>
          <Line
            x1={padding}
            y1={y}
            x2={padding + actualChartWidth}
            y2={y}
            stroke="#f0f0f0"
            strokeWidth="1"
          />
          <SvgText
            x={padding - 5}
            y={y + 3}
            fontSize="10"
            fill="#999"
            textAnchor="end"
          >
            {value.toString()}
          </SvgText>
        </React.Fragment>
      );
    }
    
    return gridLines;
  };

  return (
    <View style={styles.container}>
      {onTypeChange && (
        <View style={styles.typeSelector}>
          <TouchableOpacity
            style={[styles.typeButton, type === 'bar' && styles.typeButtonActive]}
            onPress={() => onTypeChange('bar')}
          >
            <Text style={[styles.typeButtonText, type === 'bar' && styles.typeButtonTextActive]}>
              📊 Columns
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.typeButton, type === 'line' && styles.typeButtonActive]}
            onPress={() => onTypeChange('line')}
          >
            <Text style={[styles.typeButtonText, type === 'line' && styles.typeButtonTextActive]}>
              📈 Line
            </Text>
          </TouchableOpacity>
        </View>
      )}
      
      <View style={styles.chartContainer}>
        <Svg width={chartWidth} height={chartHeight} viewBox={`0 0 ${chartWidth} ${chartHeight}`} style={styles.svgChart}>
          {renderGridLines()}
          {type === 'bar' ? renderBarChart() : renderLineChart()}
        </Svg>
      </View>
      
      <View style={styles.labelsContainer}>
        {data.map((item, index) => (
          <View key={`label-${index}`} style={[styles.labelContainer, { width: `${100 / Math.max(data.length, 1)}%` }]}>
            <Text style={styles.labelText} numberOfLines={1}>
              {item.label}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
};

// Keep the old BarChart component for backward compatibility
export const BarChart: React.FC<ChartProps> = (props) => {
  return <Chart {...props} type="bar" />;
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center' as const,
  },
  typeSelector: {
    flexDirection: 'row' as const,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 2,
    marginBottom: 15,
  },
  typeButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
    marginHorizontal: 2,
  },
  typeButtonActive: {
    backgroundColor: 'white',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  typeButtonText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500' as const,
  },
  typeButtonTextActive: {
    color: '#333',
    fontWeight: '600' as const,
  },
  chartContainer: {
    width: '100%',
    alignItems: 'center' as const,
    overflow: 'hidden',
    backgroundColor: 'transparent',
  },
  svgChart: {
    backgroundColor: 'transparent',
  },
  labelsContainer: {
    flexDirection: 'row' as const,
    width: '100%',
    marginTop: 15,
    paddingHorizontal: 30,
    justifyContent: 'space-between' as const,
  },
  labelContainer: {
    alignItems: 'center' as const,
  },
  labelText: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center' as const,
    fontWeight: '500' as const,
  },
});
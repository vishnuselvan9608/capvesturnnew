// src/components/CandlestickChart.tsx
import React, { useEffect, useRef, useState } from 'react';
import { createChart, IChartApi, ISeriesApi, CandlestickData, UTCTimestamp } from 'lightweight-charts';
import { useQuery } from 'react-query';
import { getIntradayData } from '../services/marketData';

interface CandlestickChartProps {
  symbol: string;
  livePrice?: number;
  entryPrice?: number;
}

interface Candle {
  time: UTCTimestamp; // seconds timestamp
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

const CandlestickChart: React.FC<CandlestickChartProps> = ({ symbol, livePrice, entryPrice }) => {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const candleSeriesRef = useRef<ISeriesApi<'Candlestick'> | null>(null);
  const entryLineRef = useRef<ISeriesApi<'Line'> | null>(null);
  const [chartData, setChartData] = useState<Candle[]>([]);

  const { data: candleData, isLoading, error } = useQuery(
    ['candleData', symbol],
    () => getIntradayData(symbol),
    { refetchInterval: 5000, retry: 2 }
  );

  // Initialize chart and series
  useEffect(() => {
    if (!chartContainerRef.current || !candleData) return;

    const formattedData: Candle[] = candleData
      .map((d: any) => ({
        open: d.open,
        high: d.high,
        low: d.low,
        close: d.close,
        volume: d.volume,
        time: Math.floor(d.time / 1000) as UTCTimestamp,
      }))
      .sort((a, b) => a.time - b.time)
      .filter((candle, idx, arr) => idx === 0 || candle.time > arr[idx - 1].time);

    setChartData(formattedData);

    if (chartRef.current) {
      chartRef.current.remove();
      chartRef.current = null;
      candleSeriesRef.current = null;
      entryLineRef.current = null;
    }

    const chart = createChart(chartContainerRef.current, {
      width: chartContainerRef.current.clientWidth,
      height: 400,
      layout: { background: { color: '#ffffff' }, textColor: '#333' },
      grid: { vertLines: { color: '#f0f3fa' }, horzLines: { color: '#f0f3fa' } },
      timeScale: { timeVisible: true, secondsVisible: false },
    });

    const candlestickSeries = chart.addCandlestickSeries({
      upColor: '#26a69a',
      downColor: '#ef5350',
      borderVisible: false,
      wickUpColor: '#26a69a',
      wickDownColor: '#ef5350',
    });

    candlestickSeries.setData(formattedData as CandlestickData<UTCTimestamp>[]);

    const volumeSeries = chart.addHistogramSeries({
      color: '#26a69a',
      priceFormat: { type: 'volume' },
      priceScaleId: '',
    });

    const volumeData = formattedData.map(d => ({
      time: d.time,
      value: d.volume,
      color: d.open <= d.close ? '#26a69a' : '#ef5350',
    }));
    volumeSeries.setData(volumeData);

    chartRef.current = chart;
    candleSeriesRef.current = candlestickSeries;

    const handleResize = () => {
      if (chartContainerRef.current && chartRef.current) {
        chartRef.current.applyOptions({ width: chartContainerRef.current.clientWidth });
      }
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (chartRef.current) {
        chartRef.current.remove();
        chartRef.current = null;
        candleSeriesRef.current = null;
        entryLineRef.current = null;
      }
    };
  }, [symbol, candleData]);

  // Update live price and entry price line
  useEffect(() => {
    if (!candleSeriesRef.current || chartData.length === 0) return;

    if (livePrice) {
      const lastCandle = chartData[chartData.length - 1];
      candleSeriesRef.current.update({
        ...lastCandle,
        close: livePrice,
        high: Math.max(lastCandle.high, livePrice),
        low: Math.min(lastCandle.low, livePrice),
        time: lastCandle.time,
      } as CandlestickData<UTCTimestamp>);
    }

    if (entryPrice && chartRef.current) {
      if (!entryLineRef.current) {
        entryLineRef.current = chartRef.current.addLineSeries();
        entryLineRef.current.createPriceLine({
          price: entryPrice,
          color: '#FFA500',
          lineWidth: 1,
          lineStyle: 2,
          axisLabelVisible: true,
          title: 'Entry Price',
        });
      }
    }
  }, [livePrice, entryPrice, chartData]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[400px] bg-white">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-[400px] bg-white text-red-600">
        Failed to load chart data.
      </div>
    );
  }

  return <div ref={chartContainerRef} className="w-full h-[400px]" />;
};

export default CandlestickChart;

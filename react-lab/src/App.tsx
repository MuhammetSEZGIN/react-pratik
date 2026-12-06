import { useEffect, useRef, useState } from "react";
import * as echarts from "echarts";
import type { ExchangeRate } from "./Dtos/ExchangeRate";

import "./App.css";
import { fetchRates } from "./services/RateService";

function App() {
  const chartRef = useRef<HTMLDivElement>(null);
  const chartInstance = useRef<echarts.ECharts | null>(null);
  const [rates, setRates] = useState<ExchangeRate[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetchRates(controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return;
        setRates(data);
        setError(null);
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;

        console.error("Kurlar alınamadı", error);

        setError("Döviz kuru verileri alınamadı.");
      })
      .finally(()=>{
        if(!controller.signal.aborted)
          setLoading(false);
      })
    return () => controller.abort();
  }, []);



  useEffect(() => {
    if (!chartRef.current) return;
    const chart = echarts.init(chartRef.current);
    chartInstance.current = chart;

    return () => {
      chart.dispose();
      chartInstance.current = null;
    };
  });

  useEffect(() => {
    if (!chartInstance.current) return;

    const dates = rates.map((item) => item.date);
    const values = rates.map((item) => item.rate);

    const option: echarts.EChartsOption = {
      title: {
        text: "EUR/TRY Kur Değişimi",
      },
      tooltip: {
        trigger: "axis",
      },
      xAxis: {
        type: "category",
        data: dates,
      },
      yAxis: {
        type: "value",
        scale: true,
      },
      series: [
        {
          name: "EUR/TRY",
          type: "line",
          data: values,
        },
      ],
    };

    chartInstance.current.setOption(option);
  }, [rates]);

useEffect(() => {
  if (!chartInstance.current) return;

  if (loading) {
    chartInstance.current.showLoading();
  } else {
    chartInstance.current.hideLoading();
  }
}, [loading]);

  return (
    <>
      {error && <p role="alert">{error}</p>}
      <div ref={chartRef} style={{ width: "800px", height: "400px" }}></div>
    </>
  );
}

export default App;

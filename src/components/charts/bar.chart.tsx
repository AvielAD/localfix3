import React from "react";
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ChartOptions,
} from "chart.js";

// Registrar los módulos necesarios
ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const VerticalBarChart = (params:{title: string, labels: Array<string>, data: Array<number>}) => {
  const data = {
    labels: params.labels,
    datasets: [
      {
        label: params.title,
        data: params.data,
        backgroundColor: "rgba(59, 130, 246, 0.7)",
        borderColor: "rgba(59, 130, 246, 1)",
        borderWidth: 1,
        borderRadius: 6,
        maxBarThickness: 48,
      },
    ],
  };

  const options: ChartOptions<"bar"> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      title: {
        display: false,
      },
    },
    scales: {
      y: {
        ticks: {
          precision: 0,
          maxTicksLimit: 5,
        },
        beginAtZero: true,
      },
      x: {
        grid: { display: false },
        ticks: { maxRotation: 0, autoSkip: true },
      },
    },
  };

  return <Bar data={data} options={options} role="img" aria-label={`${params.title} por servicio`} />;
};

export default VerticalBarChart;
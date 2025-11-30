import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Chart } from 'react-chartjs-2';
import './WeeklyCashFlowChart.css';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend
);

/**
 * WeeklyCashFlowChart
 * Accepts `data` array where each item has a date string and income/sales & expense/expenses fields.
 * The component is defensive about field names:
 *  - sales = d.sales || d.income || d.income_amount || 0
 *  - expenses = d.expenses || d.expense || d.outflow || 0
 *  - profit = sales - expenses (if profit not provided)
 */
export const WeeklyCashFlowChart = ({ data = [] }) => {
  // normalize items
  const normalized = data.map((d) => {
    const sales = Number(d.sales ?? d.income ?? d.income_amount ?? 0) || 0;
    const expenses = Number(d.expenses ?? d.expense ?? d.outflow ?? 0) || 0;
    const profit = Number(d.profit ?? (sales - expenses) ?? 0) || (sales - expenses);
    // format label (short date)
    const label = typeof d.date === 'string' ? d.date : (d.date?.toString() ?? '');
    return { label, sales, expenses, profit };
  });

  const chartData = {
    labels: normalized.map((d) => d.label),
    datasets: [
      {
        type: 'bar',
        label: 'Sales',
        data: normalized.map((d) => d.sales),
        backgroundColor: 'rgba(34, 197, 94, 0.8)',
        borderColor: 'rgb(34, 197, 94)',
        borderWidth: 1,
      },
      {
        type: 'bar',
        label: 'Expenses',
        data: normalized.map((d) => d.expenses),
        backgroundColor: 'rgba(239, 68, 68, 0.8)',
        borderColor: 'rgb(239, 68, 68)',
        borderWidth: 1,
      },
      {
        type: 'line',
        label: 'Profit',
        data: normalized.map((d) => d.profit),
        borderColor: 'rgb(37, 99, 235)',
        backgroundColor: 'rgba(37, 99, 235, 0.1)',
        fill: false,
        tension: 0.4,
        pointBackgroundColor: 'rgb(37, 99, 235)',
        pointBorderColor: 'white',
        pointBorderWidth: 2,
        pointRadius: 4,
        yAxisID: 'y',
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'top' },
      title: { display: false },
      tooltip: {
        mode: 'index',
        intersect: false,
        callbacks: {
          label: (context) => {
            const value = context.parsed.y ?? context.parsed;
            const formatted = new Intl.NumberFormat('en-IN', {
              style: 'currency',
              currency: 'INR',
              minimumFractionDigits: 0,
            }).format(value);
            return `${context.dataset.label}: ${formatted}`;
          },
        },
      },
    },
    scales: {
      x: { grid: { display: false } },
      y: {
        beginAtZero: true,
        ticks: {
          callback: (value) => new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            minimumFractionDigits: 0,
            notation: 'compact',
          }).format(value),
        },
      },
    },
    interaction: { mode: 'index', intersect: false },
  };

  return (
    <div className="chart-container" style={{ height: 320 }}>
      <Chart type="bar" data={chartData} options={options} />
    </div>
  );
};

export default WeeklyCashFlowChart;

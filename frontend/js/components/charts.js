// Chart utility helpers
// Charts are rendered directly in page scripts using Chart.js
// This file provides shared chart configuration defaults

const chartDefaults = {
  responsive: true,
  maintainAspectRatio: true,
  plugins: {
    legend: {
      position: 'bottom',
      labels: {
        padding: 12,
        usePointStyle: true,
        font: { size: 12 }
      }
    }
  }
};

const riskColors = {
  1: '#4caf50',
  2: '#8bc34a',
  3: '#ffc107',
  4: '#ff9800',
  5: '#f44336'
};

const maturityColors = {
  'Research': '#9c27b0',
  'Prototype': '#2196f3',
  'Early Adoption': '#ff9800',
  'Mainstream': '#4caf50',
  'Declining': '#9e9e9e'
};

const domainColors = [
  '#1a1a2e', '#16213e', '#0f3460', '#533483', '#e94560',
  '#4fc3f7', '#4caf50', '#ff9800', '#9c27b0', '#00bcd4'
];

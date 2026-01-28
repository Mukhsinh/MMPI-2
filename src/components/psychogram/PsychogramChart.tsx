import { Line } from 'react-chartjs-2';
import { CLINICAL_SCALES, VALIDITY_SCALES } from '../../services/scoring.service';
import './ChartWrapper';

export interface PsychogramData {
  testSessionId: string;
  testDate?: string;
  label?: string;
  tScores: {
    clinical: Record<string, number>;
    validity: Record<string, number>;
  };
}

interface PsychogramChartProps {
  data: PsychogramData | PsychogramData[];
  showValidityScales?: boolean;
  showClinicalScales?: boolean;
  highlightElevated?: boolean;
  height?: number;
}

const ELEVATED_THRESHOLD = 65;
const CLINICAL_THRESHOLD = 70; // Threshold untuk signifikansi klinis tinggi

export function PsychogramChart({
  data,
  showValidityScales = true,
  showClinicalScales = true,
  highlightElevated = true,
  height = 400
}: PsychogramChartProps) {
  // Normalize data to array
  const datasets = Array.isArray(data) ? data : [data];

  // Define colors for multiple sessions
  const colors = [
    'rgb(59, 130, 246)', // blue
    'rgb(239, 68, 68)',  // red
    'rgb(34, 197, 94)',  // green
    'rgb(168, 85, 247)', // purple
    'rgb(251, 146, 60)', // orange
  ];

  // Prepare chart data for validity scales
  const validityChartData = {
    labels: [...VALIDITY_SCALES],
    datasets: datasets.map((session, index) => ({
      label: session.label || `Sesi ${index + 1}${session.testDate ? ` (${new Date(session.testDate).toLocaleDateString('id-ID')})` : ''}`,
      data: VALIDITY_SCALES.map(scale => session.tScores.validity[scale] || 0),
      borderColor: colors[index % colors.length],
      backgroundColor: colors[index % colors.length].replace('rgb', 'rgba').replace(')', ', 0.1)'),
      tension: 0.1,
      pointRadius: 6,
      pointHoverRadius: 8,
      pointBackgroundColor: VALIDITY_SCALES.map(scale => {
        const score = session.tScores.validity[scale] || 0;
        return highlightElevated && score >= ELEVATED_THRESHOLD
          ? 'rgb(239, 68, 68)' // red for elevated
          : colors[index % colors.length];
      }),
      pointBorderColor: VALIDITY_SCALES.map(scale => {
        const score = session.tScores.validity[scale] || 0;
        return highlightElevated && score >= ELEVATED_THRESHOLD
          ? 'rgb(220, 38, 38)' // darker red for elevated
          : colors[index % colors.length];
      }),
      pointBorderWidth: 2,
    }))
  };

  // Prepare chart data for clinical scales
  const clinicalChartData = {
    labels: [...CLINICAL_SCALES],
    datasets: datasets.map((session, index) => ({
      label: session.label || `Sesi ${index + 1}${session.testDate ? ` (${new Date(session.testDate).toLocaleDateString('id-ID')})` : ''}`,
      data: CLINICAL_SCALES.map(scale => session.tScores.clinical[scale] || 0),
      borderColor: colors[index % colors.length],
      backgroundColor: colors[index % colors.length].replace('rgb', 'rgba').replace(')', ', 0.1)'),
      tension: 0.1,
      pointRadius: 6,
      pointHoverRadius: 8,
      pointBackgroundColor: CLINICAL_SCALES.map(scale => {
        const score = session.tScores.clinical[scale] || 0;
        return highlightElevated && score >= ELEVATED_THRESHOLD
          ? 'rgb(239, 68, 68)' // red for elevated
          : colors[index % colors.length];
      }),
      pointBorderColor: CLINICAL_SCALES.map(scale => {
        const score = session.tScores.clinical[scale] || 0;
        return highlightElevated && score >= ELEVATED_THRESHOLD
          ? 'rgb(220, 38, 38)' // darker red for elevated
          : colors[index % colors.length];
      }),
      pointBorderWidth: 2,
    }))
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
          font: {
            size: 12
          }
        }
      },
      tooltip: {
        callbacks: {
          label: function(context: any) {
            const label = context.dataset.label || '';
            const value = context.parsed.y;
            const scale = context.label;
            const status = value >= ELEVATED_THRESHOLD ? ' (Elevated)' : '';
            return `${label} - ${scale}: T = ${value}${status}`;
          }
        }
      }
    },
    scales: {
      y: {
        min: 0,
        max: 120,
        ticks: {
          stepSize: 10
        },
        title: {
          display: true,
          text: 'T-Score'
        },
        grid: {
          color: (context: any) => {
            // Highlight the elevated threshold line
            if (context.tick.value === ELEVATED_THRESHOLD) {
              return 'rgba(239, 68, 68, 0.3)';
            }
            return 'rgba(0, 0, 0, 0.1)';
          },
          lineWidth: (context: any) => {
            if (context.tick.value === ELEVATED_THRESHOLD) {
              return 2;
            }
            return 1;
          }
        }
      },
      x: {
        title: {
          display: true,
          text: 'Skala'
        }
      }
    }
  };

  return (
    <div className="space-y-8">
      {showValidityScales && (
        <div>
          <h3 className="text-lg font-semibold mb-4">Skala Validitas</h3>
          <div style={{ height: `${height}px` }}>
            <Line data={validityChartData} options={chartOptions} />
          </div>
          {highlightElevated && (
            <p className="text-sm text-gray-600 mt-2">
              * Titik merah menunjukkan skala dengan T-score ≥ 65 (elevated)
            </p>
          )}
        </div>
      )}

      {showClinicalScales && (
        <div>
          <h3 className="text-lg font-semibold mb-4">Skala Klinis</h3>
          <div style={{ height: `${height}px` }}>
            <Line data={clinicalChartData} options={chartOptions} />
          </div>
          {highlightElevated && (
            <p className="text-sm text-gray-600 mt-2">
              * Titik merah menunjukkan skala dengan T-score ≥ 65 (elevated)
            </p>
          )}
        </div>
      )}

      {/* Legend for scale names */}
      <div className="grid grid-cols-2 gap-4 text-sm">
        {showValidityScales && (
          <div>
            <h4 className="font-semibold mb-2">Skala Validitas:</h4>
            <ul className="space-y-1 text-gray-700">
              <li><strong>VRIN:</strong> Variable Response Inconsistency</li>
              <li><strong>TRIN:</strong> True Response Inconsistency</li>
              <li><strong>F:</strong> Infrequency</li>
              <li><strong>Fb:</strong> Back F</li>
              <li><strong>Fp:</strong> Infrequency Psychopathology</li>
              <li><strong>L:</strong> Lie</li>
              <li><strong>K:</strong> Correction</li>
              <li><strong>S:</strong> Superlative Self-Presentation</li>
            </ul>
          </div>
        )}
        {showClinicalScales && (
          <div>
            <h4 className="font-semibold mb-2">Skala Klinis:</h4>
            <ul className="space-y-1 text-gray-700">
              <li><strong>Hs:</strong> Hypochondriasis</li>
              <li><strong>D:</strong> Depression</li>
              <li><strong>Hy:</strong> Hysteria</li>
              <li><strong>Pd:</strong> Psychopathic Deviate</li>
              <li><strong>Mf:</strong> Masculinity-Femininity</li>
              <li><strong>Pa:</strong> Paranoia</li>
              <li><strong>Pt:</strong> Psychasthenia</li>
              <li><strong>Sc:</strong> Schizophrenia</li>
              <li><strong>Ma:</strong> Hypomania</li>
              <li><strong>Si:</strong> Social Introversion</li>
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

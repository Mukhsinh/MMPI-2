import { useRef } from 'react';
import html2canvas from 'html2canvas';
import { Download } from 'lucide-react';

interface PsychogramExportProps {
  chartRef: React.RefObject<HTMLDivElement>;
  fileName?: string;
  format?: 'png' | 'jpeg';
  quality?: number;
}

export function PsychogramExport({
  chartRef,
  fileName = 'psychogram',
  format = 'png',
  quality = 1.0
}: PsychogramExportProps) {
  const handleExport = async () => {
    if (!chartRef.current) {
      console.error('Chart reference not found');
      return;
    }

    try {
      // Capture the chart as canvas with high resolution
      const canvas = await html2canvas(chartRef.current, {
        scale: 3, // 3x resolution for high quality printing
        backgroundColor: '#ffffff',
        logging: false,
        useCORS: true
      });

      // Convert to blob
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            console.error('Failed to create blob');
            return;
          }

          // Create download link
          const url = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = `${fileName}.${format}`;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          URL.revokeObjectURL(url);
        },
        format === 'jpeg' ? 'image/jpeg' : 'image/png',
        quality
      );
    } catch (error) {
      console.error('Error exporting psychogram:', error);
    }
  };

  return (
    <button
      onClick={handleExport}
      className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
    >
      <Download size={20} />
      Export Psychogram
    </button>
  );
}

interface PsychogramWithExportProps {
  children: React.ReactNode;
  fileName?: string;
  format?: 'png' | 'jpeg';
  quality?: number;
}

export function PsychogramWithExport({
  children,
  fileName = 'psychogram',
  format = 'png',
  quality = 1.0
}: PsychogramWithExportProps) {
  const chartRef = useRef<HTMLDivElement>(null);

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <PsychogramExport
          chartRef={chartRef}
          fileName={fileName}
          format={format}
          quality={quality}
        />
      </div>
      <div ref={chartRef} className="bg-white p-6 rounded-lg">
        {children}
      </div>
    </div>
  );
}

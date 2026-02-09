import React, { useState, useEffect } from 'react';
import InvoiceForm from './components/InvoiceForm';
import InvoicePreview from './components/InvoicePreview';
import { INITIAL_INVOICE_DATA } from './constants';
import { InvoiceData } from './types';
import { generatePdf } from './services/pdfService';
import { FileText, Download, Printer, Command } from 'lucide-react';

const App: React.FC = () => {
  const [invoiceData, setInvoiceData] = useState<InvoiceData>(INITIAL_INVOICE_DATA);
  const [isGenerating, setIsGenerating] = useState(false);

  // useEffect to detect when preview is ready
  useEffect(() => {
    const checkPreviewReady = () => {
      const element = document.getElementById('invoice-preview-container');
      if (element && element.offsetHeight > 0) {
        return true;
      }
      return false;
    };

    // Check on mount and after any state change
    checkPreviewReady();

    // Also check after a short delay to account for async rendering
    const timeoutId = setTimeout(() => {
      checkPreviewReady();
    }, 100);
    return () => clearTimeout(timeoutId);
  }, [invoiceData]); // Re-check when invoice data changes

  const handleDownloadPdf = async () => {
    setIsGenerating(true);

    // Force re-check and wait for preview
    const maxRetries = 10;
    let retries = 0;

    const checkAndGenerate = async (): Promise<boolean> => {
      const element = document.getElementById('invoice-preview-container');
      if (!element) {
        console.error('Preview element not found');
        return false;
      }

      // Check if element has content (height > 0)
      if (element.offsetHeight === 0) {
        console.error('Preview element has no height');
        return false;
      }

      // Check if element is visible
      const rect = element.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) {
        console.error('Preview element is not visible');
        return false;
      }

      return true;
    };

    // Wait for preview to be ready with retry logic
    let isReady = await checkAndGenerate();
    while (!isReady && retries < maxRetries) {
      await new Promise(resolve => setTimeout(resolve, 50));
      isReady = await checkAndGenerate();
      retries++;
    }

    if (isReady) {
      await generatePdf('invoice-preview-container', `Invoice-${invoiceData.invoiceNumber}`);
    } else {
      alert('Failed to generate PDF: Preview not ready. Please try again.');
    }

    setIsGenerating(false);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800 font-sans">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center gap-2">
              <div className="bg-blue-600 p-2 rounded-lg text-white">
                <Command size={20} />
              </div>
              <div>
                <h1 className="text-lg font-bold text-gray-900 leading-tight">HK Invoice Generator</h1>
                <p className="text-xs text-gray-500">Cross-border Compliant</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button 
                onClick={handlePrint}
                className="hidden md:flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <Printer size={16} />
                Print
              </button>
              <button 
                onClick={handleDownloadPdf}
                disabled={isGenerating}
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors shadow-sm disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isGenerating ? (
                  <>Processing...</>
                ) : (
                  <>
                    <Download size={16} />
                    Download PDF
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-[1600px] mx-auto p-4 md:p-6 lg:p-8">
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
          
          {/* Left Column: Editor */}
          <div className="xl:col-span-4 space-y-6">
            <div className="bg-blue-50 border border-blue-100 p-4 rounded-xl flex items-start gap-3">
              <FileText className="text-blue-600 shrink-0 mt-1" size={20} />
              <div>
                <h3 className="font-semibold text-blue-900 text-sm">Editor</h3>
                <p className="text-xs text-blue-700 mt-1">
                  Edit the details below. The preview on the right updates automatically. 
                  Standard HK layout is used.
                </p>
              </div>
            </div>
            <InvoiceForm data={invoiceData} onChange={setInvoiceData} />
          </div>

          {/* Right Column: Preview */}
          <div className="xl:col-span-8">
            <div className="sticky top-24">
              <div className="flex justify-between items-center mb-4 px-2">
                 <h2 className="text-sm font-bold text-gray-500 uppercase tracking-wide">Live Preview (A4)</h2>
              </div>
              <div className="flex justify-center">
                 <InvoicePreview data={invoiceData} id="invoice-preview-container" />
              </div>
            </div>
          </div>

        </div>
      </main>
      
      {/* Print Styles */}
      <style>{`
        @media print {
          nav, .xl\\:col-span-4 {
            display: none !important;
          }
          .xl\\:col-span-8 {
            width: 100% !important;
            display: block !important;
          }
          body, main {
            background: white !important;
            padding: 0 !important;
            margin: 0 !important;
          }
          #invoice-preview-container {
            box-shadow: none !important;
            margin: 0 !important;
            width: 100% !important;
            page-break-after: always;
          }
        }
      `}</style>
    </div>
  );
};

export default App;
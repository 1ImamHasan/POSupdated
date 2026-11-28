import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Printer, ArrowLeft, FileText, Receipt } from 'lucide-react';
import PageHeader from '@/components/layout/PageHeader';
import ErrorAlert from '@/components/ui/ErrorAlert';
import Button from '@/components/ui/Button';
import InvoiceThermal from '@/features/invoice/components/InvoiceThermal';
import useInvoice from '@/features/invoice/hooks/useInvoice';

function CenterScreen({ children }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100 px-4">
      {children}
    </div>
  );
}

export default function InvoicePage() {
  const { id } = useParams();
  const invoiceData = useInvoice(id);
  // ISS-061: Support both thermal 80mm and standard A4 layouts with single rendering
  const [printFormat, setPrintFormat] = useState('thermal'); // 'thermal' | 'a4'

  if (invoiceData.loading) {
    return (
      <CenterScreen>
        <div className="rounded-2xl bg-white px-8 py-6 shadow-sm text-center">
          <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
          <p className="text-sm text-gray-500">Loading invoice...</p>
        </div>
      </CenterScreen>
    );
  }

  if (invoiceData.error || !invoiceData.sale) {
    return (
      <CenterScreen>
        <div className="w-full max-w-md space-y-4">
          <ErrorAlert
            message={invoiceData.error || 'Invoice not found.'}
            onRetry={invoiceData.fetchSale}
          />
          <div className="text-center">
            <Link to="/sales-history">
              <Button variant="secondary">
                <ArrowLeft size={15} />
                Back to Sales History
              </Button>
            </Link>
          </div>
        </div>
      </CenterScreen>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-4 sm:p-6 print:bg-white print:p-0">
      {/* Top bar */}
      <div className="no-print mx-auto max-w-md mb-4 space-y-3">
        <PageHeader
          title={`Invoice ${invoiceData.invoiceNumber}`}
          subtitle={invoiceData.formattedDate}
          rightNode={
            <div className="flex items-center gap-2">
              <Link to="/sales-history">
                <Button variant="secondary" size="sm">
                  <ArrowLeft size={14} />
                  Back
                </Button>
              </Link>
              <Button
                variant="primary"
                size="sm"
                onClick={invoiceData.handlePrint}
              >
                <Printer size={14} />
                Print
              </Button>
            </div>
          }
        />

        {/* Format toggle: Thermal vs A4 */}
        <div className="flex items-center justify-between rounded-xl bg-white border border-gray-200 p-2 text-xs">
          <span className="font-semibold text-gray-700">Print Format:</span>
          <div className="flex gap-1" role="group" aria-label="Invoice print format">
            <button
              type="button"
              onClick={() => setPrintFormat('thermal')}
              aria-pressed={printFormat === 'thermal'}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition cursor-pointer ${
                printFormat === 'thermal'
                  ? 'bg-blue-50 text-blue-700 border border-blue-200'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <Receipt size={14} aria-hidden="true" />
              Thermal (80mm)
            </button>
            <button
              type="button"
              onClick={() => setPrintFormat('a4')}
              aria-pressed={printFormat === 'a4'}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition cursor-pointer ${
                printFormat === 'a4'
                  ? 'bg-blue-50 text-blue-700 border border-blue-200'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <FileText size={14} aria-hidden="true" />
              Standard A4
            </button>
          </div>
        </div>
      </div>

      {/* Invoice rendering container (single DOM node with responsive/print layout) */}
      <div className="flex justify-center">
        <div
          className={`bg-white transition-all ${
            printFormat === 'thermal'
              ? 'invoice-receipt-print rounded border border-dashed border-gray-300 p-3 shadow-sm print:border-none print:shadow-none'
              : 'w-full max-w-2xl rounded-2xl border border-gray-200 p-8 shadow-sm print:max-w-none print:border-none print:p-0 print:shadow-none'
          }`}
        >
          <InvoiceThermal invoiceData={invoiceData} isA4={printFormat === 'a4'} />
        </div>
      </div>
    </div>
  );
}

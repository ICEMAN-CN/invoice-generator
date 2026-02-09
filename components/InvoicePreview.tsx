import React, { useEffect } from 'react';
import { InvoiceData } from '../types';

interface InvoicePreviewProps {
  data: InvoiceData;
  id: string;
}

const InvoicePreview: React.FC<InvoicePreviewProps> = ({ data, id }) => {
  useEffect(() => {
    console.log('InvoicePreview rendered with data length:', JSON.stringify(data).length);
  }, [data]);
  // Format currency helper
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'decimal',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  };

  const totalAmount = data.items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
  const formattedDate = new Date(data.invoiceDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

  return (
    <div className="w-full bg-gray-100 p-4 rounded-xl border border-gray-200" style={{ overflowX: 'hidden' }}>
      {/* A4 Container */}
      <div
        id={id}
        className="mx-auto bg-white shadow-lg relative text-black"
        style={{
          width: '210mm',
          height: '297mm',
          padding: '15mm 18mm',
          boxSizing: 'border-box',
          // Add these critical inline styles
          fontFamily: "'Inter', 'Noto Sans SC', sans-serif",
          fontSize: '14px',
          color: '#1e293b',
          backgroundColor: '#ffffff',
          position: 'relative',
          overflow: 'hidden'
        }}
      >
        {/* Header Section */}
        <div className="flex justify-between items-end mb-4">
          <div>
             <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 leading-none">INVOICE</h1>
          </div>
          <div className="text-right">
             <div className="text-xs font-semibold text-slate-400 tracking-wider">#{data.invoiceNumber}</div>
          </div>
        </div>

        {/* Elegant Divider */}
        <div className="w-full h-0.5 bg-slate-900 mb-5"></div>

        {/* Seller Info */}
        <div className="mb-6">
          <h2 className="text-lg font-bold text-slate-900 leading-tight">{data.sellerNameEn}</h2>
          <h2 className="text-base font-medium text-slate-700 mb-1">{data.sellerNameCn}</h2>
          <div className="flex flex-col gap-0.5 text-xs text-slate-500">
            <p>{data.sellerAddress}</p>
            <p className="flex gap-4">
              <span><span className="font-semibold text-slate-700">Email:</span> {data.sellerEmail}</span>
              <span><span className="font-semibold text-slate-700">Tel:</span> {data.sellerPhone}</span>
            </p>
          </div>
        </div>

        {/* Bill To & Invoice Details Grid */}
        <div className="flex justify-between gap-8 mb-6 items-start">
          {/* Left: Bill To */}
          <div className="flex-1">
            <h3 className="text-[10px] font-bold text-blue-700 uppercase tracking-widest mb-3 pb-1 border-b border-blue-200 block leading-tight">
              Bill To
            </h3>
            <div className="space-y-0.5">
              <p className="text-base font-bold text-slate-900 leading-tight">{data.buyerNameEn}</p>
              <p className="text-base font-medium text-slate-700 mb-1">{data.buyerNameCn}</p>
              <p className="text-xs text-slate-600 leading-relaxed max-w-sm">{data.buyerAddress}</p>
              <p className="text-xs text-slate-600 mt-1"><span className="font-semibold text-slate-800">Attn:</span> {data.buyerAttn}</p>
            </div>
          </div>

          {/* Right: Invoice Meta */}
          <div className="w-auto min-w-[180px]">
             <h3 className="text-[10px] font-bold text-blue-700 uppercase tracking-widest mb-3 pb-1 border-b border-blue-200 block leading-tight">
              Details
            </h3>
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between items-center">
                <span className="font-medium text-slate-500">Invoice No.</span>
                <span className="font-bold text-slate-900">{data.invoiceNumber}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="font-medium text-slate-500">Date</span>
                <span className="font-semibold text-slate-900">{formattedDate}</span>
              </div>
              <div className="flex justify-between items-start">
                <span className="font-medium text-slate-500 shrink-0 mr-2">Ref</span>
                <span className="font-semibold text-slate-900 text-right text-[10px] leading-tight">{data.contractRef}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="font-medium text-slate-500">Terms</span>
                <span className="font-semibold text-slate-900">{data.paymentTerms}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Professional Table */}
        <div className="mb-5">
          <table className="w-full mb-1.5 border-collapse">
            <thead>
              <tr>
                <th className="py-2 px-3 text-left text-[10px] font-bold uppercase tracking-wider rounded-l-md w-3/5" style={{ backgroundColor: '#1e293b', color: 'white' }}>Description</th>
                <th className="py-2 px-1.5 text-center text-[10px] font-bold uppercase tracking-wider w-16" style={{ backgroundColor: '#1e293b', color: 'white' }}>Qty</th>
                <th className="py-2 px-1.5 text-right text-[10px] font-bold uppercase tracking-wider" style={{ backgroundColor: '#1e293b', color: 'white' }}>Unit Price</th>
                <th className="py-2 px-3 text-right text-[10px] font-bold uppercase tracking-wider rounded-r-md" style={{ backgroundColor: '#1e293b', color: 'white' }}>Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {data.items.map((item) => (
                <tr key={item.id} className="align-top group">
                  <td className="py-2 px-3">
                    <div className="text-xs text-slate-800 whitespace-pre-wrap leading-relaxed font-medium">
                      {item.description}
                    </div>
                  </td>
                  <td className="py-2 px-1.5 text-center text-xs text-slate-600 align-middle">{item.quantity}</td>
                  <td className="py-2 px-1.5 text-right text-xs text-slate-600 font-mono align-middle">{formatCurrency(item.unitPrice)}</td>
                  <td className="py-2 px-3 text-right text-xs text-slate-900 font-bold font-mono align-middle group-hover:bg-gray-50 transition-colors">
                     {formatCurrency(item.quantity * item.unitPrice)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Totals Section */}
          <div className="flex justify-end mt-2 mb-3">
             <div className="w-1/2 py-3 px-4 rounded-md bg-slate-50 border border-slate-200 flex items-center justify-between">
                <span className="text-xs font-bold text-slate-600 uppercase">Total Amount ({data.currency})</span>
                <span className="text-xl font-bold text-slate-900 tracking-tight">{data.currency} {formatCurrency(totalAmount)}</span>
             </div>
          </div>

          <div className="py-3 px-4 rounded-md bg-white border border-slate-100 flex items-center">
             <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider shrink-0">Amount in Words</div>
             <div className="text-xs text-slate-700 italic font-medium">{data.amountInWords}</div>
          </div>
        </div>

        {/* Banking Info */}
        <div className="mb-5 mt-4">
          <h3 className="text-[10px] font-bold text-blue-700 uppercase tracking-widest mb-3 pb-1 border-b border-blue-200 block leading-tight">Payment Instructions</h3>
          <div className="bg-slate-50 p-3 rounded-md border border-slate-200">
            <p className="text-xs text-slate-600 mb-2">
              Please remit to the following <span className="font-bold text-slate-900">Cross-border {data.currency}</span> account:
            </p>
            <div className="grid grid-cols-2 gap-x-6 gap-y-1.5 text-xs">
              <div>
                 <span className="block text-[10px] text-slate-400 uppercase tracking-wider mb-0.5">Beneficiary Name</span>
                 <span className="font-bold text-slate-800">{data.bankBeneficiary}</span>
              </div>
              <div>
                 <span className="block text-[10px] text-slate-400 uppercase tracking-wider mb-0.5">Bank Name</span>
                 <span className="font-medium text-slate-800">{data.bankName}</span>
              </div>
              <div className="col-span-2">
                 <span className="block text-[10px] text-slate-400 uppercase tracking-wider mb-0.5">Bank Address</span>
                 <span className="text-slate-700">{data.bankAddress}</span>
              </div>
              <div>
                 <span className="block text-[10px] text-slate-400 uppercase tracking-wider mb-0.5">Account Number</span>
                 <span className="font-mono font-bold text-slate-900 text-sm tracking-wide">{data.bankAccountNo}</span>
              </div>
              <div>
                 <span className="block text-[10px] text-slate-400 uppercase tracking-wider mb-0.5">SWIFT Code</span>
                 <span className="font-mono font-medium text-slate-800">{data.swiftCode}</span>
              </div>
              {data.bankRemarks && (
                 <div className="col-span-2 mt-1 pt-1 border-t border-slate-200">
                   <span className="text-slate-500 mr-1.5">Remarks:</span>
                   <span className="text-slate-700 font-medium">{data.bankRemarks}</span>
                 </div>
              )}
            </div>

            {/* Disclaimer / Additional Payment Info */}
             <div className="mt-2 pt-2 border-t border-slate-200 text-xs">
                <p className="text-slate-700 mb-0.5 leading-relaxed">
                    Please quote Invoice No. <span className="font-bold text-slate-900">{data.invoiceNumber}</span> as the payment reference. All bank charges are to be borne by the payer.
                </p>
                <p className="text-slate-500 text-[10px] font-medium">
                    (请在付款备注中注明发票号。所有银行手续费由付款方承担。)
                </p>
            </div>
          </div>
        </div>

        {/* Footer / Signature */}
        <div className="flex justify-between items-end">
           <div className="w-1/2">
              <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-4 leading-tight">Authorized Signature</h3>
              <div className="border-b-2 border-slate-800 w-3/4 mb-1.5"></div>
              <p className="text-[10px] text-slate-500 italic mb-0.5">For and on behalf of</p>
              <p className="text-xs font-bold text-slate-900">{data.authorizedSignatoryName}</p>
           </div>
           <div className="text-right">
               {/* Optional Company Stamp Area */}
               {/* <div className="w-20 h-20 border-2 border-slate-200 rounded-full flex items-center justify-center text-slate-200 text-xs">Company Stamp</div> */}
           </div>
        </div>
      </div>
    </div>
  );
};

export default InvoicePreview;

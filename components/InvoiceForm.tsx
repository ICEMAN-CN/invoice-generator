import React from 'react';
import { InvoiceData, InvoiceItem } from '../types';
import { Plus, Trash2, ChevronDown, ChevronUp } from 'lucide-react';

interface InvoiceFormProps {
  data: InvoiceData;
  onChange: (data: InvoiceData) => void;
}

const InvoiceForm: React.FC<InvoiceFormProps> = ({ data, onChange }) => {
  const [openSection, setOpenSection] = React.useState<string | null>('general');

  const handleChange = (field: keyof InvoiceData, value: any) => {
    onChange({ ...data, [field]: value });
  };

  const handleItemChange = (id: string, field: keyof InvoiceItem, value: any) => {
    const newItems = data.items.map(item => 
      item.id === id ? { ...item, [field]: value } : item
    );
    onChange({ ...data, items: newItems });
  };

  const addItem = () => {
    const newItem: InvoiceItem = {
      id: Date.now().toString(),
      description: "New Service Item",
      quantity: 1,
      unitPrice: 0
    };
    onChange({ ...data, items: [...data.items, newItem] });
  };

  const removeItem = (id: string) => {
    onChange({ ...data, items: data.items.filter(i => i.id !== id) });
  };

  const SectionHeader = ({ title, id }: { title: string, id: string }) => (
    <button 
      onClick={() => setOpenSection(openSection === id ? null : id)}
      className="flex items-center justify-between w-full p-4 bg-white border-b border-gray-100 hover:bg-gray-50 transition-colors"
    >
      <span className="font-semibold text-gray-700">{title}</span>
      {openSection === id ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
    </button>
  );

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      {/* 1. General Invoice Info */}
      <SectionHeader title="Invoice Details" id="general" />
      {openSection === 'general' && (
        <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4 bg-gray-50/50">
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Invoice Number</label>
            <input 
              type="text" 
              value={data.invoiceNumber}
              onChange={(e) => handleChange('invoiceNumber', e.target.value)}
              className="w-full p-2 border rounded-md text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Date</label>
            <input 
              type="date" 
              value={data.invoiceDate}
              onChange={(e) => handleChange('invoiceDate', e.target.value)}
              className="w-full p-2 border rounded-md text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Contract Ref</label>
            <input 
              type="text" 
              value={data.contractRef}
              onChange={(e) => handleChange('contractRef', e.target.value)}
              className="w-full p-2 border rounded-md text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Payment Term</label>
            <input 
              type="text" 
              value={data.paymentTerms}
              onChange={(e) => handleChange('paymentTerms', e.target.value)}
              className="w-full p-2 border rounded-md text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Currency</label>
            <select 
              value={data.currency}
              onChange={(e) => handleChange('currency', e.target.value)}
              className="w-full p-2 border rounded-md text-sm"
            >
              <option value="RMB">RMB (CNY)</option>
              <option value="HKD">HKD</option>
              <option value="USD">USD</option>
            </select>
          </div>
        </div>
      )}

      {/* 2. Seller Info */}
      <SectionHeader title="Seller (HK Company)" id="seller" />
      {openSection === 'seller' && (
        <div className="p-4 grid grid-cols-1 gap-4 bg-gray-50/50">
          <div className="grid grid-cols-2 gap-4">
             <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Company Name (EN)</label>
                <input 
                  type="text" value={data.sellerNameEn}
                  onChange={(e) => handleChange('sellerNameEn', e.target.value)}
                  className="w-full p-2 border rounded-md text-sm"
                />
             </div>
             <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Company Name (CN)</label>
                <input 
                  type="text" value={data.sellerNameCn}
                  onChange={(e) => handleChange('sellerNameCn', e.target.value)}
                  className="w-full p-2 border rounded-md text-sm"
                />
             </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Address</label>
            <input 
              type="text" value={data.sellerAddress}
              onChange={(e) => handleChange('sellerAddress', e.target.value)}
              className="w-full p-2 border rounded-md text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Email</label>
              <input 
                type="text" value={data.sellerEmail}
                onChange={(e) => handleChange('sellerEmail', e.target.value)}
                className="w-full p-2 border rounded-md text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Phone</label>
              <input 
                type="text" value={data.sellerPhone}
                onChange={(e) => handleChange('sellerPhone', e.target.value)}
                className="w-full p-2 border rounded-md text-sm"
              />
            </div>
          </div>
        </div>
      )}

      {/* 3. Buyer Info */}
      <SectionHeader title="Bill To (Mainland Client)" id="buyer" />
      {openSection === 'buyer' && (
        <div className="p-4 grid grid-cols-1 gap-4 bg-gray-50/50">
           <div className="grid grid-cols-2 gap-4">
             <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Client Name (EN)</label>
                <input 
                  type="text" value={data.buyerNameEn}
                  onChange={(e) => handleChange('buyerNameEn', e.target.value)}
                  className="w-full p-2 border rounded-md text-sm"
                />
             </div>
             <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Client Name (CN)</label>
                <input 
                  type="text" value={data.buyerNameCn}
                  onChange={(e) => handleChange('buyerNameCn', e.target.value)}
                  className="w-full p-2 border rounded-md text-sm"
                />
             </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Address</label>
            <input 
              type="text" value={data.buyerAddress}
              onChange={(e) => handleChange('buyerAddress', e.target.value)}
              className="w-full p-2 border rounded-md text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Attn</label>
            <input 
              type="text" value={data.buyerAttn}
              onChange={(e) => handleChange('buyerAttn', e.target.value)}
              className="w-full p-2 border rounded-md text-sm"
            />
          </div>
        </div>
      )}

      {/* 4. Line Items */}
      <SectionHeader title="Line Items" id="items" />
      {openSection === 'items' && (
        <div className="p-4 bg-gray-50/50">
          <div className="space-y-4">
            {data.items.map((item, index) => (
              <div key={item.id} className="p-3 bg-white rounded border border-gray-200 shadow-sm">
                <div className="flex justify-between mb-2">
                  <span className="text-xs font-bold text-gray-400">Item {index + 1}</span>
                  <button onClick={() => removeItem(item.id)} className="text-red-500 hover:text-red-700">
                    <Trash2 size={16} />
                  </button>
                </div>
                <div className="space-y-2">
                  <textarea 
                    rows={3}
                    placeholder="Description (supports multiline)"
                    value={item.description}
                    onChange={(e) => handleItemChange(item.id, 'description', e.target.value)}
                    className="w-full p-2 border rounded-md text-sm font-mono"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                        <label className="block text-xs text-gray-400">Quantity</label>
                        <input 
                        type="number" 
                        min="0"
                        value={item.quantity}
                        onChange={(e) => handleItemChange(item.id, 'quantity', parseFloat(e.target.value))}
                        className="w-full p-2 border rounded-md text-sm"
                        />
                    </div>
                    <div>
                        <label className="block text-xs text-gray-400">Unit Price</label>
                        <input 
                        type="number" 
                        min="0"
                        value={item.unitPrice}
                        onChange={(e) => handleItemChange(item.id, 'unitPrice', parseFloat(e.target.value))}
                        className="w-full p-2 border rounded-md text-sm"
                        />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <button 
            onClick={addItem}
            className="mt-4 flex items-center justify-center w-full py-2 bg-blue-50 text-blue-600 rounded-md hover:bg-blue-100 transition-colors text-sm font-medium"
          >
            <Plus size={16} className="mr-2" /> Add Item
          </button>
          <div className="mt-4">
             <label className="block text-xs font-medium text-gray-500 mb-1">Total Amount In Words</label>
             <input 
                type="text" 
                value={data.amountInWords}
                onChange={(e) => handleChange('amountInWords', e.target.value)}
                className="w-full p-2 border rounded-md text-sm bg-yellow-50"
             />
          </div>
        </div>
      )}

      {/* 5. Banking */}
      <SectionHeader title="Payment Instructions" id="banking" />
      {openSection === 'banking' && (
        <div className="p-4 grid grid-cols-1 gap-4 bg-gray-50/50">
           <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Beneficiary Name</label>
            <input 
              type="text" value={data.bankBeneficiary}
              onChange={(e) => handleChange('bankBeneficiary', e.target.value)}
              className="w-full p-2 border rounded-md text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Bank Name</label>
            <input 
              type="text" value={data.bankName}
              onChange={(e) => handleChange('bankName', e.target.value)}
              className="w-full p-2 border rounded-md text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Bank Address</label>
            <input 
              type="text" value={data.bankAddress}
              onChange={(e) => handleChange('bankAddress', e.target.value)}
              className="w-full p-2 border rounded-md text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Account Number</label>
                <input 
                type="text" value={data.bankAccountNo}
                onChange={(e) => handleChange('bankAccountNo', e.target.value)}
                className="w-full p-2 border rounded-md text-sm"
                />
            </div>
            <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">SWIFT Code</label>
                <input 
                type="text" value={data.swiftCode}
                onChange={(e) => handleChange('swiftCode', e.target.value)}
                className="w-full p-2 border rounded-md text-sm"
                />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Payment Remarks</label>
            <input 
              type="text" value={data.bankRemarks}
              onChange={(e) => handleChange('bankRemarks', e.target.value)}
              className="w-full p-2 border rounded-md text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Authorized Signature Name</label>
            <input 
              type="text" value={data.authorizedSignatoryName}
              onChange={(e) => handleChange('authorizedSignatoryName', e.target.value)}
              className="w-full p-2 border rounded-md text-sm"
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default InvoiceForm;
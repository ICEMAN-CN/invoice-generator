export interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface InvoiceData {
  // Seller Info (HK Company)
  sellerNameEn: string;
  sellerNameCn: string;
  sellerAddress: string;
  sellerEmail: string;
  sellerPhone: string;
  
  // Buyer Info (Mainland Company)
  buyerNameEn: string;
  buyerNameCn: string;
  buyerAddress: string;
  buyerAttn: string;

  // Invoice Details
  invoiceNumber: string;
  invoiceDate: string;
  contractRef: string;
  paymentTerms: string;
  currency: 'RMB' | 'HKD' | 'USD';

  // Content
  items: InvoiceItem[];
  amountInWords: string;

  // Banking Info
  bankBeneficiary: string;
  bankName: string;
  bankAddress: string;
  bankAccountNo: string;
  swiftCode: string;
  bankRemarks: string;
  
  // Signature
  authorizedSignatoryName: string; // usually the company name repeated
}
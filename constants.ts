import { InvoiceData } from './types';

export const INITIAL_INVOICE_DATA: InvoiceData = {
  sellerNameEn: "FAITHRUIT INTERNATIONAL LIMITED",
  sellerNameCn: "德實國際有限公司",
  sellerAddress: "Flat/Rm A, 12/F, Flying Enterprise Centre, 123 Nathan Road, Kowloon, HK",
  sellerEmail: "accounts@faithruit.com",
  sellerPhone: "+852 2345 6789",

  buyerNameEn: "Beijing Pentakill Technology Co., Ltd.",
  buyerNameCn: "北京超神科技有限责任公司",
  buyerAddress: "No. 88, Tianshan Street, High-tech Zone, Shijiazhuang, Hebei, China",
  buyerAttn: "Accounts Payable Department",

  invoiceNumber: "INV-2026-001",
  invoiceDate: "2026-02-18",
  contractRef: "FR-2025-001 (Dated Dec 26, 2025)",
  paymentTerms: "15 Days from Receipt",
  currency: 'RMB',

  items: [
    {
      id: '1',
      description: "Project: Feeding Port Circular Image Recognition System\n- Core Algorithm Development (Image Recognition)\n- Hardware Integration & Edge Deployment\n- Technical Maintenance & 12-Month Support",
      quantity: 1,
      unitPrice: 88888,
    }
  ],
  amountInWords: "Say Fifty Thousand Renminbi Only",

  bankBeneficiary: "FAITHRUIT INTERNATIONAL LIMITED",
  bankName: "HANG SENG BANK LIMITED",
  bankAddress: "83 Des Voeux Road Central, Hong Kong",
  bankAccountNo: "123-456-789-888",
  swiftCode: "HASE HK HH",
  bankRemarks: "Payment for INV-2026-001",
  authorizedSignatoryName: "FAITHRUIT INTERNATIONAL LIMITED"
};
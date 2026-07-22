export interface Product {
  id: string;
  name: string;
  category: string;
  badge: string;
  shortDescription: string;
  fullDescription: string;
  originalPriceINR: number;
  salePriceINR: number;
  originalPriceUSD: number;
  salePriceUSD: number;
  discountPercentage: number;
  rating: number;
  businessCount: number;
  features: string[];
  problemsSolved: string[];
  benefits: string[];
  industries: string[];
  setupProcess: string[];
  faqs: { question: string; answer: string }[];
  testimonials: { name: string; role: string; company: string; content: string; rating: number }[];
  installationGuide: string;
  supportInfo: string;
  licenseInfo: string;
  whatsIncluded: string[];
  versionHistory: { version: string; date: string; changes: string[] }[];
  systemRequirements: string[];
  demoVideoUrl?: string;
  workflowSteps?: { title: string; desc: string }[];
  architectureNodes?: { label: string; type: string }[];
  fileUrl?: string;
  filename?: string;
  isEnabled: boolean;
}

export interface Coupon {
  code: string;
  discountPercent: number; // e.g. 10 for 10%
  isEnabled: boolean;
}

export interface Order {
  id: string;
  customerName: string;
  companyName: string;
  email: string;
  phone: string;
  country: string;
  currency: 'INR' | 'USD';
  items: {
    productId: string;
    productName: string;
    price: number;
  }[];
  couponApplied?: string;
  discountAmount: number;
  totalAmount: number;
  status: 'pending' | 'completed' | 'failed';
  paymentMethod: 'Razorpay' | 'Stripe';
  createdAt: string;
  downloadsCount: number;
}

export interface StoreConfig {
  bundleDiscounts: {
    choose2: number; // e.g. 10 for 10%
    choose3: number; // e.g. 15 for 15%
    choose5: number; // e.g. 20 for 20%
    all10INR: number; // Price for all 10
    all10USD: number; // Price for all 10
  };
}

export enum ExpenseType {
  FUEL = 'Fuel',
  EV_CHARGING = 'EV Charging',
  MAINTENANCE = 'Maintenance',
  INSURANCE = 'Insurance',
  TAX = 'Tax',
  OTHER = 'Other'
}

export interface Vehicle {
  id: string;
  name: string;
  make: string;
  model: string;
  year: number;
  type: 'ICE' | 'EV' | 'Hybrid';
  currentMileage: number;
  lastServiceDate?: string;
}

export interface Expense {
  id: string;
  vehicleId: string;
  type: ExpenseType;
  amount: number;
  date: string;
  vendor: string;
  description?: string;
  mileageAtTime?: number;
  receiptUrl?: string; // Data URL for local display
}

export interface ReceiptData {
  total: number;
  date: string;
  vendor: string;
  items: string[];
  type: ExpenseType;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

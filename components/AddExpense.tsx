import React, { useState, useRef } from 'react';
import { Camera, Upload, Loader2, Check, AlertCircle, X } from 'lucide-react';
import { ExpenseType, ReceiptData } from '../types';
import { analyzeReceipt, fileToGenerativePart } from '../services/geminiService';

interface AddExpenseProps {
  onAdd: (data: any) => void;
  onClose: () => void;
}

export const AddExpense: React.FC<AddExpenseProps> = ({ onAdd, onClose }) => {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [formData, setFormData] = useState({
    type: ExpenseType.FUEL,
    amount: '',
    date: new Date().toISOString().split('T')[0],
    vendor: '',
    description: '',
    currentMileage: ''
  });

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsAnalyzing(true);
    setError(null);

    try {
      const base64Data = await fileToGenerativePart(file);
      const data: ReceiptData = await analyzeReceipt(base64Data);
      
      setFormData(prev => ({
        ...prev,
        amount: data.total.toString(),
        date: data.date || prev.date,
        vendor: data.vendor,
        type: data.type || prev.type,
        description: data.items ? data.items.join(', ') : ''
      }));
    } catch (err) {
      setError("Failed to analyze receipt. Please enter details manually.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAdd({
      ...formData,
      amount: parseFloat(formData.amount),
      mileageAtTime: formData.currentMileage ? parseInt(formData.currentMileage) : undefined
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-100 flex justify-between items-center sticky top-0 bg-white z-10">
          <h2 className="text-xl font-bold text-gray-900">Add New Expense</h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full">
            <X size={20} className="text-gray-500" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* AI Scan Section */}
          <div className="bg-indigo-50 rounded-xl p-6 border border-indigo-100 text-center">
            <h3 className="text-sm font-semibold text-indigo-900 mb-2">Auto-Fill with AI</h3>
            <p className="text-xs text-indigo-600 mb-4">Upload a receipt image and let Gemini extract the details.</p>
            
            <div className="flex justify-center gap-3">
               <input 
                type="file" 
                ref={fileInputRef}
                className="hidden" 
                accept="image/*"
                capture="environment"
                onChange={handleFileChange}
              />
              <button 
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isAnalyzing}
                className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition disabled:opacity-50"
              >
                {isAnalyzing ? <Loader2 className="animate-spin" size={16} /> : <Camera size={16} />}
                Scan Receipt
              </button>
            </div>
            {error && (
              <div className="mt-3 flex items-center justify-center gap-2 text-xs text-red-600">
                <AlertCircle size={14} />
                <span>{error}</span>
              </div>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Expense Type</label>
                <select 
                  className="w-full rounded-lg border-gray-300 border p-2.5 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  value={formData.type}
                  onChange={(e) => setFormData({...formData, type: e.target.value as ExpenseType})}
                >
                  {Object.values(ExpenseType).map(t => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                <input 
                  type="date"
                  required
                  className="w-full rounded-lg border-gray-300 border p-2.5 text-sm focus:ring-2 focus:ring-indigo-500"
                  value={formData.date}
                  onChange={(e) => setFormData({...formData, date: e.target.value})}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Amount</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <span className="text-gray-500 sm:text-sm">$</span>
                  </div>
                  <input 
                    type="number"
                    step="0.01"
                    required
                    className="w-full pl-7 rounded-lg border-gray-300 border p-2.5 text-sm focus:ring-2 focus:ring-indigo-500"
                    value={formData.amount}
                    onChange={(e) => setFormData({...formData, amount: e.target.value})}
                  />
                </div>
              </div>
               <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Odometer (km)</label>
                <input 
                  type="number"
                  placeholder="Optional"
                  className="w-full rounded-lg border-gray-300 border p-2.5 text-sm focus:ring-2 focus:ring-indigo-500"
                  value={formData.currentMileage}
                  onChange={(e) => setFormData({...formData, currentMileage: e.target.value})}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Vendor / Place</label>
              <input 
                type="text"
                required
                placeholder="e.g., Shell Station, AutoFix Shop"
                className="w-full rounded-lg border-gray-300 border p-2.5 text-sm focus:ring-2 focus:ring-indigo-500"
                value={formData.vendor}
                onChange={(e) => setFormData({...formData, vendor: e.target.value})}
              />
            </div>

             <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description / Items</label>
              <textarea 
                rows={2}
                placeholder="e.g., Premium Gas, Oil Change 5W-30"
                className="w-full rounded-lg border-gray-300 border p-2.5 text-sm focus:ring-2 focus:ring-indigo-500"
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
              />
            </div>

            <div className="pt-4">
              <button 
                type="submit" 
                className="w-full bg-indigo-600 text-white font-semibold py-3 rounded-lg shadow-md hover:bg-indigo-700 transition flex justify-center items-center gap-2"
              >
                <Check size={18} />
                Save Record
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

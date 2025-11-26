import React, { useState, useEffect } from 'react';
import { LayoutDashboard, Car, MessageSquare, Plus, List, Settings } from 'lucide-react';
import { Dashboard } from './components/Dashboard';
import { AddExpense } from './components/AddExpense';
import { ChatAssistant } from './components/ChatAssistant';
import { Vehicle, Expense, ExpenseType } from './types';
import { v4 as uuidv4 } from 'uuid';

// Mock Initial Data
const INITIAL_VEHICLE: Vehicle = {
  id: 'v1',
  name: 'My Daily Driver',
  make: 'Toyota',
  model: 'Corolla Cross Hybrid',
  year: 2023,
  type: 'Hybrid',
  currentMileage: 15420,
};

const INITIAL_EXPENSES: Expense[] = [
  { id: '1', vehicleId: 'v1', type: ExpenseType.FUEL, amount: 45.50, date: '2023-10-01', vendor: 'Shell Station', description: 'Regular Gas' },
  { id: '2', vehicleId: 'v1', type: ExpenseType.MAINTENANCE, amount: 120.00, date: '2023-09-15', vendor: 'Toyota Service', description: 'Oil Change' },
  { id: '3', vehicleId: 'v1', type: ExpenseType.INSURANCE, amount: 850.00, date: '2023-01-10', vendor: 'AXA Insurance', description: 'Yearly Premium' },
  { id: '4', vehicleId: 'v1', type: ExpenseType.FUEL, amount: 42.10, date: '2023-10-15', vendor: 'PTT Station', description: 'Regular Gas' },
];

function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'history' | 'chat'>('dashboard');
  const [showAddModal, setShowAddModal] = useState(false);
  const [vehicle, setVehicle] = useState<Vehicle>(INITIAL_VEHICLE);
  const [expenses, setExpenses] = useState<Expense[]>(INITIAL_EXPENSES);

  const handleAddExpense = (data: any) => {
    const newExpense: Expense = {
      id: uuidv4(),
      vehicleId: vehicle.id,
      ...data
    };
    
    setExpenses(prev => [newExpense, ...prev]);
    
    // Update vehicle mileage if provided and higher than current
    if (data.mileageAtTime && data.mileageAtTime > vehicle.currentMileage) {
      setVehicle(prev => ({...prev, currentMileage: data.mileageAtTime}));
    }
    
    setShowAddModal(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row max-w-7xl mx-auto">
      
      {/* Sidebar Navigation (Desktop) / Bottom Bar (Mobile) */}
      <nav className="md:w-64 bg-white md:min-h-screen border-r border-gray-200 flex-shrink-0 fixed bottom-0 w-full md:static z-40 md:z-auto shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] md:shadow-none">
        <div className="hidden md:flex items-center gap-2 p-6 border-b border-gray-100">
          <div className="bg-indigo-600 p-2 rounded-lg">
            <Car className="text-white" size={24} />
          </div>
          <span className="text-xl font-bold text-gray-800">AutoMate</span>
        </div>

        <div className="flex md:flex-col justify-around md:justify-start md:p-4 gap-1 md:gap-2">
          <button 
            onClick={() => setActiveTab('dashboard')}
            className={`p-4 md:px-4 md:py-3 rounded-xl flex flex-col md:flex-row items-center gap-2 md:gap-3 transition-colors ${activeTab === 'dashboard' ? 'text-indigo-600 md:bg-indigo-50' : 'text-gray-500 hover:text-gray-800 hover:bg-gray-50'}`}
          >
            <LayoutDashboard size={20} />
            <span className="text-xs md:text-sm font-medium">Dashboard</span>
          </button>

          <button 
            onClick={() => setActiveTab('history')}
            className={`p-4 md:px-4 md:py-3 rounded-xl flex flex-col md:flex-row items-center gap-2 md:gap-3 transition-colors ${activeTab === 'history' ? 'text-indigo-600 md:bg-indigo-50' : 'text-gray-500 hover:text-gray-800 hover:bg-gray-50'}`}
          >
            <List size={20} />
            <span className="text-xs md:text-sm font-medium">History</span>
          </button>

          <button 
            onClick={() => setActiveTab('chat')}
            className={`p-4 md:px-4 md:py-3 rounded-xl flex flex-col md:flex-row items-center gap-2 md:gap-3 transition-colors ${activeTab === 'chat' ? 'text-indigo-600 md:bg-indigo-50' : 'text-gray-500 hover:text-gray-800 hover:bg-gray-50'}`}
          >
            <MessageSquare size={20} />
            <span className="text-xs md:text-sm font-medium">AI Assistant</span>
          </button>
        </div>

        {/* Floating Action Button for Mobile, Standard button for Desktop */}
        <div className="absolute md:static -top-6 left-1/2 transform -translate-x-1/2 md:translate-x-0 md:mt-auto md:p-4">
           <button 
            onClick={() => setShowAddModal(true)}
            className="bg-indigo-600 text-white rounded-full md:rounded-xl p-4 md:w-full md:py-3 shadow-lg shadow-indigo-200 hover:bg-indigo-700 hover:shadow-xl transition flex items-center justify-center gap-2"
          >
            <Plus size={24} />
            <span className="hidden md:inline font-semibold">Add Expense</span>
          </button>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="flex-1 p-4 md:p-8 pb-24 md:pb-8 overflow-x-hidden">
        
        {/* Header */}
        <header className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {activeTab === 'dashboard' && 'Dashboard'}
              {activeTab === 'history' && 'Expense History'}
              {activeTab === 'chat' && 'AI Mechanic'}
            </h1>
            <p className="text-sm text-gray-500 mt-1">{vehicle.name} • {vehicle.make} {vehicle.model}</p>
          </div>
          <div className="hidden md:block">
             <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition">
               <Settings size={20} />
             </button>
          </div>
        </header>

        {/* Views */}
        {activeTab === 'dashboard' && (
          <Dashboard expenses={expenses} vehicle={vehicle} />
        )}

        {activeTab === 'history' && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
             <table className="w-full text-left border-collapse">
               <thead className="bg-gray-50 text-gray-500 text-xs uppercase font-medium">
                 <tr>
                   <th className="p-4">Date</th>
                   <th className="p-4">Type</th>
                   <th className="p-4">Vendor</th>
                   <th className="p-4 text-right">Amount</th>
                 </tr>
               </thead>
               <tbody className="divide-y divide-gray-100 text-sm text-gray-700">
                 {expenses.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map(exp => (
                   <tr key={exp.id} className="hover:bg-gray-50">
                     <td className="p-4">{exp.date}</td>
                     <td className="p-4">
                       <span className={`px-2 py-1 rounded-full text-xs font-medium 
                         ${exp.type === ExpenseType.MAINTENANCE ? 'bg-orange-100 text-orange-700' : 
                           exp.type === ExpenseType.FUEL ? 'bg-blue-100 text-blue-700' :
                           'bg-gray-100 text-gray-700'}`}>
                         {exp.type}
                       </span>
                     </td>
                     <td className="p-4">{exp.vendor}</td>
                     <td className="p-4 text-right font-semibold">${exp.amount.toFixed(2)}</td>
                   </tr>
                 ))}
               </tbody>
             </table>
             {expenses.length === 0 && <div className="p-8 text-center text-gray-400">No expenses recorded yet.</div>}
          </div>
        )}

        {activeTab === 'chat' && (
          <ChatAssistant vehicle={vehicle} expenses={expenses} />
        )}

      </main>

      {/* Add Expense Modal */}
      {showAddModal && (
        <AddExpense onAdd={handleAddExpense} onClose={() => setShowAddModal(false)} />
      )}

    </div>
  );
}

export default App;

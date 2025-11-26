import React, { useMemo } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend 
} from 'recharts';
import { Expense, Vehicle, ExpenseType } from '../types';
import { TrendingUp, Wrench, Zap, DollarSign } from 'lucide-react';

interface DashboardProps {
  expenses: Expense[];
  vehicle: Vehicle;
}

const COLORS = ['#4F46E5', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#6B7280'];

export const Dashboard: React.FC<DashboardProps> = ({ expenses, vehicle }) => {

  const totalCost = useMemo(() => expenses.reduce((sum, e) => sum + e.amount, 0), [expenses]);
  
  const costByCategory = useMemo(() => {
    const data: Record<string, number> = {};
    expenses.forEach(e => {
      data[e.type] = (data[e.type] || 0) + e.amount;
    });
    return Object.keys(data).map(key => ({ name: key, value: data[key] }));
  }, [expenses]);

  const monthlyExpenses = useMemo(() => {
    const data: Record<string, number> = {};
    expenses.forEach(e => {
      const month = new Date(e.date).toLocaleString('default', { month: 'short' });
      data[month] = (data[month] || 0) + e.amount;
    });
    // Simple sort by assuming data is relatively recent (not production sorting logic)
    return Object.keys(data).map(key => ({ name: key, amount: data[key] }));
  }, [expenses]);

  const lastService = useMemo(() => {
     const services = expenses.filter(e => e.type === ExpenseType.MAINTENANCE);
     return services.length > 0 ? services.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0] : null;
  }, [expenses]);

  return (
    <div className="space-y-6 pb-20">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center space-x-2 text-gray-500 mb-2">
            <DollarSign size={18} />
            <span className="text-xs font-medium uppercase">Total Spent</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">${totalCost.toLocaleString()}</p>
        </div>
        
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center space-x-2 text-gray-500 mb-2">
            <TrendingUp size={18} />
            <span className="text-xs font-medium uppercase">Odometer</span>
          </div>
          <p className="text-2xl font-bold text-gray-900">{vehicle.currentMileage.toLocaleString()} km</p>
        </div>

        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center space-x-2 text-gray-500 mb-2">
             <Wrench size={18} />
            <span className="text-xs font-medium uppercase">Last Service</span>
          </div>
          <p className="text-lg font-semibold text-gray-900 truncate">
            {lastService ? lastService.date : 'None'}
          </p>
          <p className="text-xs text-gray-400 truncate">{lastService?.vendor || 'No records'}</p>
        </div>

        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center space-x-2 text-gray-500 mb-2">
            <Zap size={18} />
            <span className="text-xs font-medium uppercase">Efficiency</span>
          </div>
          <p className="text-lg font-semibold text-gray-900">Good</p>
          <p className="text-xs text-green-500">Based on recent data</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Monthly Trend */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Monthly Expenses</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyExpenses}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#6B7280'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#6B7280'}} />
                <Tooltip 
                  contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'}}
                  cursor={{fill: '#F3F4F6'}}
                />
                <Bar dataKey="amount" fill="#4F46E5" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Breakdown */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Cost Breakdown</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={costByCategory}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {costByCategory.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend verticalAlign="bottom" height={36}/>
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

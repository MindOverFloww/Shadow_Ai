
import React from 'react';
import { Metrics, ErrorType } from '../types';
import { ADAPTIVE_THRESHOLDS } from '../constants';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface MetricsDashboardProps {
  metrics: Metrics;
}

const MetricsDashboard: React.FC<MetricsDashboardProps> = ({ metrics }) => {
  const chartData = Object.entries(metrics.errors)
    .filter(([key]) => key !== ErrorType.NONE)
    .map(([key, value]) => ({
      name: key.replace('_', ' ').toUpperCase(),
      count: value,
      threshold: ADAPTIVE_THRESHOLDS[key.toUpperCase() as keyof typeof ADAPTIVE_THRESHOLDS]
    }));

  return (
    <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100 space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-800">Learning Dashboard</h2>
        <div className="flex space-x-2">
          <div className="px-3 py-1 bg-green-50 text-green-600 rounded-full text-[10px] font-bold uppercase">
            {metrics.positiveCount} Helpful
          </div>
          <div className="px-3 py-1 bg-red-50 text-red-600 rounded-full text-[10px] font-bold uppercase">
            {metrics.negativeCount} Issues
          </div>
        </div>
      </div>

      <p className="text-sm text-gray-500 leading-relaxed">
        The assistant improves its behavior by analyzing anonymous error patterns. No message content is ever stored.
        Once an error count hits the <span className="font-bold text-indigo-600">Threshold</span>, the AI logic automatically adjusts.
      </p>

      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="name" fontSize={10} axisLine={false} tickLine={false} />
            <YAxis fontSize={10} axisLine={false} tickLine={false} />
            <Tooltip 
              cursor={{ fill: '#f3f4f6' }}
              contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
            />
            <Bar dataKey="count" radius={[4, 4, 0, 0]}>
              {chartData.map((entry, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={entry.count >= entry.threshold ? '#4f46e5' : '#e5e7eb'} 
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {chartData.map((item) => (
          <div key={item.name} className="p-3 bg-gray-50 rounded-xl border border-gray-100">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[10px] font-bold text-gray-400 tracking-wider">{item.name}</span>
              <span className={`text-xs font-bold ${item.count >= item.threshold ? 'text-indigo-600' : 'text-gray-400'}`}>
                {item.count} / {item.threshold}
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-1.5">
              <div 
                className={`h-1.5 rounded-full transition-all duration-500 ${item.count >= item.threshold ? 'bg-indigo-600' : 'bg-gray-400'}`}
                style={{ width: `${Math.min((item.count / item.threshold) * 100, 100)}%` }}
              ></div>
            </div>
          </div>
        ))}
      </div>
      
      <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
         <span className="text-[10px] text-gray-400 uppercase font-bold tracking-widest">Total Anonymous Signal: {metrics.totalInteractions}</span>
         <button 
           onClick={() => {
             localStorage.removeItem('anonymous_metrics');
             window.location.reload();
           }}
           className="text-[10px] text-red-400 hover:text-red-600 font-bold uppercase underline underline-offset-4"
         >
           Reset All Weights
         </button>
      </div>
    </div>
  );
};

export default MetricsDashboard;

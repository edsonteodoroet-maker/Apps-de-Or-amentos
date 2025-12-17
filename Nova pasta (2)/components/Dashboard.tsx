import React, { useState, useEffect } from 'react';
import { Quote } from '../types';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
  LineChart, Line
} from 'recharts';
import { TrendingUp, Target, FileText, DollarSign, Calendar, ChevronRight } from 'lucide-react';

export const Dashboard: React.FC = () => {
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [monthlyGoal, setMonthlyGoal] = useState<number>(() => {
    return Number(localStorage.getItem('orca_facil_monthly_goal')) || 5000;
  });

  useEffect(() => {
    const saved = localStorage.getItem('orca_facil_saved_quotes');
    if (saved) {
      setQuotes(JSON.parse(saved));
    }
  }, []);

  const handleUpdateGoal = (val: string) => {
    const num = Number(val);
    setMonthlyGoal(num);
    localStorage.getItem('orca_facil_monthly_goal');
    localStorage.setItem('orca_facil_monthly_goal', num.toString());
  };

  // Filtrar orçamentos do mês atual
  const now = new Date();
  const currentMonthQuotes = quotes.filter(q => {
    const qDate = new Date(q.date);
    return qDate.getMonth() === now.getMonth() && qDate.getFullYear() === now.getFullYear();
  });

  const totalValue = currentMonthQuotes.reduce((acc, q) => {
    const subtotal = q.items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
    const tax = subtotal * (q.taxRate / 100);
    return acc + (subtotal + tax - q.discount);
  }, 0);

  const goalProgress = Math.min((totalValue / monthlyGoal) * 100, 100);

  // Dados para o gráfico por dia do mês
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const chartData = Array.from({ length: daysInMonth }, (_, i) => {
    const day = i + 1;
    const dayQuotes = currentMonthQuotes.filter(q => new Date(q.date).getDate() === day);
    const value = dayQuotes.reduce((acc, q) => {
      const subtotal = q.items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
      return acc + subtotal;
    }, 0);
    return { day, value, count: dayQuotes.length };
  });

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Seu Dashboard</h1>
          <p className="text-gray-500">Acompanhamento de metas para {now.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}</p>
        </div>
        <div className="flex items-center gap-3 bg-blue-50 p-3 rounded-xl border border-blue-100">
          <Target className="w-5 h-5 text-blue-600" />
          <div>
            <label className="text-xs font-bold text-blue-400 uppercase">Meta Mensal (R$)</label>
            <input 
              type="number" 
              value={monthlyGoal}
              onChange={(e) => handleUpdateGoal(e.target.value)}
              className="block bg-transparent text-lg font-bold text-blue-900 outline-none w-32"
            />
          </div>
        </div>
      </div>

      {/* Grid de Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
          <div className="bg-blue-100 p-3 rounded-xl text-blue-600">
            <DollarSign className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-gray-500 font-medium">Total Orçado (Mês)</p>
            <p className="text-2xl font-bold text-gray-800">{formatCurrency(totalValue)}</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
          <div className="bg-purple-100 p-3 rounded-xl text-purple-600">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-gray-500 font-medium">Orçamentos Criados</p>
            <p className="text-2xl font-bold text-gray-800">{currentMonthQuotes.length}</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
          <div className="bg-green-100 p-3 rounded-xl text-green-600">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div className="flex-grow">
            <p className="text-sm text-gray-500 font-medium">Atingimento da Meta</p>
            <div className="flex items-center gap-2">
               <p className="text-2xl font-bold text-gray-800">{goalProgress.toFixed(0)}%</p>
               <div className="flex-grow bg-gray-100 h-2 rounded-full overflow-hidden">
                  <div 
                    className="bg-green-500 h-full transition-all duration-1000" 
                    style={{ width: `${goalProgress}%` }}
                  ></div>
               </div>
            </div>
          </div>
        </div>
      </div>

      {/* Gráfico Principal */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-bold text-gray-800 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-blue-500" />
            Produção Diária (R$)
          </h3>
          <span className="text-xs text-gray-400 uppercase font-bold tracking-wider">Acompanhamento Mensal</span>
        </div>
        
        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f1f1" />
              <XAxis 
                dataKey="day" 
                axisLine={false} 
                tickLine={false} 
                tick={{fontSize: 12, fill: '#94a3b8'}}
                label={{ value: 'Dia do Mês', position: 'insideBottom', offset: -5, fontSize: 10, fill: '#cbd5e1' }}
              />
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{fontSize: 12, fill: '#94a3b8'}}
                tickFormatter={(val) => `R$ ${val}`}
              />
              <Tooltip 
                cursor={{fill: '#f8fafc'}}
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                formatter={(value: number) => [formatCurrency(value), 'Total Orçado']}
                labelFormatter={(label) => `Dia ${label}`}
              />
              <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.value > 0 ? '#3b82f6' : '#e2e8f0'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Lista de últimos orçamentos salvos */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <h3 className="font-bold text-gray-800 mb-4">Histórico Recente</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="text-xs font-bold text-gray-400 uppercase tracking-wider border-b border-gray-50">
                <th className="pb-3">Data</th>
                <th className="pb-3">Cliente</th>
                <th className="pb-3 text-right">Valor</th>
                <th className="pb-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {quotes.slice(-5).reverse().map((q, i) => {
                 const val = q.items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
                 return (
                  <tr key={i} className="group hover:bg-gray-50 transition-colors">
                    <td className="py-3 text-sm text-gray-600">{new Date(q.date).toLocaleDateString('pt-BR')}</td>
                    <td className="py-3 text-sm font-medium text-gray-800">{q.client.name || 'N/A'}</td>
                    <td className="py-3 text-sm text-right font-bold text-gray-900">{formatCurrency(val)}</td>
                    <td className="py-3 text-right">
                      <span className="text-[10px] font-bold uppercase px-2 py-1 bg-blue-50 text-blue-600 rounded-full">Gerado</span>
                    </td>
                  </tr>
                 )
              })}
              {quotes.length === 0 && (
                <tr>
                  <td colSpan={4} className="py-10 text-center text-gray-400 italic">Nenhum orçamento salvo ainda. Clique em "Salvar Orçamento" no editor.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
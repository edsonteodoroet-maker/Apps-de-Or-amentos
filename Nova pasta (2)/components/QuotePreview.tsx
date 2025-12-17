import React from 'react';
import { Quote } from '../types';

interface QuotePreviewProps {
  quote: Quote;
}

export const QuotePreview: React.FC<QuotePreviewProps> = ({ quote }) => {
  const calculateSubtotal = () => {
    return quote.items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
  };

  const subtotal = calculateSubtotal();
  const taxAmount = subtotal * (quote.taxRate / 100);
  const total = subtotal + taxAmount - quote.discount;

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: quote.currency }).format(val);
  };

  const getPaymentLabel = () => {
    switch(quote.paymentMethod) {
      case 'PIX': return 'Pix';
      case 'CREDIT': return `Cartão de Crédito (${quote.installments}x)`;
      case 'CASH': return 'Dinheiro / À Vista';
      default: return 'A Combinar';
    }
  };

  return (
    <div className="bg-white shadow-lg w-full max-w-[210mm] min-h-[297mm] mx-auto p-8 md:p-12 print:shadow-none print:w-full print:max-w-none print:m-0 flex flex-col" id="quote-preview">
      {/* Header */}
      <div className="flex justify-between items-start border-b-2 border-gray-100 pb-8 mb-8">
        <div className="flex flex-col">
          {quote.company.logoUrl && (
            <img 
              src={quote.company.logoUrl} 
              alt="Logo" 
              className="h-16 w-auto object-contain mb-4 self-start"
            />
          )}
          <h1 className="text-4xl font-bold text-gray-800 mb-2 tracking-tighter">ORÇAMENTO</h1>
          <div className="flex items-center gap-2 text-gray-500 font-bold bg-gray-50 px-3 py-1 rounded-full w-fit">
             <span className="text-xs uppercase text-gray-400">Nº:</span>
             <span className="text-lg">{quote.quoteNumber}</span>
          </div>
        </div>
        <div className="text-right">
          <h2 className="text-xl font-bold text-gray-800">{quote.company.name || 'Sua Empresa'}</h2>
          <div className="text-gray-500 text-sm mt-2 space-y-1 text-right">
            {quote.company.cnpj && <p className="font-medium text-gray-600">CNPJ: {quote.company.cnpj}</p>}
            <p>{quote.company.email}</p>
            <p>{quote.company.phone}</p>
            {quote.company.address && <p className="max-w-xs ml-auto text-xs">{quote.company.address}</p>}
          </div>
        </div>
      </div>

      {/* Info Grid */}
      <div className="grid grid-cols-2 gap-8 mb-10">
        <div>
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Cliente</h3>
          <div className="text-gray-800 font-medium">
            <p className="text-lg">{quote.client.name || 'Nome do Cliente'}</p>
            <p className="text-sm text-gray-600 font-normal mt-1">{quote.client.address}</p>
            <p className="text-sm text-gray-600 font-normal">{quote.client.phone}</p>
          </div>
        </div>
        <div className="text-right flex flex-col items-end">
          <div className="mb-4">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Data de Emissão</h3>
            <p className="text-gray-800">{new Date(quote.date).toLocaleDateString('pt-BR')}</p>
          </div>
          <div>
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Status</h3>
            <p className={`text-sm font-bold uppercase ${quote.status === 'APPROVED' ? 'text-green-600' : 'text-amber-500'}`}>
               {quote.status === 'APPROVED' ? 'Aprovado' : 'Pendente'}
            </p>
          </div>
        </div>
      </div>

      {/* Items Table */}
      <div className="mb-10">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b-2 border-gray-800 bg-gray-50">
              <th className="py-3 px-2 text-[10px] font-bold text-gray-800 uppercase tracking-wider">Descrição do Serviço</th>
              <th className="py-3 px-2 text-[10px] font-bold text-gray-800 uppercase tracking-wider text-right w-20">Qtd.</th>
              <th className="py-3 px-2 text-[10px] font-bold text-gray-800 uppercase tracking-wider text-right w-28">Total</th>
            </tr>
          </thead>
          <tbody className="text-gray-600 text-sm">
            {quote.items.map((item) => (
              <tr key={item.id} className="border-b border-gray-100">
                <td className="py-4 px-2">{item.description}</td>
                <td className="py-4 px-2 text-right">{item.quantity}</td>
                <td className="py-4 px-2 text-right font-bold text-gray-800">
                  {formatCurrency(item.quantity * item.unitPrice)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Totals & Payment */}
      <div className="flex flex-col md:flex-row justify-between gap-8 mb-12">
        <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 flex-grow">
          <h3 className="text-[10px] font-bold text-gray-400 uppercase mb-1">Pagamento</h3>
          <p className="text-lg font-bold text-gray-800">{getPaymentLabel()}</p>
        </div>
        <div className="w-64">
           <div className="flex justify-between text-gray-900 font-black text-2xl pt-2 border-t-2 border-gray-200">
            <span>TOTAL</span>
            <span className="text-blue-700">{formatCurrency(total)}</span>
          </div>
        </div>
      </div>

      {/* Fotos no Preview (Se houver) */}
      {quote.photos && quote.photos.length > 0 && (
        <div className="mb-10 border-t border-gray-100 pt-8">
           <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4">Registro Fotográfico do Serviço</h3>
           <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {quote.photos.map((p, i) => (
                <div key={i} className="aspect-video bg-gray-100 rounded-lg overflow-hidden border border-gray-100 shadow-sm">
                   <img src={p} className="w-full h-full object-cover" />
                </div>
              ))}
           </div>
        </div>
      )}

      {/* Reminders */}
      {quote.reminders && (
        <div className="bg-red-50 p-4 rounded-lg border border-red-100 mt-auto">
          <h3 className="text-[10px] font-bold text-red-400 uppercase tracking-wider mb-1">Termos e Atrasos</h3>
          <p className="text-xs text-red-700 font-medium whitespace-pre-wrap">{quote.reminders}</p>
        </div>
      )}
      
      <div className="mt-8 text-center">
        <p className="text-[10px] text-gray-300 uppercase tracking-[0.2em]">OrçaFácil AI • Gerado Digitalmente</p>
      </div>
    </div>
  );
};
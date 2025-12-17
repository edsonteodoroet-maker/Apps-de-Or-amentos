import React from 'react';
import { Quote } from '../types';
import { 
  FileText, 
  MessageCircle, 
  Download, 
  ArrowLeft, 
  CheckCircle, 
  ExternalLink,
  Share2,
  Printer
} from 'lucide-react';

interface ShareViewProps {
  quote: Quote;
  onBack: () => void;
  onPrint: () => void;
}

export const ShareView: React.FC<ShareViewProps> = ({ quote, onBack, onPrint }) => {
  const subtotal = quote.items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
  const taxAmount = subtotal * (quote.taxRate / 100);
  const total = subtotal + taxAmount - quote.discount;

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: quote.currency }).format(val);
  };

  const handleWhatsAppShare = () => {
    if (!quote.client.phone) {
      alert("Por favor, adicione o telefone do cliente no editor.");
      return;
    }

    const cleanPhone = quote.client.phone.replace(/\D/g, '');
    const finalPhone = cleanPhone.length >= 10 && cleanPhone.length <= 11 ? `55${cleanPhone}` : cleanPhone;
    
    let message = `*ORÇAMENTO Nº ${quote.quoteNumber}*\n`;
    message += `----------------------------\n`;
    message += `Olá *${quote.client.name || 'Cliente'}*,\n\n`;
    message += `Segue o orçamento da *${quote.company.name || 'nossa empresa'}*:\n\n`;
    
    quote.items.forEach(item => {
      message += `• ${item.description}: ${formatCurrency(item.quantity * item.unitPrice)}\n`;
    });

    message += `\n*VALOR TOTAL: ${formatCurrency(total)}*\n`;
    message += `*PAGAMENTO:* ${quote.paymentMethod}${quote.paymentMethod === 'CREDIT' ? ` (${quote.installments}x)` : ''}\n`;
    
    if (quote.dueDate) {
       message += `\n_Válido até: ${new Date(quote.dueDate).toLocaleDateString('pt-BR')}_\n`;
    }

    const url = `https://wa.me/${finalPhone}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] py-8 animate-in fade-in zoom-in duration-300">
      <div className="w-full max-w-xl bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-100">
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-8 text-center text-white">
          <div className="bg-white/20 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 backdrop-blur-md">
            <CheckCircle className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-2xl font-black mb-1">Orçamento Pronto!</h1>
          <p className="text-blue-100 opacity-90">O que você deseja fazer agora?</p>
        </div>

        <div className="p-8 space-y-8">
          {/* Resumo Card */}
          <div className="bg-gray-50 rounded-2xl p-6 border border-gray-100">
            <div className="flex justify-between items-start mb-4">
              <div>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Orçamento Nº</p>
                <p className="text-xl font-black text-gray-800">{quote.quoteNumber}</p>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Valor Total</p>
                <p className="text-xl font-black text-blue-600">{formatCurrency(total)}</p>
              </div>
            </div>
            <div className="border-t border-gray-200 pt-4 flex items-center gap-3">
               <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold">
                  {quote.client.name?.charAt(0) || 'C'}
               </div>
               <div>
                  <p className="text-sm font-bold text-gray-800">{quote.client.name || 'Cliente não identificado'}</p>
                  <p className="text-xs text-gray-500">{quote.client.phone || 'Sem telefone'}</p>
               </div>
            </div>
          </div>

          {/* Botões de Ação */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button 
              onClick={handleWhatsAppShare}
              className="group relative flex flex-col items-center justify-center gap-3 p-6 bg-[#25D366] hover:bg-[#128C7E] text-white rounded-2xl transition-all shadow-lg hover:shadow-xl active:scale-95 overflow-hidden"
            >
              <div className="absolute top-0 right-0 p-2 opacity-20">
                <Share2 className="w-12 h-12 -mr-4 -mt-4 rotate-12" />
              </div>
              <MessageCircle className="w-8 h-8" />
              <span className="font-bold tracking-tight">Enviar WhatsApp</span>
            </button>

            <button 
              onClick={onPrint}
              className="group relative flex flex-col items-center justify-center gap-3 p-6 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl transition-all shadow-lg hover:shadow-xl active:scale-95 overflow-hidden"
            >
              <div className="absolute top-0 right-0 p-2 opacity-20">
                <Download className="w-12 h-12 -mr-4 -mt-4 rotate-12" />
              </div>
              <Printer className="w-8 h-8" />
              <span className="font-bold tracking-tight">Gerar PDF</span>
            </button>
          </div>

          <button 
            onClick={onBack}
            className="w-full py-4 flex items-center justify-center gap-2 text-gray-500 hover:text-blue-600 font-medium transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar para o Editor
          </button>
        </div>
      </div>

      <div className="mt-8 text-center text-white/60 text-xs font-medium uppercase tracking-[0.3em]">
        OrçaFácil AI • Inteligência em Negócios
      </div>
    </div>
  );
};
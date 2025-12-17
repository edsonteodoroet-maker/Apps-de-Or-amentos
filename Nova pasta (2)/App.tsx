import React, { useState, useEffect } from 'react';
import { Quote, AppView } from './types';
import { QuoteEditor } from './components/QuoteEditor';
import { QuotePreview } from './components/QuotePreview';
import { Dashboard } from './components/Dashboard';
import { ContractPreview } from './components/ContractPreview';
import { ShareView } from './components/ShareView';
import { Layout, FileText, Eye, BarChart3, Share2 } from 'lucide-react';

const INITIAL_QUOTE: Quote = {
  id: `Q-${Date.now()}`,
  quoteNumber: '001',
  date: new Date().toISOString().split('T')[0],
  dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  client: {
    name: '',
    email: '',
    phone: '',
    address: ''
  },
  company: {
    name: '',
    email: '',
    phone: '',
    website: '',
    logoUrl: '',
    address: '',
    cnpj: ''
  },
  items: [],
  notes: 'Orçamento padrão. Pagamento conforme acordado.',
  reminders: 'Em caso de atraso no pagamento, será cobrada multa de 2% e juros de 1% ao mês.',
  paymentMethod: 'PIX',
  installments: 1,
  taxRate: 0,
  discount: 0,
  currency: 'BRL',
  photos: [],
  status: 'PENDING'
};

const App: React.FC = () => {
  const [quote, setQuote] = useState<Quote>(INITIAL_QUOTE);
  const [view, setView] = useState<AppView>(AppView.EDITOR);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Navbar */}
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-30 no-print shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="bg-gradient-to-tr from-blue-600 to-purple-600 p-2 rounded-lg text-white">
                 <Layout className="w-5 h-5" />
              </div>
              <span className="font-bold text-xl text-gray-800 tracking-tight">OrçaFácil <span className="text-purple-600">AI</span></span>
            </div>
            
            <div className="flex items-center gap-1 md:gap-2">
               <button 
                onClick={() => setView(AppView.EDITOR)}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-all ${view === AppView.EDITOR ? 'bg-blue-50 text-blue-700 font-bold' : 'text-gray-500 hover:bg-gray-50'}`}
               >
                 <FileText className="w-5 h-5" />
                 <span className="hidden sm:inline">Editor</span>
               </button>

               <button 
                onClick={() => setView(AppView.SHARE)}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-all ${view === AppView.SHARE ? 'bg-indigo-50 text-indigo-700 font-bold' : 'text-gray-500 hover:bg-gray-50'}`}
               >
                 <Share2 className="w-5 h-5" />
                 <span className="hidden sm:inline">Enviar</span>
               </button>
               
               <button 
                onClick={() => setView(AppView.DASHBOARD)}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-all ${view === AppView.DASHBOARD ? 'bg-purple-50 text-purple-700 font-bold' : 'text-gray-500 hover:bg-gray-50'}`}
               >
                 <BarChart3 className="w-5 h-5" />
                 <span className="hidden sm:inline">Metas</span>
               </button>

               <button 
                onClick={() => setView(AppView.PREVIEW)}
                className={`md:hidden p-2 rounded-lg transition-colors ${view === AppView.PREVIEW ? 'bg-gray-100 text-gray-900' : 'text-gray-500'}`}
               >
                 <Eye className="w-5 h-5" />
               </button>
            </div>
          </div>
        </div>
      </nav>

      <main 
        className="flex-grow bg-cover bg-center bg-fixed relative"
        style={{ 
          backgroundImage: `url('https://images.unsplash.com/photo-1536566482680-fca31930a0bd?q=80&w=2000&auto=format&fit=crop')`,
        }}
      >
        <div className="absolute inset-0 bg-black/10 pointer-events-none"></div>

        <div className="max-w-[1600px] mx-auto p-4 md:p-6 lg:p-8 relative z-10">
          
          {view === AppView.DASHBOARD && (
            <div className="max-w-4xl mx-auto"><Dashboard /></div>
          )}

          {view === AppView.CONTRACT && (
            <ContractPreview quote={quote} onBack={() => setView(AppView.EDITOR)} />
          )}

          {view === AppView.SHARE && (
            <ShareView quote={quote} onBack={() => setView(AppView.EDITOR)} onPrint={handlePrint} />
          )}
          
          {(view === AppView.EDITOR || view === AppView.PREVIEW) && (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
              {/* Editor Panel */}
              <div className={`md:col-span-5 lg:col-span-4 no-print ${view === AppView.PREVIEW ? 'hidden md:block' : 'block'}`}>
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-xl font-bold text-white drop-shadow-md">Gestão de Orçamento</h2>
                  <div className="flex items-center gap-1 text-[10px] font-medium bg-white/20 backdrop-blur-md text-white px-2 py-1 rounded-full uppercase tracking-tighter">
                     Sistema Pro Ativo
                  </div>
                </div>
                <QuoteEditor 
                  quote={quote} 
                  onChange={setQuote} 
                  onPrint={handlePrint}
                  onViewContract={() => setView(AppView.CONTRACT)}
                  onShare={() => setView(AppView.SHARE)}
                />
              </div>

              {/* Preview Panel */}
              <div className={`md:col-span-7 lg:col-span-8 flex justify-center bg-gray-200/50 backdrop-blur-sm rounded-2xl md:p-8 overflow-y-auto print:bg-white print:p-0 print:block ${view === AppView.EDITOR ? 'hidden md:flex' : 'flex'}`}>
                <div className="w-full max-w-[210mm] print:w-full">
                  <QuotePreview quote={quote} />
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default App;
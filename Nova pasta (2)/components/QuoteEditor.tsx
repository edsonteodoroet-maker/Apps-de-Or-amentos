import React, { useState, useRef } from 'react';
import { Quote, QuoteItem, PaymentMethod, AppView } from '../types';
import { 
  Plus, Trash2, Wand2, Calculator, Save, Download, 
  Upload, Image as ImageIcon, MessageCircle, CheckCircle, 
  CreditCard, Wallet, Smartphone, AlertTriangle, Hash, Camera, FileSignature, X, Loader2, Share2
} from 'lucide-react';
import { AIAssistantModal } from './AIAssistantModal';
import { polishText, generateContract } from '../services/geminiService';

interface QuoteEditorProps {
  quote: Quote;
  onChange: (quote: Quote) => void;
  onPrint: () => void;
  onViewContract: () => void;
  onShare: () => void;
}

export const QuoteEditor: React.FC<QuoteEditorProps> = ({ quote, onChange, onPrint, onViewContract, onShare }) => {
  const [isAIModalOpen, setIsAIModalOpen] = useState(false);
  const [loadingContract, setLoadingContract] = useState(false);
  const [showSaveSuccess, setShowSaveSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const photoInputRef = useRef<HTMLInputElement>(null);

  const updateItem = (id: string, field: keyof QuoteItem, value: string | number) => {
    const newItems = quote.items.map(item => 
      item.id === id ? { ...item, [field]: value } : item
    );
    onChange({ ...quote, items: newItems });
  };

  const removeItem = (id: string) => {
    onChange({ ...quote, items: quote.items.filter(i => i.id !== id) });
  };

  const handleSaveQuote = () => {
    const saved = localStorage.getItem('orca_facil_saved_quotes');
    const quotes = saved ? JSON.parse(saved) : [];
    const existingIndex = quotes.findIndex((q: Quote) => q.id === quote.id);
    if (existingIndex > -1) quotes[existingIndex] = quote;
    else quotes.push(quote);
    localStorage.setItem('orca_facil_saved_quotes', JSON.stringify(quotes));
    setShowSaveSuccess(true);
    setTimeout(() => setShowSaveSuccess(false), 2000);
  };

  const handlePhotoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files) {
      Array.from(files).forEach(file => {
        const reader = new FileReader();
        reader.onloadend = () => {
          onChange({
            ...quote,
            photos: [...(quote.photos || []), reader.result as string]
          });
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const removePhoto = (index: number) => {
    const newPhotos = [...quote.photos];
    newPhotos.splice(index, 1);
    onChange({ ...quote, photos: newPhotos });
  };

  const handleApprove = async () => {
    const newStatus = quote.status === 'APPROVED' ? 'PENDING' : 'APPROVED';
    let contractText = quote.contractText;
    
    if (newStatus === 'APPROVED' && !contractText) {
      setLoadingContract(true);
      contractText = await generateContract(quote);
      setLoadingContract(false);
    }
    
    onChange({ ...quote, status: newStatus, contractText });
  };

  return (
    <div className="space-y-6 pb-20">
      <AIAssistantModal isOpen={isAIModalOpen} onClose={() => setIsAIModalOpen(false)} onAddItems={(items) => onChange({...quote, items: [...quote.items, ...items.map(i => ({...i, id: Math.random().toString(36).substr(2, 9)}))]})} />

      {/* Toolbar Superior */}
      <div className="flex gap-2 no-print">
        <button 
          onClick={handleApprove}
          disabled={loadingContract}
          className={`flex-grow flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-bold transition-all shadow-lg ${quote.status === 'APPROVED' ? 'bg-green-600 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'}`}
        >
          {loadingContract ? <Loader2 className="w-5 h-5 animate-spin" /> : (quote.status === 'APPROVED' ? <CheckCircle className="w-5 h-5" /> : <FileSignature className="w-5 h-5" />)}
          {quote.status === 'APPROVED' ? 'Aprovado' : 'Aprovar'}
        </button>
        <button onClick={handleSaveQuote} className={`w-14 flex items-center justify-center rounded-xl transition-all shadow-lg ${showSaveSuccess ? 'bg-green-500 text-white' : 'bg-blue-600 text-white'}`}>
           {showSaveSuccess ? <CheckCircle className="w-6 h-6" /> : <Save className="w-6 h-6" />}
        </button>
      </div>

      <div className="flex flex-col gap-2">
        <button 
          onClick={onShare}
          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-4 rounded-2xl font-black text-lg shadow-xl hover:scale-[1.02] transition-transform flex items-center justify-center gap-3"
        >
          <Share2 className="w-6 h-6" /> FINALIZAR & ENVIAR
        </button>

        {quote.status === 'APPROVED' && (
          <button 
            onClick={onViewContract}
            className="w-full bg-purple-600/30 hover:bg-purple-600/50 text-purple-100 py-3 rounded-xl font-bold flex items-center justify-center gap-2 border border-purple-500/30 transition-all"
          >
            <FileSignature className="w-5 h-5" /> Ver Contrato
          </button>
        )}
      </div>

      {/* Fotos do Serviço */}
      <section className="bg-blue-900/90 backdrop-blur-sm p-6 rounded-xl shadow-lg border border-blue-800">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Camera className="w-5 h-5 text-pink-400" /> Fotos do Serviço
          </h2>
          <button onClick={() => photoInputRef.current?.click()} className="text-xs bg-blue-800 text-white px-3 py-1.5 rounded-lg border border-blue-700">Adicionar Fotos</button>
          <input type="file" ref={photoInputRef} className="hidden" multiple accept="image/*" onChange={handlePhotoUpload} />
        </div>
        
        <div className="grid grid-cols-3 gap-2">
          {quote.photos?.map((photo, idx) => (
            <div key={idx} className="relative group aspect-square rounded-lg overflow-hidden border border-blue-700">
              <img src={photo} className="w-full h-full object-cover" />
              <button onClick={() => removePhoto(idx)} className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
          {(!quote.photos || quote.photos.length === 0) && (
            <div className="col-span-3 py-8 border-2 border-dashed border-blue-800 rounded-lg flex flex-col items-center justify-center text-blue-400">
              <ImageIcon className="w-8 h-8 mb-2 opacity-20" />
              <span className="text-xs">Nenhuma foto adicionada</span>
            </div>
          )}
        </div>
      </section>

      {/* Dados Principais */}
      <section className="bg-blue-900/90 backdrop-blur-sm p-6 rounded-xl shadow-lg border border-blue-800">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex items-center bg-blue-950/50 p-2 rounded-lg border border-blue-800">
            <Hash className="w-4 h-4 text-blue-400 mr-2" />
            <input type="text" className="bg-transparent text-white font-bold outline-none w-full" value={quote.quoteNumber} onChange={(e) => onChange({...quote, quoteNumber: e.target.value})} placeholder="Nº Orçamento" />
          </div>
          <input type="text" placeholder="Empresa" className="input-field" value={quote.company.name} onChange={(e) => onChange({...quote, company: {...quote.company, name: e.target.value}})} />
          <input type="text" placeholder="Cliente" className="input-field col-span-2" value={quote.client.name} onChange={(e) => onChange({...quote, client: {...quote.client, name: e.target.value}})} />
          <input type="text" placeholder="WhatsApp Cliente" className="input-field" value={quote.client.phone} onChange={(e) => onChange({...quote, client: {...quote.client, phone: e.target.value}})} />
          <input type="date" className="input-field" value={quote.date} onChange={(e) => onChange({...quote, date: e.target.value})} />
        </div>
      </section>

      {/* Pagamento com Seletor de Parcelas Restaurado */}
      <section className="bg-blue-900/90 backdrop-blur-sm p-6 rounded-xl shadow-lg border border-blue-800">
        <h2 className="text-sm font-bold text-white mb-4 uppercase tracking-widest">Pagamento</h2>
        <div className="grid grid-cols-3 gap-2 mb-4">
           {['PIX', 'CREDIT', 'CASH'].map((m) => (
             <button 
              key={m} 
              onClick={() => onChange({...quote, paymentMethod: m as any})} 
              className={`py-3 rounded-xl flex flex-col items-center gap-1 transition-all shadow-md active:scale-95 ${quote.paymentMethod === m ? 'bg-blue-500 text-white scale-105' : 'bg-blue-800 text-blue-300'}`}
             >
               {m === 'PIX' && <Smartphone className="w-5 h-5" />}
               {m === 'CREDIT' && <CreditCard className="w-5 h-5" />}
               {m === 'CASH' && <Wallet className="w-5 h-5" />}
               <span className="text-[10px] font-bold">{m === 'CREDIT' ? 'CARTÃO' : m}</span>
             </button>
           ))}
        </div>

        {/* Lógica de Parcelas (Apenas se for Crédito) */}
        {quote.paymentMethod === 'CREDIT' && (
          <div className="mt-4 p-4 bg-blue-950/40 rounded-xl border border-blue-700/50 animate-in fade-in slide-in-from-top-2 duration-300">
            <label className="block text-[10px] font-bold text-blue-300 uppercase mb-3 text-center tracking-widest">
              Vezes no Cartão (1x a 10x):
            </label>
            <div className="flex flex-wrap justify-center gap-2">
              {Array.from({ length: 10 }, (_, i) => i + 1).map(num => (
                <button
                  key={num}
                  onClick={() => onChange({...quote, installments: num})}
                  className={`w-9 h-9 rounded-full text-xs font-bold transition-all border flex items-center justify-center ${quote.installments === num ? 'bg-blue-400 border-blue-300 text-white shadow-lg scale-110' : 'bg-blue-800/50 border-blue-700 text-blue-400 hover:bg-blue-700'}`}
                >
                  {num}x
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Itens */}
      <section className="bg-blue-900/90 backdrop-blur-sm p-6 rounded-xl shadow-lg border border-blue-800">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-white font-bold">Itens do Serviço</h2>
          <button onClick={() => setIsAIModalOpen(true)} className="text-xs bg-purple-600 text-white px-2 py-1 rounded">IA +</button>
        </div>
        <div className="space-y-2">
          {quote.items.map(item => (
            <div key={item.id} className="flex gap-2 bg-blue-800/40 p-2 rounded-lg border border-blue-700 group">
              <input type="text" className="flex-grow bg-transparent text-white text-sm outline-none" value={item.description} onChange={(e) => updateItem(item.id, 'description', e.target.value)} />
              <input type="number" className="w-12 bg-white rounded text-xs px-1" value={item.quantity} onChange={(e) => updateItem(item.id, 'quantity', Number(e.target.value))} />
              <button onClick={() => removeItem(item.id)} className="text-red-400 group-hover:opacity-100 opacity-0 transition-opacity"><Trash2 className="w-4 h-4" /></button>
            </div>
          ))}
          <button onClick={() => onChange({...quote, items: [...quote.items, {id: Math.random().toString(), description: '', quantity: 1, unitPrice: 0}]})} className="w-full py-2 border-2 border-dashed border-blue-700 text-blue-400 rounded-lg text-xs">+ Item</button>
        </div>
      </section>

      {/* Lembretes */}
      <section className="bg-red-900/20 p-6 rounded-xl border border-red-900/30">
        <div className="flex items-center gap-2 mb-2 text-red-300">
           <AlertTriangle className="w-4 h-4" />
           <h2 className="text-xs font-bold uppercase tracking-widest">Termos e Atrasos</h2>
        </div>
        <textarea className="w-full h-20 p-2 bg-white rounded text-sm outline-none text-gray-800" value={quote.reminders} onChange={(e) => onChange({...quote, reminders: e.target.value})} placeholder="Escreva sobre juros ou prazos..." />
      </section>

      <div className="flex flex-col gap-3">
        <button onClick={onPrint} className="w-full bg-white text-blue-900 py-4 rounded-2xl font-black text-lg shadow-xl hover:bg-gray-100 transition-colors">VISUALIZAR IMPRESSÃO</button>
      </div>

      <style>{`
        .input-field {
          width: 100%;
          background: white;
          border: 1px solid #ddd;
          border-radius: 8px;
          padding: 8px 12px;
          font-size: 14px;
          outline: none;
        }
      `}</style>
    </div>
  );
};
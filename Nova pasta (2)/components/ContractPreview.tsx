import React from 'react';
import { Quote } from '../types';
import { Printer, ArrowLeft } from 'lucide-react';

interface ContractPreviewProps {
  quote: Quote;
  onBack: () => void;
}

export const ContractPreview: React.FC<ContractPreviewProps> = ({ quote, onBack }) => {
  return (
    <div className="flex flex-col items-center py-8">
      <div className="w-full max-w-[210mm] flex justify-between items-center mb-6 no-print px-4">
        <button onClick={onBack} className="flex items-center gap-2 text-white bg-blue-900/50 px-4 py-2 rounded-lg hover:bg-blue-800 transition-colors">
          <ArrowLeft className="w-5 h-5" /> Voltar ao Editor
        </button>
        <button onClick={() => window.print()} className="flex items-center gap-2 bg-purple-600 text-white px-6 py-2 rounded-lg font-bold shadow-lg hover:bg-purple-700 transition-all">
          <Printer className="w-5 h-5" /> Imprimir Contrato
        </button>
      </div>

      <div className="bg-white shadow-2xl w-full max-w-[210mm] min-h-[297mm] p-16 print:shadow-none print:m-0 print:p-8 text-gray-800 font-serif leading-relaxed">
        <div className="text-center mb-12 border-b-2 border-gray-900 pb-8">
           <h1 className="text-3xl font-bold uppercase tracking-widest">Contrato de Prestação de Serviços</h1>
           <p className="mt-2 text-gray-500 italic">Documento Vinculado ao Orçamento Nº {quote.quoteNumber}</p>
        </div>

        <div className="whitespace-pre-wrap text-justify text-sm">
          {quote.contractText || "O contrato ainda não foi gerado. Por favor, aprove o serviço no editor para redigir os termos automaticamente."}
        </div>

        <div className="mt-24 grid grid-cols-2 gap-16 text-center">
          <div className="border-t border-gray-900 pt-4">
            <p className="font-bold uppercase text-xs">{quote.company.name}</p>
            <p className="text-[10px] text-gray-500">CONTRATADA</p>
          </div>
          <div className="border-t border-gray-900 pt-4">
            <p className="font-bold uppercase text-xs">{quote.client.name}</p>
            <p className="text-[10px] text-gray-500">CONTRATANTE</p>
          </div>
        </div>

        <div className="mt-20 text-center text-xs text-gray-400 italic">
          Data do Aceite Digital: {new Date().toLocaleDateString('pt-BR')} às {new Date().toLocaleTimeString('pt-BR')}
        </div>
      </div>
    </div>
  );
};
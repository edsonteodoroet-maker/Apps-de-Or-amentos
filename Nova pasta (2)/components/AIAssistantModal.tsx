import React, { useState } from 'react';
import { Sparkles, X, Loader2 } from 'lucide-react';
import { generateEstimates } from '../services/geminiService';
import { QuoteItem } from '../types';

interface AIAssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddItems: (items: Omit<QuoteItem, 'id'>[]) => void;
}

export const AIAssistantModal: React.FC<AIAssistantModalProps> = ({ isOpen, onClose, onAddItems }) => {
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const items = await generateEstimates(prompt);
      onAddItems(items);
      onClose();
      setPrompt('');
    } catch (err) {
      setError("Falha ao gerar estimativa. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden">
        <div className="bg-gradient-to-r from-purple-600 to-indigo-600 p-6 flex justify-between items-center">
          <div className="flex items-center gap-2 text-white">
            <Sparkles className="w-6 h-6" />
            <h2 className="text-xl font-bold">Assistente IA</h2>
          </div>
          <button onClick={onClose} className="text-white/80 hover:text-white transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6">
          <p className="text-gray-600 mb-4 text-sm">
            Descreva o serviço que precisa ser feito (ex: "Instalação de ar condicionado split com 3 metros de tubulação" ou "Criação de identidade visual completa"). A IA irá sugerir os itens e preços médios.
          </p>
          
          <textarea
            className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none min-h-[120px] text-gray-800"
            placeholder="Descreva o trabalho aqui..."
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
          />

          {error && (
            <div className="mt-3 text-red-500 text-sm bg-red-50 p-2 rounded">
              {error}
            </div>
          )}

          <div className="mt-6 flex justify-end gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
            >
              Cancelar
            </button>
            <button
              onClick={handleGenerate}
              disabled={loading || !prompt.trim()}
              className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              {loading ? 'Gerando...' : 'Gerar Itens'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
import { GoogleGenAI, Type } from "@google/genai";
import { Quote, QuoteItem } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateEstimates = async (
  taskDescription: string,
  currency: string = 'BRL'
): Promise<Omit<QuoteItem, 'id'>[]> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Atue como um especialista em orçamentos.
      Baseado na seguinte descrição do trabalho: "${taskDescription}",
      crie uma lista detalhada de itens de serviço e materiais necessários.
      Estime quantidades razoáveis e preços unitários médios de mercado em ${currency}.
      Seja específico nas descrições.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              description: {
                type: Type.STRING,
                description: "Descrição detalhada do serviço ou material"
              },
              quantity: {
                type: Type.NUMBER,
                description: "Quantidade estimada (horas ou unidades)"
              },
              unitPrice: {
                type: Type.NUMBER,
                description: "Preço unitário estimado"
              }
            },
            required: ["description", "quantity", "unitPrice"]
          }
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text);
    }
    return [];
  } catch (error) {
    console.error("Erro ao gerar estimativa:", error);
    throw error;
  }
};

export const generateContract = async (quote: Quote): Promise<string> => {
  try {
    const itemsStr = quote.items.map(i => `- ${i.description} (Qtd: ${i.quantity})`).join('\n');
    const total = quote.items.reduce((acc, i) => acc + (i.quantity * i.unitPrice), 0);
    
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Gere um CONTRATO DE PRESTAÇÃO DE SERVIÇOS formal e juridicamente coerente no Brasil.
      CONTRATANTE: ${quote.client.name}
      CONTRATADA: ${quote.company.name}
      SERVIÇOS:
      ${itemsStr}
      VALOR TOTAL: R$ ${total.toFixed(2)}
      FORMA DE PAGAMENTO: ${quote.paymentMethod}
      PRAZO: Válido desde ${quote.date} até conclusão.
      
      Inclua cláusulas de: Objeto, Obrigações, Preço e Pagamento, Rescisão e Foro. Use um tom profissional e sério.`,
    });
    return response.text || "Erro ao gerar contrato.";
  } catch (error) {
    console.error("Erro ao gerar contrato:", error);
    return "Falha ao redigir o contrato automaticamente.";
  }
};

export const polishText = async (text: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Reescreva profissionalmente: "${text}"`,
    });
    return response.text || text;
  } catch (error) {
    return text;
  }
};
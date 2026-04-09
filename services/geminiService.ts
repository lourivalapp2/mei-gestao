
import { GoogleGenAI } from "@google/genai";
import { Transaction } from "../types";

// Financial advisor logic using Gemini API
export const getFinancialAdvice = async (transactions: Transaction[], userQuery: string) => {
  // Always use a named parameter for the API key from process.env.API_KEY
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  // Prepare data for the model
  const dataSummary = transactions.map(t => ({
    tipo: t.type === 'INCOME' ? 'Receita' : 'Despesa',
    valor: t.amount,
    data: t.date,
    categoria: t.category,
    status: t.status
  }));

  const systemPrompt = `Você é um consultor financeiro sênior especializado em microempreendedores individuais (MEI) no Brasil. 
  Analise os dados financeiros fornecidos e responda de forma profissional, direta e estratégica. 
  Foque em fluxo de caixa, redução de custos e saúde financeira. 
  Sempre cite o limite anual do MEI (R$ 81.000) se necessário.
  
  IMPORTANTE: Formate sua resposta usando Markdown para garantir uma leitura profissional:
  - Use títulos (###) para seções.
  - Use negrito (**) para destacar valores e pontos críticos.
  - Use listas (bullet points) para recomendações.
  - Use parágrafos claros e bem espaçados.`;

  try {
    // Using gemini-3-pro-preview for complex reasoning tasks like financial advice
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: `Aqui estão meus lançamentos financeiros: ${JSON.stringify(dataSummary)}. Minha pergunta é: ${userQuery}`,
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.7,
      },
    });

    // Directly access the .text property (not a method)
    return response.text;
  } catch (error) {
    console.error("AI Error:", error);
    return "Desculpe, não consegui analisar seus dados no momento. Verifique sua conexão.";
  }
};

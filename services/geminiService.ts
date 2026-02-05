
import { GoogleGenAI } from "@google/genai";

// Fix: Always use the standard initialization with named parameter and direct env access
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateRecommendationSummary = async (preferences: any, matches: any[]) => {
  // Fix: Removed manual API_KEY check as it is handled by the execution environment
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `
        用户需求：
        - 尺寸：${preferences.size}
        - 睡感：${preferences.preference}
        - 预算：${preferences.budget}
        - 额外：${preferences.extraInfo}

        匹配到的床垫型号：
        ${matches.map(m => `- ${m.品牌} ${m.产品型号名称}`).join('\n')}

        请作为一个专业的床垫导购，用亲切、专业的口吻总结一下为什么这些床垫适合用户。字数控制在100字以内。
      `,
      config: {
        temperature: 0.7,
      }
    });
    // Fix: Access .text property directly (not a method)
    return response.text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return "智能助手正在思考中，为您精选了以下几款高性价比床垫：";
  }
};

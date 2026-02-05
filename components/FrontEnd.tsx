
import React, { useState, useEffect } from 'react';
import { MattressData, UserPreferences, BudgetRange } from '../types';
import { SIZE_OPTIONS, PREFERENCE_OPTIONS, BUDGET_OPTIONS, EXAMPLE_TAGS, KEYWORD_MAP, DEFAULT_DATABASE_KEY } from '../constants';
import { getBudgetLimit, isWithinBudget } from '../utils/priceHelper';
import { generateRecommendationSummary } from '../services/geminiService';
import MattressCard from './MattressCard';
// Fix: Added Info to the imports from lucide-react
import { Sparkles, ArrowRight, RotateCcw, MessageCircle, ChevronDown, Info } from 'lucide-react';

const FrontEnd: React.FC = () => {
  const [step, setStep] = useState(1);
  const [preferences, setPreferences] = useState<UserPreferences>({
    size: '',
    preference: '',
    budget: '2~3千',
    extraInfo: ''
  });
  const [recommendations, setRecommendations] = useState<MattressData[]>([]);
  const [aiSummary, setAiSummary] = useState('');
  const [loading, setLoading] = useState(false);
  const [db, setDb] = useState<MattressData[]>([]);

  useEffect(() => {
    const savedDb = localStorage.getItem(DEFAULT_DATABASE_KEY);
    if (savedDb) setDb(JSON.parse(savedDb));
  }, []);

  const handleStart = () => {
    setLoading(true);
    
    // 1. Filtering Logic
    const budgetLimit = getBudgetLimit(preferences.budget);
    let matches = db.filter(item => {
      // Basic requirements
      const sizeMatch = item.床的尺寸.includes(preferences.size) || preferences.size === '定制尺寸';
      const prefMatch = item.睡感.includes(preferences.preference);
      
      // Budget Logic
      let priceMatch = false;
      const price = item.路漫漫专享价格;
      if (budgetLimit < 7000) {
        // 预算低于7千，按照路漫漫专享价格在用户预算上限上下浮动20%的价格区间内的所有产品型号
        const lowerBound = budgetLimit * 0.8;
        const upperBound = budgetLimit * 1.2;
        priceMatch = price >= lowerBound && price <= upperBound;
      } else {
        // 预算高于7千的话，按照路漫漫专享价格预算上限以上所有的价格的产品
        priceMatch = price >= 7000;
      }

      // Keyword matching (optional)
      let keywordMatch = true;
      if (preferences.extraInfo) {
        const foundKeywords = EXAMPLE_TAGS.filter(tag => preferences.extraInfo.includes(tag));
        if (foundKeywords.length > 0) {
          keywordMatch = foundKeywords.some(tag => {
            const mapped = KEYWORD_MAP[tag];
            return item.特殊需求?.includes(mapped);
          });
        }
      }

      return sizeMatch && prefMatch && priceMatch && keywordMatch;
    });

    // 2. Sorting and Selection
    // "将符合推荐条件的产品按照价格从高到低排列展示"
    // "最多只显示3个，并且必须有一个是在用户预算范围内的，其中符合用户预算范围内的产品，展示在第一个位置"
    
    const inBudgetMatches = matches.filter(m => isWithinBudget(m.路漫漫专享价格, preferences.budget))
      .sort((a, b) => b.路漫漫专享价格 - a.路漫漫专享价格);
    
    const outOfBudgetMatches = matches.filter(m => !isWithinBudget(m.路漫漫专享价格, preferences.budget))
      .sort((a, b) => b.路漫漫专享价格 - a.路漫漫专享价格);

    let finalResults: MattressData[] = [];
    if (inBudgetMatches.length > 0) {
      finalResults.push(inBudgetMatches[0]); // Best in-budget
      const others = [...inBudgetMatches.slice(1), ...outOfBudgetMatches]
        .sort((a, b) => b.路漫漫专享价格 - a.路漫漫专享价格);
      finalResults.push(...others.slice(0, 2));
    } else {
      // Fix: corrected sorting logic to use road trip exclusive price instead of non-existent property
      // If no direct in-budget match, we just take the best fits sorted by price
      finalResults = matches.sort((a, b) => b.路漫漫专享价格 - a.路漫漫专享价格).slice(0, 3);
    }

    setRecommendations(finalResults);

    // AI Summary
    generateRecommendationSummary(preferences, finalResults).then(summary => {
      setAiSummary(summary);
      setLoading(false);
      setStep(2);
    });
  };

  const reset = () => {
    setStep(1);
    setPreferences({ size: '', preference: '', budget: '2~3千', extraInfo: '' });
    setRecommendations([]);
    setAiSummary('');
  };

  if (db.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-8 text-center bg-white">
        <div className="w-20 h-20 purple-gradient rounded-3xl flex items-center justify-center mb-6 shadow-xl">
          <Sparkles className="text-white w-10 h-10" />
        </div>
        <h1 className="text-2xl font-bold text-gray-800 mb-2">欢迎来到 Ai床垫推荐助手</h1>
        <p className="text-gray-500 mb-8 max-w-sm">
          数据库正在初始化中... 请联系管理员上传Excel数据表后开始使用。
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <header className="bg-white px-6 py-4 flex items-center justify-between border-b border-gray-100 sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 purple-gradient rounded-lg flex items-center justify-center">
            <Sparkles className="text-white w-5 h-5" />
          </div>
          <span className="font-bold text-gray-800 text-lg">路漫漫Ai助手</span>
        </div>
        <div className="text-xs text-gray-400 font-medium">智能推荐 · 省心睡眠</div>
      </header>

      {step === 1 ? (
        <main className="flex-1 p-6 overflow-y-auto no-scrollbar">
          <div className="space-y-8">
            <section>
              <div className="flex items-center gap-2 mb-4">
                <div className="bg-purple-100 p-1.5 rounded-lg text-purple-600">
                  <MessageCircle size={18} />
                </div>
                <h2 className="text-lg font-bold text-gray-800">告诉我您的基本需求</h2>
              </div>

              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-3">1. 床的尺寸 (必填)</label>
                  <div className="grid grid-cols-3 gap-2">
                    {SIZE_OPTIONS.map(opt => (
                      <button
                        key={opt}
                        onClick={() => setPreferences(prev => ({ ...prev, size: opt }))}
                        className={`py-2 text-sm rounded-xl border transition-all ${
                          preferences.size === opt
                            ? 'purple-gradient text-white border-transparent shadow-md font-bold'
                            : 'bg-white text-gray-600 border-gray-200 hover:border-purple-300'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-3">2. 睡感偏好 (必填)</label>
                  <div className="grid grid-cols-3 gap-2">
                    {PREFERENCE_OPTIONS.map(opt => (
                      <button
                        key={opt}
                        onClick={() => setPreferences(prev => ({ ...prev, preference: opt }))}
                        className={`py-2 text-sm rounded-xl border transition-all ${
                          preferences.preference === opt
                            ? 'purple-gradient text-white border-transparent shadow-md font-bold'
                            : 'bg-white text-gray-600 border-gray-200 hover:border-purple-300'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-3">3. 预算范围 (必填)</label>
                  <div className="relative">
                    <select
                      value={preferences.budget}
                      onChange={(e) => setPreferences(prev => ({ ...prev, budget: e.target.value as BudgetRange }))}
                      className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 appearance-none focus:outline-none focus:ring-2 focus:ring-purple-400 transition-all text-gray-700 font-medium"
                    >
                      {BUDGET_OPTIONS.map(opt => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={20} />
                  </div>
                </div>
              </div>
            </section>

            <section>
              <label className="block text-sm font-bold text-gray-700 mb-3">额外需求 (选填)</label>
              <textarea
                value={preferences.extraInfo}
                onChange={(e) => setPreferences(prev => ({ ...prev, extraInfo: e.target.value }))}
                placeholder="您还有哪些额外的需求..."
                className="w-full bg-white border border-gray-200 rounded-2xl px-4 py-3 min-h-[100px] focus:outline-none focus:ring-2 focus:ring-purple-400 transition-all text-gray-700 text-sm"
              />
              <div className="mt-3">
                <p className="text-xs text-gray-400 mb-2 font-medium">点击快速输入：</p>
                <div className="flex flex-wrap gap-2">
                  {EXAMPLE_TAGS.map(tag => (
                    <button
                      key={tag}
                      onClick={() => setPreferences(prev => ({ ...prev, extraInfo: prev.extraInfo ? prev.extraInfo + ' ' + tag : tag }))}
                      className="bg-gray-100 hover:bg-purple-100 hover:text-purple-600 text-gray-500 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors"
                    >
                      + {tag}
                    </button>
                  ))}
                </div>
              </div>
            </section>

            <button
              disabled={!preferences.size || !preferences.preference || loading}
              onClick={handleStart}
              className={`w-full py-4 rounded-2xl font-black text-lg shadow-xl flex items-center justify-center gap-2 transition-all ${
                !preferences.size || !preferences.preference || loading
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'purple-gradient text-white active:scale-95 hover:shadow-2xl'
              }`}
            >
              {loading ? (
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  <span>AI分析中...</span>
                </div>
              ) : (
                <>
                  <span>立即生成推荐</span>
                  <ArrowRight size={20} />
                </>
              )}
            </button>
          </div>
        </main>
      ) : (
        <main className="flex-1 p-6 overflow-y-auto no-scrollbar pb-24">
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 purple-gradient rounded-full flex items-center justify-center flex-shrink-0 shadow-lg">
                <Sparkles className="text-white w-5 h-5" />
              </div>
              <div className="bg-white p-4 rounded-2xl rounded-tl-none shadow-sm border border-gray-100 relative">
                 <p className="text-sm text-gray-700 leading-relaxed font-medium italic">
                  "{aiSummary || "根据您的偏好，我为您精选了以下几款高性价比的床垫，它们在舒适度和支撑性上都能完美契合您的需求。"}"
                 </p>
                 <div className="absolute -left-2 top-0 border-8 border-transparent border-t-white border-r-white"></div>
              </div>
            </div>
          </div>

          <div className="space-y-8">
            {recommendations.length > 0 ? (
              recommendations.map((item, idx) => (
                <MattressCard key={item.id} data={item} isFirst={idx === 0} />
              ))
            ) : (
              <div className="text-center py-20">
                <div className="bg-gray-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Info className="text-gray-400" size={32} />
                </div>
                <p className="text-gray-500">抱歉，没找到完全匹配的产品。<br/>请尝试调整需求或预算。</p>
              </div>
            )}
          </div>

          <button
            onClick={reset}
            className="mt-12 w-full border-2 border-dashed border-gray-300 text-gray-400 py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:border-purple-300 hover:text-purple-500 transition-all active:scale-95"
          >
            <RotateCcw size={18} />
            <span>重新开始推荐</span>
          </button>
        </main>
      )}

      {/* Footer Branding */}
      <footer className="py-4 text-center text-[10px] text-gray-300 font-medium uppercase tracking-widest bg-gray-50">
        Lu Man Man AI Mattress Assistant © 2024
      </footer>
    </div>
  );
};

export default FrontEnd;

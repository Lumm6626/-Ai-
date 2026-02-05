
import React from 'react';
import { MattressData } from '../types';
import { CheckCircle } from 'lucide-react';

interface MattressCardProps {
  data: MattressData;
  isFirst: boolean;
}

const MattressCard: React.FC<MattressCardProps> = ({ data, isFirst }) => {
  const points = [
    { label: '推荐理由', value: data.推荐理由 },
    { label: '适合人群', value: data.适合人群 },
    { label: '厚度', value: data.厚度 },
    { label: '填充层', value: data.填充层 },
    { label: '弹簧层', value: data.弹簧层 },
    { label: '面料', value: data.面料 },
    { label: '边缘支撑', value: data.边缘支撑 },
    { label: '加分项', value: data.加分项 },
    { label: '质保', value: data.质保 },
  ].filter(p => p.value && p.value !== '无' && String(p.value).trim() !== '');

  return (
    <div className={`relative bg-white rounded-2xl p-6 shadow-xl border-t-4 ${isFirst ? 'border-purple-500 scale-100' : 'border-gray-200 scale-95 opacity-90'} transition-all duration-300 mb-6`}>
      {isFirst && (
        <div className="absolute -top-4 right-6 bg-purple-600 text-white px-4 py-1 rounded-full text-xs font-bold shadow-md z-10">
          最契合预算
        </div>
      )}
      
      <div className="flex justify-between items-start mb-4 gap-4">
        <div className="flex-1">
          <div className="text-xs font-black text-purple-600 uppercase tracking-widest mb-1 opacity-80">{data.品牌 || '未知品牌'}</div>
          <h2 className="text-xl sm:text-2xl font-black text-gray-900 leading-tight">
            {data.产品型号名称 || '产品型号未命名'}
          </h2>
        </div>
        <div className="text-right flex-shrink-0">
          <div className="text-gray-400 line-through text-xs mb-1 font-medium">日常价: ¥{data.日常价格 || 0}</div>
          <div className="text-2xl font-black text-rose-600 flex flex-col items-end">
            <span className="text-[10px] uppercase tracking-tighter text-rose-400 -mb-1">路漫漫专享价</span>
            <span>¥{data.路漫漫专享价格}</span>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-6">
        <span className="bg-purple-50 text-purple-700 px-3 py-1 rounded-lg text-xs font-bold border border-purple-100">
          尺寸: {data.床的尺寸 || '通用'}
        </span>
        <span className="bg-indigo-50 text-indigo-700 px-3 py-1 rounded-lg text-xs font-bold border border-indigo-100">
          睡感: {data.睡感 || '适中'}
        </span>
      </div>

      <div className="space-y-3 border-t border-gray-100 pt-5">
        {points.slice(0, 6).map((p, idx) => (
          <div key={idx} className="flex items-start gap-2.5">
            <CheckCircle className="w-4 h-4 text-purple-500 mt-0.5 flex-shrink-0" />
            <div className="text-sm text-gray-700 leading-snug">
              <span className="font-bold text-gray-900">{p.label}：</span>
              {p.value}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MattressCard;

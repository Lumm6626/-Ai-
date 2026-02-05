
import React, { useState, useEffect } from 'react';
import { MattressData } from '../types';
import { DEFAULT_DATABASE_KEY } from '../constants';
import { Upload, Database, Table, Trash2, FileSpreadsheet, PlusCircle } from 'lucide-react';
import * as XLSX from 'xlsx';

const BackEnd: React.FC = () => {
  const [data, setData] = useState<MattressData[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(DEFAULT_DATABASE_KEY);
    if (saved) setData(JSON.parse(saved));
  }, []);

  const saveToLocal = (newData: MattressData[]) => {
    setData(newData);
    localStorage.setItem(DEFAULT_DATABASE_KEY, JSON.stringify(newData));
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    const reader = new FileReader();
    reader.onload = (evt) => {
      const bstr = evt.target?.result;
      const wb = XLSX.read(bstr, { type: 'binary' });
      const wsname = wb.SheetNames[0];
      const ws = wb.Sheets[wsname];
      const rawData = XLSX.utils.sheet_to_json(ws) as any[];

      // Helper function to find a value by checking multiple possible key names
      const getValue = (row: any, keys: string[], defaultValue: any = '') => {
        // First try exact matches
        for (const key of keys) {
          if (row[key] !== undefined) return row[key];
        }
        // Then try fuzzy/case-insensitive/partial matches
        const rowKeys = Object.keys(row);
        for (const searchKey of keys) {
          const foundKey = rowKeys.find(k => 
            k.trim().toLowerCase() === searchKey.toLowerCase() ||
            k.trim().includes(searchKey) ||
            searchKey.includes(k.trim())
          );
          if (foundKey) return row[foundKey];
        }
        return defaultValue;
      };

      const processed: MattressData[] = rawData.map((row, idx) => {
        // Parse numerical values carefully, handling strings with currency symbols if present
        const parsePrice = (val: any) => {
          if (typeof val === 'number') return val;
          if (typeof val === 'string') {
            const cleaned = val.replace(/[^\d.]/g, '');
            const num = parseFloat(cleaned);
            return isNaN(num) ? 0 : num;
          }
          return 0;
        };

        return {
          id: `m-${Date.now()}-${idx}`,
          品牌: String(getValue(row, ['品牌'], '')),
          产品型号名称: String(getValue(row, ['产品型号名称', '型号', '名称', '产品型号'], '')),
          床的尺寸: String(getValue(row, ['床的尺寸', '尺寸'], '')),
          睡感: String(getValue(row, ['睡感', '软硬度'], '')),
          价格区间: String(getValue(row, ['价格区间', '预算'], '')),
          // 增加了“日常售价”和“专享售价”等常见表头变体
          日常价格: parsePrice(getValue(row, ['日常价格', '日常售价', '日常价', '标价', '原价', '售卖价'], 0)),
          路漫漫专享价格: parsePrice(getValue(row, ['路漫漫专享价格', '路漫漫专享售价', '专享价', '优惠价', '路漫漫价格', '专享价格'], 0)),
          厚度: String(getValue(row, ['厚度'], '')),
          特殊需求: String(getValue(row, ['特殊需求', '额外需求'], '')),
          推荐理由: String(getValue(row, ['推荐理由', '优点'], '')),
          适合人群: String(getValue(row, ['适合人群', '受众'], '')),
          填充层: String(getValue(row, ['填充层', '填充'], '')),
          弹簧层: String(getValue(row, ['弹簧层', '弹簧'], '')),
          面料: String(getValue(row, ['面料'], '')),
          边缘支撑: String(getValue(row, ['边缘支撑', '边缘'], '')),
          加分项: String(getValue(row, ['加分项', '亮点'], '')),
          质保: String(getValue(row, ['质保', '售后'], '')),
        };
      });

      saveToLocal(processed);
      setLoading(false);
    };
    reader.readAsBinaryString(file);
  };

  const clearDatabase = () => {
    if (confirm('确定要清空数据库吗？')) {
      saveToLocal([]);
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-8 bg-white min-h-screen">
      <div className="flex items-center justify-between mb-10">
        <div>
          <h1 className="text-3xl font-black text-gray-800 flex items-center gap-3">
            <Database className="text-purple-600" size={32} />
            后台数据管理
          </h1>
          <p className="text-gray-500 mt-1 font-medium">更新“路漫漫的Ai床垫推荐助手”的核心数据库</p>
        </div>
        <div className="flex gap-4">
          <button
            onClick={clearDatabase}
            className="flex items-center gap-2 px-4 py-2 text-rose-500 font-bold border-2 border-rose-100 rounded-xl hover:bg-rose-50 transition-all"
          >
            <Trash2 size={18} />
            清空数据库
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-10">
        <div className="lg:col-span-1 bg-gray-50 p-8 rounded-3xl border-2 border-dashed border-gray-200">
          <div className="text-center">
            <div className="w-16 h-16 bg-purple-100 text-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <FileSpreadsheet size={32} />
            </div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">上传Excel表格</h3>
            <p className="text-sm text-gray-500 mb-6">支持 .xlsx, .xls, .csv 格式。系统会自动匹配“日常售价”等相似表头。</p>
            <label className="block">
              <span className="sr-only">选择文件</span>
              <input
                type="file"
                accept=".xlsx, .xls, .csv"
                onChange={handleFileUpload}
                className="block w-full text-sm text-gray-500 file:mr-4 file:py-3 file:px-6 file:rounded-xl file:border-0 file:text-sm file:font-bold file:bg-purple-600 file:text-white hover:file:bg-purple-700 cursor-pointer"
              />
            </label>
          </div>
        </div>

        <div className="lg:col-span-2 bg-white rounded-3xl border border-gray-100 shadow-sm p-6">
          <h4 className="font-bold text-gray-700 mb-4 flex items-center gap-2">
            <PlusCircle size={18} className="text-purple-500" />
            数据库概览
          </h4>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-purple-50 p-4 rounded-2xl">
              <div className="text-purple-600 text-2xl font-black">{data.length}</div>
              <div className="text-xs text-purple-400 font-bold">总产品数</div>
            </div>
            <div className="bg-indigo-50 p-4 rounded-2xl">
              <div className="text-indigo-600 text-2xl font-black">
                {new Set(data.map(d => d.品牌)).size}
              </div>
              <div className="text-xs text-indigo-400 font-bold">涉及品牌</div>
            </div>
            <div className="bg-emerald-50 p-4 rounded-2xl">
              <div className="text-emerald-600 text-2xl font-black">
                {data.filter(d => d.路漫漫专享价格 < 3000).length}
              </div>
              <div className="text-xs text-emerald-400 font-bold">3K以下爆款</div>
            </div>
            <div className="bg-orange-50 p-4 rounded-2xl">
              <div className="text-orange-600 text-2xl font-black">
                {data.filter(d => d.路漫漫专享价格 >= 7000).length}
              </div>
              <div className="text-xs text-orange-400 font-bold">高端系列</div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-gray-50 flex items-center justify-between">
          <h3 className="font-black text-gray-800 flex items-center gap-2">
            <Table size={20} className="text-purple-600" />
            实时数据预览
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50">
                <th className="px-6 py-4 text-xs font-black text-gray-400 uppercase">品牌</th>
                <th className="px-6 py-4 text-xs font-black text-gray-400 uppercase">型号</th>
                <th className="px-6 py-4 text-xs font-black text-gray-400 uppercase">日常价</th>
                <th className="px-6 py-4 text-xs font-black text-gray-400 uppercase">专享价</th>
                <th className="px-6 py-4 text-xs font-black text-gray-400 uppercase">睡感</th>
                <th className="px-6 py-4 text-xs font-black text-gray-400 uppercase">尺寸</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {data.map((item, idx) => (
                <tr key={idx} className="hover:bg-purple-50/30 transition-colors">
                  <td className="px-6 py-4 font-bold text-gray-700">{item.品牌}</td>
                  <td className="px-6 py-4 text-gray-600 font-medium">{item.产品型号名称}</td>
                  <td className="px-6 py-4 text-gray-400 line-through">¥{item.日常价格}</td>
                  <td className="px-6 py-4 font-black text-rose-500">¥{item.路漫漫专享价格}</td>
                  <td className="px-6 py-4 text-gray-600">{item.睡感}</td>
                  <td className="px-6 py-4 text-gray-600">{item.床的尺寸}</td>
                </tr>
              ))}
              {data.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-20 text-center text-gray-300 font-medium italic">
                    暂无数据，请先上传Excel表格...
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default BackEnd;

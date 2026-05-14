/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Plus, Minus, RotateCcw, Edit2, Check, Save, Download } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// 보상 초기값
const INITIAL_REWARDS = {
  10: "칭찬 스티커 1장",
  20: "자유 시간 5분",
  30: "모둠 점수 10점",
  40: "중간 간식 타임",
  50: "자리 바꾸기권",
  60: "숙제 면제권",
  70: "급식 우선권",
  80: "교실 영화 관람",
  90: "야외 수업 1회",
  100: "우리 반 파티!"
};

interface Rewards {
  [key: number]: string;
}

export default function App() {
  const [temperature, setTemperature] = useState<number>(0);
  const [rewards, setRewards] = useState<Rewards>(INITIAL_REWARDS);
  const [editingKey, setEditingKey] = useState<number | null>(null);
  const [tempValue, setTempValue] = useState<string>('');
  const [isSaved, setIsSaved] = useState(false);

  // 데이터 불러오기
  useEffect(() => {
    const savedTemp = localStorage.getItem('class-temp');
    const savedRewards = localStorage.getItem('class-rewards');
    
    if (savedTemp) setTemperature(Number(savedTemp));
    if (savedRewards) setRewards(JSON.parse(savedRewards));
  }, []);

  // 데이터 자동 저장 및 저장 표시 로직
  useEffect(() => {
    localStorage.setItem('class-temp', temperature.toString());
    localStorage.setItem('class-rewards', JSON.stringify(rewards));
    
    // 변경 시 저장 중임을 표시
    setIsSaved(true);
    const timer = setTimeout(() => setIsSaved(false), 2000);
    return () => clearTimeout(timer);
  }, [temperature, rewards]);

  const updateTemp = (val: number) => {
    const newTemp = Math.min(Math.max(temperature + val, 0), 100);
    setTemperature(newTemp);
  };

  const handleDirectInput = () => {
    const val = parseInt(tempValue);
    if (!isNaN(val)) {
      setTemperature(Math.min(Math.max(val, 0), 100));
      setTempValue('');
    }
  };

  const resetAll = () => {
    if (confirm("정말로 모든 데이터를 초기화하시겠습니까? (현재 온도와 보상 내용이 모두 초기화됩니다)")) {
      setTemperature(0);
      setRewards(INITIAL_REWARDS);
      localStorage.clear();
    }
  };

  const handleRewardEdit = (key: number, value: string) => {
    setRewards(prev => ({ ...prev, [key]: value }));
  };

  const exportData = () => {
    const data = {
      temperature,
      rewards,
      exportedAt: new Date().toISOString()
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `학급온도계_백업_${new Date().toLocaleDateString()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-[#FFFBEB] font-sans text-slate-800 selection:bg-orange-100 flex items-center justify-center p-4">
      <div className="w-full max-w-[1024px] h-full lg:h-[768px] flex flex-col lg:flex-row gap-12 items-center lg:items-stretch">
        
        {/* 왼쪽: 온도계 영역 (Minimal Classic Style) */}
        <div className="w-full lg:w-1/4 flex flex-col items-center justify-center relative pt-10 min-h-[650px] lg:min-h-0">
          <div className="relative h-[550px] w-24 lg:w-[120px] bg-gray-200 rounded-full border-[6px] lg:border-[8px] border-slate-700 shadow-[inset_0_4px_10px_rgba(0,0,0,0.1)] flex flex-col-reverse">
            {/* 수은 기둥 */}
            <motion.div 
              initial={{ height: 0 }}
              animate={{ height: `${temperature}%` }}
              transition={{ type: "spring", stiffness: 40, damping: 15 }}
              className="w-full bg-gradient-to-t from-red-500 to-red-400 rounded-b-full relative z-0"
            />
            
            {/* 눈금 */}
            <div className="absolute inset-0 flex flex-col-reverse justify-between py-10 pointer-events-none z-10">
              {[0, 20, 40, 60, 80, 100].map(mark => (
                <div key={mark} className="flex items-center w-full px-4 group">
                  <div className="w-4 h-[2px] bg-slate-400 group-last:bg-slate-500" />
                  <span className="text-xs font-black text-slate-400 ml-2">{mark}</span>
                </div>
              ))}
            </div>

            {/* 하단 벌브(Bulb) */}
            <div className="absolute -bottom-16 left-1/2 -translate-x-1/2 w-32 h-32 lg:w-40 lg:h-40 bg-red-500 rounded-full border-[6px] lg:border-[8px] border-slate-700 shadow-lg flex items-center justify-center z-20 overflow-hidden">
               {/* 벌브 내부 온도 표시 */}
               <div className="flex flex-col items-center justify-center">
                 <span className="text-white font-black text-3xl lg:text-4xl tabular-nums">{temperature}</span>
                 <span className="text-white/80 font-bold text-xs">TEMP</span>
               </div>
               {/* 벌브 광택 효과 */}
               <div className="absolute top-4 left-6 w-8 h-4 bg-white/20 rounded-full blur-[2px] -rotate-45" />
            </div>
          </div>
        </div>

        {/* 오른쪽: 메인 콘텐츠 카드 */}
        <div className="flex-1 flex flex-col bg-white rounded-[40px] shadow-2xl border-4 border-yellow-100 p-8 lg:p-10">
          
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
            <div className="relative">
              <h1 className="text-3xl lg:text-4xl font-black text-slate-800 flex items-center gap-3">
                🌡️ 우리 반 행복 온도계
              </h1>
              <div className="flex items-center gap-2 mt-1">
                <p className="text-slate-400 font-medium">꿈과 목표를 향해 조금씩 채워가요</p>
                <AnimatePresence>
                  {isSaved && (
                    <motion.span 
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0 }}
                      className="text-green-500 text-[10px] font-bold bg-green-50 px-2 py-0.5 rounded-full flex items-center gap-1"
                    >
                      <Check size={10} /> 저장됨
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <button 
                onClick={exportData} 
                className="bg-slate-50 hover:bg-slate-100 text-slate-500 px-4 py-2.5 rounded-2xl font-bold text-sm transition-all flex items-center gap-2"
                title="데이터 파일로 백업"
              >
                <Download size={16} /> 백업
              </button>
              <button 
                onClick={resetAll} 
                className="bg-slate-50 hover:bg-red-50 text-slate-400 hover:text-red-500 px-4 py-2.5 rounded-2xl font-bold text-sm transition-all flex items-center gap-2"
              >
                <RotateCcw size={16} /> 초기화
              </button>
            </div>
          </div>

          {/* 보상 그리드 (Clean Minimal Style) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1 overflow-y-auto no-scrollbar pr-1 pb-4">
            <AnimatePresence mode="popLayout">
              {[10, 20, 30, 40, 50, 60, 70, 80, 90, 100].reverse().map((deg, idx) => {
                const isActive = temperature >= deg;
                const isEditing = editingKey === deg;

                return (
                  <motion.div 
                    key={deg}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ 
                      opacity: 1, 
                      y: 0,
                      scale: isActive ? 1.02 : 1,
                    }}
                    className={`group p-5 rounded-3xl border-2 transition-all duration-300 relative overflow-hidden ${
                      isActive 
                        ? 'bg-amber-50 border-amber-400 shadow-md' 
                        : 'bg-slate-50/50 border-slate-100'
                    }`}
                  >
                    <div className="flex items-center gap-4 relative z-10">
                      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center font-black text-xl transition-colors ${
                        isActive ? 'bg-amber-400 text-white shadow-lg shadow-amber-200' : 'bg-slate-200 text-slate-500'
                      }`}>
                        {deg}°
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <span className={`text-[10px] font-black uppercase tracking-wider mb-1 block ${
                            isActive ? 'text-amber-600' : 'text-slate-400'
                          }`}>
                            LEVEL ACHIEVED
                          </span>
                          <button 
                            onClick={() => setEditingKey(isEditing ? null : deg)}
                            className="opacity-0 group-hover:opacity-100 p-1.5 hover:bg-black/5 rounded-xl transition-all"
                          >
                            {isEditing ? <Check size={16} className="text-green-600" /> : <Edit2 size={16} className="text-slate-400" />}
                          </button>
                        </div>
                        
                        {isEditing ? (
                          <input 
                            autoFocus
                            className="w-full bg-white border-b-2 border-amber-400 outline-none font-bold text-lg p-1"
                            value={rewards[deg]}
                            onChange={(e) => handleRewardEdit(deg, e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && setEditingKey(null)}
                          />
                        ) : (
                          <p 
                            onClick={() => setEditingKey(deg)}
                            className={`font-bold text-lg truncate cursor-pointer ${isActive ? 'text-amber-900' : 'text-slate-400'}`}
                          >
                            {rewards[deg]}
                          </p>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>

          {/* 하단 컨트롤 패널 (Modern Glass Style) */}
          <div className="mt-8 p-6 bg-amber-50/50 rounded-[32px] flex flex-wrap items-center justify-between border-2 border-amber-100/50 gap-6">
            <div className="flex items-center gap-4">
              <button 
                onClick={() => updateTemp(-1)} 
                className="w-14 h-14 rounded-2xl bg-blue-500 text-white flex items-center justify-center hover:bg-blue-600 shadow-xl shadow-blue-200 active:scale-95 transition-all"
              >
                <Minus size={24} strokeWidth={3} />
              </button>
              <button 
                onClick={() => updateTemp(1)} 
                className="w-20 h-20 rounded-[28px] bg-red-500 text-white flex items-center justify-center hover:bg-red-600 shadow-xl shadow-red-200 active:scale-95 transition-all -my-2"
              >
                <Plus size={40} strokeWidth={3} />
              </button>
            </div>

            <div className="flex flex-col items-end gap-3 flex-1 md:flex-initial">
              <div className="flex items-center gap-3">
                <span className="text-slate-600 font-bold text-sm">온도 직접 입력</span>
                <div className="flex items-center bg-white border border-slate-200 rounded-2xl px-3 py-2 shadow-sm focus-within:ring-2 ring-amber-400 transition-all">
                  <input 
                    type="number" 
                    id="manual-temp"
                    value={tempValue}
                    onChange={(e) => setTempValue(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleDirectInput()}
                    className="w-16 text-center text-xl font-bold outline-none"
                    placeholder={temperature.toString()}
                  />
                  <button onClick={handleDirectInput} className="text-amber-500 hover:text-amber-600 p-1">
                    <Check size={20} strokeWidth={3} />
                  </button>
                </div>
              </div>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                내용 클릭 시 보상 수정 가능 • 자동 저장됨
              </p>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        input::-webkit-outer-spin-button,
        input::-webkit-inner-spin-button {
          -webkit-appearance: none;
          margin: 0;
        }
      `}</style>
    </div>
  );
}

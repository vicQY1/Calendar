import React, { useState, useEffect, useRef, useMemo } from 'react';
import { ChevronLeft, ChevronRight, Plus, X, Calendar as CalendarIcon, Clock, CheckCircle, ArrowLeft, Check } from 'lucide-react';

// --- 莫兰蒂色系配置 & 工具函数 ---

const INITIAL_EVENTS = {
  // 2025年 (当前年份演示)
  "2025-12-29": [
     { id: 101, text: "体验新日历 App", type: "important", completed: true },
     { id: 102, text: "完成所有任务测试打勾效果", type: "normal", completed: true }
  ],
  "2025-12-31": [
     { id: 103, text: "跨年倒数", type: "important", completed: false }
  ],
  // 原2027年数据
  "2027-01-01": [
    { id: 1, text: "元旦快乐！写新年计划", type: "important", completed: false },
    { id: 2, text: "家庭聚餐", type: "normal", completed: false }
  ],
  "2027-02-14": [
    { id: 3, text: "情人节晚餐预订", type: "important", completed: false }
  ],
  "2027-03-15": [
    { id: 4, text: "季度工作汇报", type: "normal", completed: true },
    { id: 5, text: "健身房打卡", type: "normal", completed: false },
    { id: 6, text: "买咖啡豆", type: "normal", completed: false }
  ],
  "2027-05-20": [
    { id: 7, text: "结婚纪念日", type: "important", completed: false },
    { id: 8, text: "取礼物", type: "normal", completed: false },
    { id: 9, text: "订花", type: "normal", completed: false }
  ]
};

const getDaysInMonth = (year, month) => new Date(year, month + 1, 0).getDate();
const getFirstDayOfMonth = (year, month) => new Date(year, month, 1).getDay();

// 定义年份范围
const START_YEAR = 2024;
const END_YEAR = 2030;
const YEARS = Array.from({ length: END_YEAR - START_YEAR + 1 }, (_, i) => START_YEAR + i);

export default function App() {
  const [loadingStep, setLoadingStep] = useState(0); 
  const [view, setView] = useState('year'); // 'year' | 'month'
  
  const today = new Date();
  const currentRealYear = today.getFullYear();

  const [currentDate, setCurrentDate] = useState(today); 
  const [selectedDate, setSelectedDate] = useState(null);
  const [events, setEvents] = useState(INITIAL_EVENTS);
  const [direction, setDirection] = useState('none'); 
  
  const [visibleYear, setVisibleYear] = useState(currentRealYear);

  const scrollContainerRef = useRef(null);

  // 启动动画
  useEffect(() => {
    setTimeout(() => setLoadingStep(1), 100);
    setTimeout(() => setLoadingStep(2), 2000);
    setTimeout(() => {
      setLoadingStep(3);
      setTimeout(() => {
        const currentYearEl = document.getElementById(`year-section-${currentRealYear}`);
        if (currentYearEl && scrollContainerRef.current) {
          currentYearEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 100);
    }, 3000);
  }, [currentRealYear]);

  // 滚动监听
  const handleScroll = (e) => {
    if (view !== 'year') return;
    const container = e.target;
    for (const year of YEARS) {
      const el = document.getElementById(`year-section-${year}`);
      if (el) {
        const rect = el.getBoundingClientRect();
        const elementCenter = rect.top + rect.height / 2;
        const viewportCenter = window.innerHeight / 2;
        if (Math.abs(elementCenter - viewportCenter) < rect.height / 1.5) {
          setVisibleYear(year);
          break;
        }
      }
    }
  };

  const getDateKey = (year, month, day) => {
    return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  };

  const addEvent = (dateKey, text, type) => {
    const newEvent = { id: Date.now(), text, type, completed: false };
    setEvents(prev => ({
      ...prev,
      [dateKey]: [...(prev[dateKey] || []), newEvent]
    }));
  };

  const deleteEvent = (dateKey, id) => {
    setEvents(prev => ({
      ...prev,
      [dateKey]: prev[dateKey].filter(e => e.id !== id)
    }));
  };

  const toggleEvent = (dateKey, id) => {
    setEvents(prev => ({
      ...prev,
      [dateKey]: prev[dateKey].map(e => e.id === id ? { ...e, completed: !e.completed } : e)
    }));
  };

  const handleMonthClick = (year, monthIndex) => {
    setDirection('in');
    setCurrentDate(new Date(year, monthIndex, 1));
    setView('month');
  };

  const handleBackToYear = () => {
    setDirection('out');
    setView('year');
    setSelectedDate(null);
    setVisibleYear(currentDate.getFullYear());
    setTimeout(() => {
        const yearEl = document.getElementById(`year-section-${currentDate.getFullYear()}`);
        if (yearEl) yearEl.scrollIntoView({ behavior: 'auto', block: 'center' });
    }, 50);
  };

  const animationStyles = `
    @keyframes zoomIn {
      from { opacity: 0; transform: scale(0.95); }
      to { opacity: 1; transform: scale(1); }
    }
    @keyframes zoomOut {
      from { opacity: 0; transform: scale(1.05); }
      to { opacity: 1; transform: scale(1); }
    }
    .animate-zoom-in { animation: zoomIn 0.5s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
    .animate-zoom-out { animation: zoomOut 0.5s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
    
    .no-scrollbar::-webkit-scrollbar { display: none; }
    .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
    
    .custom-scrollbar::-webkit-scrollbar { width: 6px; }
    .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
    .custom-scrollbar::-webkit-scrollbar-thumb { background-color: #D8D3C8; border-radius: 20px; }
  `;

  if (loadingStep < 3) {
    return (
      <div className="fixed inset-0 bg-[#F5F2EB] flex items-center justify-center overflow-hidden font-sans">
        <div 
          className={`text-[120px] font-black tracking-widest text-[#8E8B82] transition-all duration-1000 ease-in-out transform
            ${loadingStep === 0 ? 'opacity-0 scale-90 blur-sm' : ''}
            ${loadingStep === 1 ? 'opacity-100 scale-100 blur-0' : ''}
            ${loadingStep === 2 ? 'opacity-0 scale-110 blur-md' : ''}
          `}
        >
          {currentRealYear}
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-[#F5F2EB] text-[#5E5C5C] font-sans selection:bg-[#D8D3C8] transition-opacity duration-1000 opacity-100 flex flex-col overflow-hidden relative">
      <style>{animationStyles}</style>
      
      <header className="absolute top-0 w-full px-6 py-6 flex justify-between items-center z-20 pointer-events-none bg-gradient-to-b from-[#F5F2EB] via-[#F5F2EB]/90 to-transparent h-24">
        <div className="flex items-center space-x-4 pointer-events-auto">
          {view === 'month' && (
            <button 
              onClick={handleBackToYear}
              className="p-2 rounded-full hover:bg-[#E6E2D6] transition-colors text-[#8E8B82] group backdrop-blur-sm bg-white/30"
            >
              <div className="flex items-center gap-1 text-sm font-medium group-hover:-translate-x-1 transition-transform">
                <ChevronLeft size={18} /> Back
              </div>
            </button>
          )}
          <h1 className="text-xl font-light tracking-wide text-[#7A7870] transition-all duration-500">
            {view === 'year' ? `${visibleYear} Calendar` : `${currentDate.getFullYear()} . ${String(currentDate.getMonth() + 1).padStart(2, '0')}`}
          </h1>
        </div>
        
        <div className="text-[10px] tracking-[0.2em] text-[#A8A69E] hidden md:block">
           NOTEBOOK APP
        </div>
      </header>

      <main className="flex-1 relative w-full h-full overflow-hidden">
        {view === 'year' ? (
          <div 
            ref={scrollContainerRef}
            onScroll={handleScroll}
            className={`h-full w-full overflow-y-auto custom-scrollbar px-4 pt-24 pb-12 ${direction === 'out' ? 'animate-zoom-out' : ''}`}
          >
             {YEARS.map(year => (
               <div key={year} id={`year-section-${year}`} className="mb-16">
                 <div className="text-center mb-8 opacity-20 text-4xl font-black tracking-widest text-[#8E8B82]">{year}</div>
                 <YearView 
                   year={year}
                   onMonthClick={(month) => handleMonthClick(year, month)} 
                   events={events}
                   getDateKey={getDateKey}
                 />
               </div>
             ))}
          </div>
        ) : (
          <div className={`h-full w-full flex items-center justify-center p-4 pt-24 pb-4 ${direction === 'in' ? 'animate-zoom-in' : ''}`}>
            <MonthDetailView 
              currentDate={currentDate} 
              setCurrentDate={setCurrentDate}
              selectedDate={selectedDate}
              setSelectedDate={setSelectedDate}
              events={events}
              getDateKey={getDateKey}
              addEvent={addEvent}
              deleteEvent={deleteEvent}
              toggleEvent={toggleEvent}
            />
          </div>
        )}
      </main>
    </div>
  );
}

// --- 年视图组件 ---
function YearView({ year, onMonthClick, events, getDateKey }) {
  const months = Array.from({ length: 12 }, (_, i) => i);

  return (
    <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 px-4">
      {months.map(month => (
        <div 
          key={month} 
          onClick={() => onMonthClick(month)}
          className="bg-[#FCFAF7] rounded-2xl p-6 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 cursor-pointer group border border-transparent hover:border-[#E6E2D6]"
        >
          <h3 className="text-xs font-bold text-[#8C9A9E] mb-3 group-hover:text-[#6B7C80] tracking-wider uppercase">
            {new Date(year, month).toLocaleString('en-US', { month: 'long' })}
          </h3>
          <MiniCalendar year={year} month={month} events={events} getDateKey={getDateKey} />
        </div>
      ))}
    </div>
  );
}

// --- 迷你日历 (年视图用) ---
function MiniCalendar({ year, month, events, getDateKey }) {
  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfMonth(year, month);
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const emptyDays = Array.from({ length: firstDay }, (_, i) => i);

  return (
    <div className="grid grid-cols-7 gap-1 text-center">
      {['S','M','T','W','T','F','S'].map((d, i) => (
        <span key={`${d}-${i}`} className="text-[8px] font-medium text-[#C8C6BF] mb-0.5">{d}</span>
      ))}
      {emptyDays.map(d => <div key={`empty-${d}`} />)}
      {days.map(day => {
        const dateKey = getDateKey(year, month, day);
        const dayEvents = events[dateKey] || [];
        const hasEvents = dayEvents.length > 0;
        const allCompleted = hasEvents && dayEvents.every(e => e.completed);
        const activeEvents = dayEvents.filter(e => !e.completed);
        const hasImportant = activeEvents.some(e => e.type === 'important');
        const hasNormal = activeEvents.some(e => e.type === 'normal');
        
        return (
          <div key={day} className="h-5 w-5 flex flex-col items-center justify-center relative">
            <span className={`text-[9px] text-[#7A7870] transition-opacity ${allCompleted ? 'opacity-30' : 'opacity-100'}`}>
              {day}
            </span>
            
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                {allCompleted ? (
                   <Check size={10} className="text-[#8C9A9E] opacity-80" strokeWidth={3} />
                ) : (
                  <div className="flex gap-[1px] mt-2.5">
                    {hasImportant && <div className="w-[1.5px] h-[1.5px] rounded-full bg-[#D48D8D]" />}
                    {hasNormal && <div className="w-[1.5px] h-[1.5px] rounded-full bg-[#8CA6B3]" />}
                  </div>
                )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// --- 月度详情视图 (尺寸优化版) ---
function MonthDetailView({ currentDate, setCurrentDate, selectedDate, setSelectedDate, events, getDateKey, addEvent, deleteEvent, toggleEvent }) {
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  
  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfMonth(year, month);
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const emptyDays = Array.from({ length: firstDay }, (_, i) => i);

  const changeMonth = (delta) => {
    const newDate = new Date(year, month + delta, 1);
    setCurrentDate(newDate);
    setSelectedDate(null);
  };

  return (
    // 容器调整：宽度改为 max-w-3xl，高度改为 md:h-[85vh] (正好铺满)
    <div className="flex flex-col md:flex-row w-full max-w-3xl h-full md:h-[85vh] gap-4 relative transition-all duration-300">
      
      {/* 左侧：日历主体 - h-full 铺满高度 */}
      <div className={`
        bg-[#FCFAF7] rounded-3xl p-5 shadow-sm transition-all duration-500 ease-[cubic-bezier(0.25,0.8,0.25,1)] flex flex-col border border-white
        ${selectedDate ? 'md:w-1/2 w-full md:opacity-100 opacity-0 hidden md:flex h-full' : 'w-full opacity-100 h-full'}
      `}>
        {/* 月份导航 */}
        <div className="flex justify-between items-center mb-2 flex-shrink-0">
           <button onClick={() => changeMonth(-1)} className="p-1.5 hover:bg-[#EFECE5] rounded-full transition-colors">
             <ChevronLeft className="text-[#8E8B82] w-4 h-4" />
           </button>
           <div className="text-lg font-light text-[#6B6960] tracking-wider">
             {currentDate.toLocaleString('en-US', { month: 'long', year: 'numeric' })}
           </div>
           <button onClick={() => changeMonth(1)} className="p-1.5 hover:bg-[#EFECE5] rounded-full transition-colors">
             <ChevronRight className="text-[#8E8B82] w-4 h-4" />
           </button>
        </div>

        <div className="grid grid-cols-7 mb-1 flex-shrink-0 border-b border-[#EFECE5] pb-1">
          {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map(d => (
            <div key={d} className="text-center text-[9px] font-bold tracking-widest text-[#B8B6AF] py-1">
              {d}
            </div>
          ))}
        </div>

        {/* 关键修改：grid-rows-6 强制六行均分高度，h-full 撑满剩余空间 */}
        <div className="grid grid-cols-7 grid-rows-6 gap-1 flex-1 h-full">
          {emptyDays.map(d => <div key={`empty-${d}`} />)}
          {days.map(day => {
            const dateKey = getDateKey(year, month, day);
            const isSelected = selectedDate === dateKey;
            
            const dayEvents = events[dateKey] || [];
            const hasEvents = dayEvents.length > 0;
            const allCompleted = hasEvents && dayEvents.every(e => e.completed);
            const activeEvents = dayEvents.filter(e => !e.completed);
            const importantCount = activeEvents.filter(e => e.type === 'important').length;
            const normalCount = activeEvents.filter(e => e.type === 'normal').length;

            return (
              <div 
                key={day}
                onClick={() => setSelectedDate(dateKey)}
                // h-full 让每个格子撑满行高
                className={`
                  w-full h-full rounded-lg flex flex-col items-center justify-center cursor-pointer transition-all duration-300 relative group
                  ${isSelected ? 'bg-[#E6E2D6] shadow-inner scale-95' : 'hover:bg-[#F2EFE8]'}
                `}
              >
                <span className={`text-xs font-medium transition-opacity ${isSelected ? 'text-[#4A4840]' : 'text-[#7A7870]'} ${allCompleted ? 'opacity-30' : 'opacity-100'}`}>
                  {day}
                </span>

                {allCompleted ? (
                   <div className="flex items-center justify-center mt-1">
                     <Check size={12} className="text-[#8C9A9E]" strokeWidth={2.5} />
                   </div>
                ) : (
                  (importantCount > 0 || normalCount > 0) && (
                    <div className="flex gap-0.5 mt-1">
                       {normalCount > 0 && (
                         <div className="w-1 h-1 rounded-full bg-[#8CA6B3]" style={{ opacity: Math.min(0.4 + (normalCount * 0.2), 1) }} />
                       )}
                       {importantCount > 0 && (
                         <div className="w-1 h-1 rounded-full bg-[#D48D8D]" style={{ opacity: Math.min(0.5 + (importantCount * 0.25), 1) }} />
                       )}
                    </div>
                  )
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 右侧：当日安排详情 - 保持 h-full 铺满 */}
      <div className={`
        flex flex-col rounded-3xl transition-all duration-500 ease-[cubic-bezier(0.25,0.8,0.25,1)] overflow-hidden absolute md:relative inset-0 md:inset-auto z-20 bg-[#F5F2EB] md:bg-transparent h-full
        ${selectedDate ? 'md:w-1/2 w-full opacity-100 translate-x-0' : 'w-0 opacity-0 translate-x-full md:translate-x-10 pointer-events-none'}
      `}>
         {selectedDate && (
           <DayDetailPanel 
             dateKey={selectedDate} 
             events={events[selectedDate] || []} 
             onClose={() => setSelectedDate(null)}
             onAdd={(text, type) => addEvent(selectedDate, text, type)}
             onDelete={(id) => deleteEvent(selectedDate, id)}
             onToggle={(id) => toggleEvent(selectedDate, id)}
           />
         )}
      </div>
    </div>
  );
}

// --- 日详情面板 ---
function DayDetailPanel({ dateKey, events, onClose, onAdd, onDelete, onToggle }) {
  const [inputText, setInputText] = useState("");
  const [inputType, setInputType] = useState("normal");
  const inputRef = useRef(null);
  
  const dateObj = new Date(dateKey);
  const formattedDate = dateObj.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    onAdd(inputText, inputType);
    setInputText("");
    inputRef.current?.focus();
  };

  return (
    <div className="h-full bg-[#FCFAF7] rounded-3xl p-5 md:p-6 flex flex-col shadow-sm border border-[#F0EBE3] relative">
      <div className="flex justify-between items-start mb-3 flex-shrink-0">
        <div className="flex items-center gap-3">
          <button 
            onClick={onClose}
            className="p-1.5 -ml-1.5 hover:bg-[#EFECE5] rounded-full text-[#8E8B82] transition-colors"
            title="Back to Month View"
          >
            <ArrowLeft size={18} />
          </button>
          
          <div>
            <h2 className="text-lg font-light text-[#5E5C5C]">{formattedDate}</h2>
            <p className="text-[10px] text-[#9E9B93] flex items-center gap-2 mt-0.5">
              <Clock size={10} /> {events.length} Tasks
            </p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto pr-2 space-y-2 custom-scrollbar">
        {events.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-[#B8B6AF] italic pb-8">
            <CalendarIcon size={24} className="mb-2 opacity-20" />
            <p className="text-xs">No plans yet.</p>
          </div>
        ) : (
          events.map(event => (
            <div 
              key={event.id} 
              className={`
                group flex items-center p-2.5 rounded-xl transition-all duration-200 border
                ${event.completed ? 'bg-[#F2EFE8] border-transparent opacity-60' : 'bg-white border-[#EFECE5] shadow-sm hover:shadow-md'}
              `}
            >
              <button 
                onClick={() => onToggle(event.id)}
                className={`mr-3 flex-shrink-0 transition-colors ${event.completed ? 'text-[#8CA6B3]' : 'text-[#DCDCDC] hover:text-[#8CA6B3]'}`}
              >
                <CheckCircle size={18} className={event.completed ? "fill-current" : ""} />
              </button>

              <div className="flex-1">
                <p className={`text-sm ${event.completed ? 'line-through text-[#9E9B93]' : 'text-[#5E5C5C]'}`}>
                  {event.text}
                </p>
              </div>

              <div className="flex items-center gap-2">
                 <div className={`w-1.5 h-1.5 rounded-full ${event.type === 'important' ? 'bg-[#D48D8D]' : 'bg-[#8CA6B3]'}`} />
                 <button 
                   onClick={() => onDelete(event.id)}
                   className="opacity-0 group-hover:opacity-100 p-1 hover:bg-[#FCECEC] hover:text-[#D48D8D] rounded-lg transition-all text-[#B8B6AF]"
                 >
                   <X size={14} />
                 </button>
              </div>
            </div>
          ))
        )}
      </div>

      <form onSubmit={handleSubmit} className="mt-3 pt-3 border-t border-[#EFECE5] flex-shrink-0">
        <div className="flex gap-2 items-center bg-white p-1.5 rounded-2xl shadow-sm border border-[#EFECE5] focus-within:border-[#D8D3C8] transition-colors">
          <input 
            ref={inputRef}
            type="text" 
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Add task..." 
            className="flex-1 bg-transparent px-3 py-1 outline-none text-xs text-[#5E5C5C] placeholder-[#B8B6AF]"
          />
          
          <div className="flex bg-[#F5F2EB] rounded-xl p-0.5 scale-90">
             <button 
               type="button"
               onClick={() => setInputType('normal')}
               className={`p-1.5 rounded-lg transition-all ${inputType === 'normal' ? 'bg-white shadow-sm text-[#8CA6B3]' : 'text-[#B8B6AF]'}`}
             >
               <div className="w-1.5 h-1.5 rounded-full bg-[#8CA6B3]" />
             </button>
             <button 
               type="button"
               onClick={() => setInputType('important')}
               className={`p-1.5 rounded-lg transition-all ${inputType === 'important' ? 'bg-white shadow-sm text-[#D48D8D]' : 'text-[#B8B6AF]'}`}
             >
               <div className="w-1.5 h-1.5 rounded-full bg-[#D48D8D]" />
             </button>
          </div>

          <button 
            type="submit"
            className="p-1.5 bg-[#5E5C5C] text-white rounded-xl hover:bg-[#4A4848] transition-colors shadow-sm"
          >
            <Plus size={14} />
          </button>
        </div>
      </form>
    </div>
  );
}
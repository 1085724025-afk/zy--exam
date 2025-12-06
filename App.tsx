import React, { useState, useEffect } from 'react';
import { BookOpen, CheckSquare, List, Award, AlertCircle, Trash2 } from 'lucide-react';
import Quiz from './components/Quiz';
import { singleChoiceQuestions, multipleChoiceQuestions, allQuestions } from './questions';

type View = 'home' | 'quiz-single' | 'quiz-multiple' | 'quiz-all' | 'quiz-mistakes';

const MISTAKES_STORAGE_KEY = 'public_management_mistakes';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>('home');
  const [mistakeIds, setMistakeIds] = useState<number[]>([]);

  // Load mistakes from local storage whenever we are on the home screen
  useEffect(() => {
    if (currentView === 'home') {
      try {
        const stored = localStorage.getItem(MISTAKES_STORAGE_KEY);
        if (stored) {
          setMistakeIds(JSON.parse(stored));
        } else {
          setMistakeIds([]);
        }
      } catch (e) {
        console.error("Failed to parse mistakes or access storage", e);
        setMistakeIds([]);
      }
    }
  }, [currentView]);

  const handleClearData = () => {
      if (window.confirm('确定要清除所有数据吗？这将删除所有错题记录和考试进度。此操作无法撤销。')) {
          try {
            // Remove specific keys first to be sure
            localStorage.removeItem(MISTAKES_STORAGE_KEY);
            // Attempt to clear everything
            localStorage.clear();
            
            setMistakeIds([]);
            // Force reload to ensure a completely fresh state
            window.location.reload();
          } catch (e) {
            console.error("Failed to clear data", e);
            alert("清除数据失败，可能是因为浏览器限制。请尝试手动清除浏览器缓存。");
          }
      }
  };

  const renderHome = () => (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 flex flex-col items-center justify-center p-6">
      <div className="text-center mb-12 max-w-2xl animate-fade-in-up">
        <div className="inline-flex items-center justify-center p-4 bg-white rounded-2xl mb-6 shadow-md shadow-blue-100 ring-1 ring-blue-50">
            <BookOpen className="w-10 h-10 text-blue-600" />
        </div>
        <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-4 tracking-tight">
          公共管理学<span className="text-blue-600">考试题库</span>
        </h1>
        <p className="text-lg text-gray-600 leading-relaxed">
          全真模拟练习平台，支持断点续传。<br className="hidden md:block"/>
          实时反馈，错题自动收录，助你高效备考。
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 w-full max-w-6xl mb-12">
        {/* Single Choice Card */}
        <button 
          onClick={() => setCurrentView('quiz-single')}
          className="group relative bg-white rounded-3xl p-6 shadow-sm hover:shadow-xl border border-gray-100 transition-all duration-300 flex flex-col items-center text-center hover:-translate-y-1 overflow-hidden"
        >
          <div className="absolute top-0 left-0 w-full h-1 bg-blue-500 origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300"></div>
          <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center mb-4 group-hover:bg-blue-100 transition-colors">
            <CheckSquare className="w-7 h-7 text-blue-600" />
          </div>
          <h3 className="text-lg font-bold text-gray-800 mb-2">单项选择题</h3>
          <p className="text-sm text-gray-500 mb-4 line-clamp-2">专注练习基础概念与定义，快速掌握核心知识点。</p>
          <span className="mt-auto inline-flex items-center text-blue-600 font-semibold text-xs bg-blue-50 px-3 py-1.5 rounded-full group-hover:bg-blue-600 group-hover:text-white transition-all">
            开始练习 ({singleChoiceQuestions.length}题)
          </span>
        </button>

        {/* Multiple Choice Card */}
        <button 
          onClick={() => setCurrentView('quiz-multiple')}
          className="group relative bg-white rounded-3xl p-6 shadow-sm hover:shadow-xl border border-gray-100 transition-all duration-300 flex flex-col items-center text-center hover:-translate-y-1 overflow-hidden"
        >
          <div className="absolute top-0 left-0 w-full h-1 bg-purple-500 origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300"></div>
          <div className="w-14 h-14 bg-purple-50 rounded-2xl flex items-center justify-center mb-4 group-hover:bg-purple-100 transition-colors">
            <List className="w-7 h-7 text-purple-600" />
          </div>
          <h3 className="text-lg font-bold text-gray-800 mb-2">多项选择题</h3>
          <p className="text-sm text-gray-500 mb-4 line-clamp-2">挑战复杂概念辨析，提升综合理解与运用能力。</p>
          <span className="mt-auto inline-flex items-center text-purple-600 font-semibold text-xs bg-purple-50 px-3 py-1.5 rounded-full group-hover:bg-purple-600 group-hover:text-white transition-all">
            开始练习 ({multipleChoiceQuestions.length}题)
          </span>
        </button>

        {/* Full Exam Card */}
        <button 
          onClick={() => setCurrentView('quiz-all')}
          className="group relative bg-white rounded-3xl p-6 shadow-sm hover:shadow-xl border border-gray-100 transition-all duration-300 flex flex-col items-center text-center hover:-translate-y-1 overflow-hidden"
        >
          <div className="absolute top-0 left-0 w-full h-1 bg-green-500 origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300"></div>
          <div className="w-14 h-14 bg-green-50 rounded-2xl flex items-center justify-center mb-4 group-hover:bg-green-100 transition-colors">
            <Award className="w-7 h-7 text-green-600" />
          </div>
          <h3 className="text-lg font-bold text-gray-800 mb-2">全真模拟</h3>
          <p className="text-sm text-gray-500 mb-4 line-clamp-2">混合所有题型进行全面测试，模拟真实考试环境。</p>
          <span className="mt-auto inline-flex items-center text-green-600 font-semibold text-xs bg-green-50 px-3 py-1.5 rounded-full group-hover:bg-green-600 group-hover:text-white transition-all">
            开始全卷 ({allQuestions.length}题)
          </span>
        </button>

         {/* Mistakes Card */}
         <button 
          onClick={() => mistakeIds.length > 0 && setCurrentView('quiz-mistakes')}
          disabled={mistakeIds.length === 0}
          className={`group relative bg-white rounded-3xl p-6 shadow-sm border border-gray-100 transition-all duration-300 flex flex-col items-center text-center overflow-hidden ${mistakeIds.length > 0 ? 'hover:shadow-xl hover:-translate-y-1 cursor-pointer' : 'opacity-60 cursor-not-allowed grayscale'}`}
        >
          <div className="absolute top-0 left-0 w-full h-1 bg-orange-500 origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300"></div>
          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-4 transition-colors ${mistakeIds.length > 0 ? 'bg-orange-50 group-hover:bg-orange-100' : 'bg-gray-100'}`}>
            <AlertCircle className={`w-7 h-7 ${mistakeIds.length > 0 ? 'text-orange-600' : 'text-gray-400'}`} />
          </div>
          <h3 className="text-lg font-bold text-gray-800 mb-2">我的错题</h3>
          <p className="text-sm text-gray-500 mb-4 line-clamp-2">回顾历史错题，查漏补缺，巩固薄弱环节。</p>
          <span className={`mt-auto inline-flex items-center font-semibold text-xs px-3 py-1.5 rounded-full transition-all ${mistakeIds.length > 0 ? 'text-orange-600 bg-orange-50 group-hover:bg-orange-600 group-hover:text-white' : 'text-gray-400 bg-gray-100'}`}>
            {mistakeIds.length > 0 ? `复习错题 (${mistakeIds.length}题)` : '暂无错题'}
          </span>
        </button>
      </div>
      
      <footer className="w-full max-w-6xl flex justify-between items-center text-gray-400 text-sm border-t border-gray-200 pt-8">
        <p>© 2024 Exam Prep Platform. Pure Frontend Version.</p>
        <button 
            onClick={handleClearData}
            className="flex items-center gap-2 hover:text-red-500 transition-colors px-4 py-2 rounded-lg hover:bg-red-50"
            title="清除所有练习记录"
        >
            <Trash2 className="w-4 h-4" />
            清除数据
        </button>
      </footer>
    </div>
  );

  const getQuestions = () => {
    switch (currentView) {
      case 'quiz-single': return singleChoiceQuestions;
      case 'quiz-multiple': return multipleChoiceQuestions;
      case 'quiz-all': return allQuestions;
      case 'quiz-mistakes': 
        return allQuestions.filter(q => mistakeIds.includes(q.id));
      default: return [];
    }
  };

  const getSessionKey = () => {
      switch(currentView) {
          case 'quiz-single': return 'session_single';
          case 'quiz-multiple': return 'session_multiple';
          case 'quiz-all': return 'session_all';
          default: return undefined;
      }
  }

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      {currentView === 'home' ? (
        renderHome()
      ) : (
        <div className="container mx-auto px-4 py-8">
            <Quiz 
                questions={getQuestions()} 
                onExit={() => setCurrentView('home')} 
                isMistakeMode={currentView === 'quiz-mistakes'}
                sessionKey={getSessionKey()}
            />
        </div>
      )}
    </div>
  );
};

export default App;
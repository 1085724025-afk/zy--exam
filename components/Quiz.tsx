import React, { useState, useEffect } from 'react';
import { ArrowLeft, ArrowRight, LayoutGrid, X, CheckCircle, RotateCcw } from 'lucide-react';
import QuestionCard from './QuestionCard';
import { Question } from '../types';

interface QuizProps {
  questions: Question[];
  onExit: () => void;
  isMistakeMode?: boolean;
  sessionKey?: string; // Key for local storage persistence
}

const MISTAKES_STORAGE_KEY = 'public_management_mistakes';

const Quiz: React.FC<QuizProps> = ({ questions, onExit, isMistakeMode = false, sessionKey }) => {
  // Initialize state from localStorage if sessionKey is provided
  const [currentIndex, setCurrentIndex] = useState(() => {
    if (sessionKey) {
      try {
        const saved = localStorage.getItem(`${sessionKey}_index`);
        return saved ? parseInt(saved, 10) : 0;
      } catch (e) {
        console.warn("Failed to load index from storage", e);
        return 0;
      }
    }
    return 0;
  });

  const [history, setHistory] = useState<Record<number, string[]>>(() => {
    if (sessionKey) {
      try {
        const saved = localStorage.getItem(`${sessionKey}_history`);
        return saved ? JSON.parse(saved) : {};
      } catch (e) {
        console.warn("Failed to load history from storage", e);
        return {};
      }
    }
    return {};
  });

  const [submissionState, setSubmissionState] = useState<Record<number, boolean>>(() => {
    if (sessionKey) {
      try {
        const saved = localStorage.getItem(`${sessionKey}_submission`);
        return saved ? JSON.parse(saved) : {};
      } catch (e) {
        console.warn("Failed to load submission state from storage", e);
        return {};
      }
    }
    return {};
  });

  const [showGrid, setShowGrid] = useState(false);

  // Scroll to top when question changes
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [currentIndex]);

  // Persist state when it changes
  useEffect(() => {
    if (sessionKey) {
      try {
        localStorage.setItem(`${sessionKey}_index`, currentIndex.toString());
        localStorage.setItem(`${sessionKey}_history`, JSON.stringify(history));
        localStorage.setItem(`${sessionKey}_submission`, JSON.stringify(submissionState));
      } catch (e) {
        console.warn("Failed to save progress to storage", e);
      }
    }
  }, [currentIndex, history, submissionState, sessionKey]);

  const currentQuestion = questions[currentIndex];

  // Guard against empty question list
  if (!currentQuestion) {
     return (
         <div className="flex flex-col items-center justify-center min-h-[50vh] text-center p-6">
             <div className="bg-green-100 p-4 rounded-full mb-4">
                <CheckCircle className="w-12 h-12 text-green-600" />
             </div>
             <h2 className="text-2xl font-bold text-gray-800 mb-2">恭喜！</h2>
             <p className="text-gray-600 mb-8">你已经完成了所有的错题复习。</p>
             <button 
                 onClick={onExit}
                 className="px-8 py-3 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200"
             >
                 返回首页
             </button>
         </div>
     )
  }

  const currentAnswers = history[currentQuestion.id] || [];
  const isSubmitted = submissionState[currentQuestion.id] || false;

  const handleToggleOption = (label: string) => {
    if (currentQuestion.type === 'single') {
      setHistory(prev => ({
        ...prev,
        [currentQuestion.id]: [label]
      }));
    } else {
      const newAnswers = currentAnswers.includes(label)
        ? currentAnswers.filter(a => a !== label)
        : [...currentAnswers, label].sort();
      
      setHistory(prev => ({
        ...prev,
        [currentQuestion.id]: newAnswers
      }));
    }
  };

  const updateMistakes = (isCorrect: boolean, questionId: number) => {
      try {
          const stored = localStorage.getItem(MISTAKES_STORAGE_KEY);
          let mistakes: number[] = stored ? JSON.parse(stored) : [];
          
          if (isCorrect) {
              // If correct, remove from mistakes
              mistakes = mistakes.filter(id => id !== questionId);
          } else {
              // If wrong, add to mistakes if not already there
              if (!mistakes.includes(questionId)) {
                  mistakes.push(questionId);
              }
          }
          localStorage.setItem(MISTAKES_STORAGE_KEY, JSON.stringify(mistakes));
      } catch (e) {
          console.error("Error updating mistakes storage", e);
      }
  };

  const handleSubmit = () => {
    // Determine correctness
    const isCorrect = 
        currentAnswers.length === currentQuestion.answer.length && 
        currentAnswers.every(a => currentQuestion.answer.includes(a));

    // Update local storage for mistakes
    updateMistakes(isCorrect, currentQuestion.id);

    setSubmissionState(prev => ({
      ...prev,
      [currentQuestion.id]: true
    }));
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const handleRestart = () => {
    if (window.confirm('确定要重置当前练习进度吗？(不会删除错题集)')) {
        setCurrentIndex(0);
        setHistory({});
        setSubmissionState({});
        if (sessionKey) {
            try {
              localStorage.removeItem(`${sessionKey}_history`);
              localStorage.removeItem(`${sessionKey}_submission`);
              localStorage.setItem(`${sessionKey}_index`, '0');
            } catch (e) {
              console.warn("Failed to clear session storage", e);
            }
        }
    }
  };

  const jumpToQuestion = (index: number) => {
      setCurrentIndex(index);
      setShowGrid(false);
  };

  // Calculate stats
  const completedCount = Object.keys(submissionState).length;
  const correctCount = Object.keys(submissionState).filter(qId => {
    const q = questions.find(item => item.id === parseInt(qId));
    if (!q) return false;
    const userAns = history[q.id] || [];
    return userAns.length === q.answer.length && userAns.every(a => q.answer.includes(a));
  }).length;

  const getQuestionStatus = (question: Question) => {
      const isDone = submissionState[question.id];
      if (!isDone) return 'neutral';
      
      const userAns = history[question.id] || [];
      const isCorrect = userAns.length === question.answer.length && userAns.every(a => question.answer.includes(a));
      return isCorrect ? 'correct' : 'incorrect';
  };

  return (
    <div className="w-full max-w-4xl mx-auto relative pb-20">
      {/* Header / Navigation Bar */}
      <div className="flex flex-col md:flex-row items-center justify-between mb-6 gap-4 sticky top-0 bg-[#f8fafc] z-10 py-4 shadow-sm md:shadow-none md:static">
        <div className="flex w-full md:w-auto justify-between items-center">
            <button 
                onClick={onExit}
                className="flex items-center text-gray-600 hover:text-gray-900 font-medium transition-colors bg-white px-3 py-2 rounded-lg shadow-sm border border-gray-200 md:bg-transparent md:border-none md:shadow-none md:p-0"
            >
                <ArrowLeft className="w-4 h-4 mr-2" />
                {isMistakeMode ? '退出复习' : '返回首页'}
            </button>
            
            <button 
                onClick={handleRestart}
                className="md:hidden flex items-center text-gray-500 bg-white p-2 rounded-lg border border-gray-200 shadow-sm"
                title="重置进度"
            >
                <RotateCcw className="w-4 h-4" />
            </button>
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto justify-end">
             {/* Restart Button Desktop */}
            <button 
                onClick={handleRestart}
                className="hidden md:flex items-center justify-center w-10 h-10 bg-white rounded-full shadow-sm border border-gray-200 text-gray-500 hover:bg-gray-50 hover:text-blue-600 transition-colors mr-2"
                title="重置进度"
            >
                <RotateCcw className="w-4 h-4" />
            </button>

             {/* Jump to Grid Button */}
            <button 
                onClick={() => setShowGrid(true)}
                className="flex items-center justify-center w-10 h-10 bg-white rounded-full shadow-sm border border-gray-200 text-gray-600 hover:bg-gray-50 hover:text-blue-600 transition-colors"
                title="选题"
            >
                <LayoutGrid className="w-5 h-5" />
            </button>

            <div className="flex items-center bg-white px-4 py-2 rounded-full shadow-sm border border-gray-200 flex-1 md:flex-none justify-center">
                {isMistakeMode && (
                    <div className="flex items-center mr-3 pr-3 border-r border-gray-200 text-orange-600 font-medium whitespace-nowrap">
                        <span className="text-xs bg-orange-100 px-2 py-0.5 rounded">错题</span>
                    </div>
                )}
                <div className="flex items-baseline gap-1 mr-4">
                    <span className="text-sm text-gray-500">进度</span>
                    <span className="font-bold text-gray-800 text-lg">{currentIndex + 1}</span>
                    <span className="text-gray-400 text-sm font-normal">/ {questions.length}</span>
                </div>
                <div className="w-px h-4 bg-gray-300 mx-1"></div>
                <div className="flex items-baseline gap-1 ml-2">
                    <span className="text-sm text-gray-500">准确率</span>
                    <span className={`font-bold ${correctCount > 0 ? 'text-green-600' : 'text-gray-400'}`}>
                        {completedCount > 0 ? Math.round((correctCount / completedCount) * 100) : 0}%
                    </span>
                </div>
            </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-gray-200 h-1.5 rounded-full overflow-hidden mb-8 shadow-inner">
        <div 
            className={`h-full transition-all duration-300 ease-out ${isMistakeMode ? 'bg-orange-500' : 'bg-blue-600'}`}
            style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
        ></div>
      </div>

      {/* Question Card */}
      <div className="min-h-[400px]">
          <QuestionCard
            key={currentQuestion.id} // Important for forcing re-render on question change
            question={currentQuestion}
            userAnswers={currentAnswers}
            onToggleOption={handleToggleOption}
            isSubmitted={isSubmitted}
            onSubmit={handleSubmit}
          />
      </div>

      {/* Footer Navigation */}
      <div className="fixed bottom-0 left-0 w-full bg-white border-t border-gray-200 p-4 md:static md:bg-transparent md:border-none md:p-0 md:mt-8 z-20">
          <div className="max-w-4xl mx-auto flex justify-between items-center">
            <button
                onClick={handlePrev}
                disabled={currentIndex === 0}
                className={`flex items-center px-6 py-3 rounded-xl font-medium transition-all ${
                    currentIndex === 0 
                    ? 'text-gray-300 cursor-not-allowed' 
                    : 'text-gray-600 hover:bg-white hover:shadow-md bg-gray-50 md:bg-transparent'
                }`}
            >
                <ArrowLeft className="w-5 h-5 mr-2" />
                上一题
            </button>

            {isSubmitted ? (
                currentIndex < questions.length - 1 ? (
                    <button
                        onClick={handleNext}
                        className="flex items-center px-8 py-3 bg-gray-900 text-white rounded-xl font-medium hover:bg-gray-800 shadow-lg shadow-gray-200 transition-all hover:scale-105 active:scale-95"
                    >
                        下一题
                        <ArrowRight className="w-5 h-5 ml-2" />
                    </button>
                ) : (
                     <button
                     onClick={onExit}
                     className="flex items-center px-8 py-3 bg-green-600 text-white rounded-xl font-medium hover:bg-green-700 shadow-lg shadow-green-200 transition-all hover:scale-105 active:scale-95"
                    >
                     完成练习
                     <CheckCircle className="w-5 h-5 ml-2" />
                    </button>
                )
            ) : (
                <div className="w-24"></div> // Spacer to keep layout balanced
            )}
          </div>
      </div>

      {/* Question Grid Modal */}
      {showGrid && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm transition-opacity animate-fade-in">
              <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[85vh] flex flex-col shadow-2xl">
                  <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50 rounded-t-2xl">
                      <h3 className="text-lg font-bold text-gray-800">题目导航</h3>
                      <button onClick={() => setShowGrid(false)} className="p-2 hover:bg-gray-200 rounded-full text-gray-500 transition-colors">
                          <X className="w-5 h-5" />
                      </button>
                  </div>
                  <div className="p-6 overflow-y-auto">
                      <div className="grid grid-cols-5 sm:grid-cols-6 md:grid-cols-8 gap-3">
                          {questions.map((q, idx) => {
                              const status = getQuestionStatus(q);
                              let btnClass = "h-10 w-10 rounded-lg text-sm font-medium flex items-center justify-center transition-all duration-200 ";
                              
                              if (currentIndex === idx) {
                                  btnClass += "ring-2 ring-offset-2 ring-blue-500 bg-blue-600 text-white font-bold transform scale-110";
                              } else if (status === 'correct') {
                                  btnClass += "bg-green-100 text-green-700 border border-green-200 hover:bg-green-200";
                              } else if (status === 'incorrect') {
                                  btnClass += "bg-red-100 text-red-700 border border-red-200 hover:bg-red-200";
                              } else {
                                  btnClass += "bg-gray-50 text-gray-600 border border-gray-200 hover:bg-gray-100 hover:border-blue-300";
                              }

                              return (
                                  <button
                                      key={q.id}
                                      onClick={() => jumpToQuestion(idx)}
                                      className={btnClass}
                                  >
                                      {idx + 1}
                                  </button>
                              );
                          })}
                      </div>
                  </div>
                  <div className="p-4 border-t border-gray-100 bg-gray-50 rounded-b-2xl flex flex-wrap gap-4 text-xs text-gray-500 justify-center">
                      <div className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-blue-600"></span>当前</div>
                      <div className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-gray-200 border border-gray-300"></span>未答</div>
                      <div className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-green-100 border border-green-200"></span>正确</div>
                      <div className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-red-100 border border-red-200"></span>错误</div>
                  </div>
              </div>
          </div>
      )}

    </div>
  );
};

export default Quiz;
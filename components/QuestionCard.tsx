import React from 'react';
import { CheckCircle, XCircle } from 'lucide-react';
import { Question } from '../types';

interface QuestionCardProps {
  question: Question;
  userAnswers: string[]; // Current selected answers for this question
  onToggleOption: (optionLabel: string) => void;
  isSubmitted: boolean;
  onSubmit: () => void;
}

const QuestionCard: React.FC<QuestionCardProps> = ({
  question,
  userAnswers,
  onToggleOption,
  isSubmitted,
  onSubmit,
}) => {
  const isMultiple = question.type === 'multiple';

  // Helper to determine style of an option
  const getOptionStyle = (label: string) => {
    const isSelected = userAnswers.includes(label);
    const isCorrect = question.answer.includes(label);
    
    let baseClasses = "flex items-start w-full p-4 border-2 rounded-xl transition-all duration-200 text-left hover:bg-gray-50 ";
    
    if (isSubmitted) {
      // Logic for showing results
      if (isCorrect) {
        // Correct option
        return baseClasses + "border-green-500 bg-green-50 text-green-800";
      }
      if (isSelected && !isCorrect) {
        // User selected wrong option
        return baseClasses + "border-red-500 bg-red-50 text-red-800";
      }
      // Unselected correct options
      if (!isSelected && isCorrect) {
         return baseClasses + "border-green-500 border-dashed text-green-700 opacity-75";
      }
      return baseClasses + "border-gray-200 opacity-50";
    } else {
      // Interactive state
      if (isSelected) {
        return baseClasses + "border-blue-500 bg-blue-50 text-blue-800 shadow-sm ring-1 ring-blue-500";
      }
      return baseClasses + "border-gray-200 hover:border-blue-300";
    }
  };

  const isCorrect = 
    isSubmitted && 
    userAnswers.length === question.answer.length && 
    userAnswers.every(a => question.answer.includes(a));

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8 max-w-3xl mx-auto mb-6 animate-[fadeIn_0.4s_ease-out]">
      <div className="flex items-center gap-3 mb-6">
        <span className={`px-3 py-1 rounded-full text-xs font-semibold tracking-wide uppercase ${
            isMultiple ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'
        }`}>
            {isMultiple ? '多项选择题' : '单项选择题'}
        </span>
        <span className="text-gray-400 text-sm font-medium">Question {question.id}</span>
      </div>

      <h2 className="text-xl md:text-2xl font-bold text-gray-800 mb-8 leading-relaxed">
        {question.question}
        {isMultiple && !isSubmitted && (
            <span className="ml-2 text-sm font-normal text-gray-500">(请选择所有正确选项)</span>
        )}
      </h2>

      <div className="space-y-3">
        {question.options.map((option) => (
          <button
            key={option.label}
            onClick={() => !isSubmitted && onToggleOption(option.label)}
            disabled={isSubmitted}
            className={getOptionStyle(option.label)}
          >
            <div className={`flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-full mr-4 border transition-colors ${
                userAnswers.includes(option.label) 
                ? (isSubmitted 
                    ? (question.answer.includes(option.label) ? 'bg-green-500 border-green-500 text-white' : 'bg-red-500 border-red-500 text-white') 
                    : 'bg-blue-600 border-blue-600 text-white')
                : (isSubmitted && question.answer.includes(option.label) ? 'bg-green-500 border-green-500 text-white' : 'bg-white border-gray-300 text-gray-500')
            }`}>
              {option.label}
            </div>
            <span className="pt-1 font-medium">{option.text}</span>
          </button>
        ))}
      </div>

      {/* Action Footer */}
      {!isSubmitted && (
          <div className="mt-8 flex justify-end">
              <button
                onClick={onSubmit}
                disabled={userAnswers.length === 0}
                className={`px-8 py-3 rounded-lg font-semibold transition-colors shadow-lg ${
                    userAnswers.length > 0 
                    ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-blue-200' 
                    : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                }`}
              >
                确认答案
              </button>
          </div>
      )}

      {/* Result Footer */}
      {isSubmitted && (
          <div className={`mt-8 p-4 rounded-xl flex items-start gap-3 animate-[slideUp_0.3s_ease-out] ${
              isCorrect ? 'bg-green-50 text-green-900' : 'bg-red-50 text-red-900'
          }`}>
              {isCorrect ? <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0" /> : <XCircle className="w-6 h-6 text-red-600 flex-shrink-0" />}
              <div>
                  <p className="font-bold text-lg mb-1">{isCorrect ? '回答正确!' : '回答错误'}</p>
                  <p className="opacity-90">
                      正确答案是: <span className="font-bold">{question.answer.join(', ')}</span>
                  </p>
              </div>
          </div>
      )}
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes slideUp {
            from { opacity: 0; transform: translateY(10px); }
            to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
};

export default QuestionCard;
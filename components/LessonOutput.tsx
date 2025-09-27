import React, { useState, useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { ClipboardIcon, CheckIcon, AlertTriangleIcon, SparklesIcon } from './Icons';

interface LessonOutputProps {
  lessonPlan: string;
  isLoading: boolean;
  error: string | null;
}

const LessonOutput: React.FC<LessonOutputProps> = ({ lessonPlan, isLoading, error }) => {
  const [hasCopied, setHasCopied] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (lessonPlan) {
      setHasCopied(false);
    }
  }, [lessonPlan]);

  const handleCopy = () => {
    if (contentRef.current) {
        const plainText = contentRef.current.innerText;
        navigator.clipboard.writeText(plainText).then(() => {
            setHasCopied(true);
            setTimeout(() => setHasCopied(false), 2000);
        });
    }
  };

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="flex flex-col items-center justify-center text-center h-full min-h-[500px]">
          <SparklesIcon className="w-16 h-16 text-indigo-400 animate-pulse" />
          <h3 className="mt-4 text-xl font-display font-semibold text-slate-700">Architecting your lesson...</h3>
          <p className="mt-1 text-slate-500">The AI is creatively designing your materials. Please wait a moment.</p>
        </div>
      );
    }

    if (error) {
      return (
        <div className="flex flex-col items-center justify-center text-center h-full min-h-[500px] bg-red-50 border border-red-200 rounded-lg p-6">
          <AlertTriangleIcon className="w-12 h-12 text-red-500" />
          <h3 className="mt-4 text-xl font-display font-semibold text-red-800">An Error Occurred</h3>
          <p className="mt-1 text-red-700">{error}</p>
        </div>
      );
    }
    
    if (!lessonPlan) {
         return (
            <div className="flex flex-col items-center justify-center text-center h-full min-h-[500px] border-2 border-dashed border-slate-300 rounded-lg p-6">
                <div className="bg-slate-200 p-4 rounded-full">
                    <SparklesIcon className="w-12 h-12 text-slate-500" />
                </div>
                <h3 className="mt-4 text-2xl font-display font-semibold text-slate-800">Your generated materials will appear here</h3>
                <p className="mt-1 text-slate-500 max-w-md">Select tasks, provide a word list, configure the details, and let the AI build your lesson!</p>
            </div>
        );
    }

    const sections = lessonPlan.split(/---/g).filter(s => s.trim());

    return (
        <div ref={contentRef}>
          {sections.map((section, index) => (
              <div 
                key={index} 
                className="prose prose-slate max-w-none prose-h2:font-display prose-h2:text-2xl prose-h2:border-b prose-h2:border-slate-200 prose-h2:pb-2 prose-h3:font-display prose-h3:font-semibold prose-h3:text-indigo-700 prose-p:my-2 prose-li:my-1 prose-table:my-4 prose-th:p-2 prose-th:border prose-th:border-slate-300 prose-th:bg-slate-50 prose-td:p-2 prose-td:border prose-td:border-slate-200 mb-8 last:mb-0"
              >
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{section}</ReactMarkdown>
              </div>
          ))}
        </div>
    );
  };

  return (
    <div className="relative bg-white p-6 sm:p-8 rounded-2xl shadow-lg border border-slate-200">
        {lessonPlan && !isLoading && !error && (
            <button 
                onClick={handleCopy}
                aria-label="Copy lesson plan to clipboard"
                className="absolute top-4 right-4 bg-slate-100 hover:bg-slate-200 text-slate-600 font-medium py-1.5 px-3 rounded-lg text-sm flex items-center gap-2 transition-colors z-10"
            >
                {hasCopied ? <CheckIcon className="w-4 h-4 text-green-600" /> : <ClipboardIcon className="w-4 h-4" />}
                {hasCopied ? 'Copied!' : 'Copy'}
            </button>
        )}
      {renderContent()}
    </div>
  );
};

export default LessonOutput;
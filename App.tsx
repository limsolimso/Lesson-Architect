
import React, { useState, useCallback } from 'react';
import { LessonFormData, Task } from './types';
import { generateLessonPlan } from './services/geminiService';
import LessonForm from './components/LessonForm';
import LessonOutput from './components/LessonOutput';
import { SparklesIcon } from './components/Icons';
import mammoth from 'mammoth';
import * as pdfjsLib from 'pdfjs-dist';
import Papa from 'papaparse';

// @ts-ignore
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://esm.sh/pdfjs-dist@4.4.168/build/pdf.worker.js`;

const readFileContent = async (file: File): Promise<string> => {
  const extension = file.name.split('.').pop()?.toLowerCase();

  if (extension === 'txt' || file.type === 'text/plain') {
    return file.text();
  }

  if (extension === 'csv' || file.type === 'text/csv') {
    return new Promise((resolve, reject) => {
      Papa.parse(file, {
        complete: (results) => {
          const text = results.data.map((row: any) => row.join(' ')).join('\n');
          resolve(text);
        },
        error: (error) => reject(error),
      });
    });
  }

  if (extension === 'docx') {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = async () => {
        try {
          const result = await mammoth.extractRawText({ arrayBuffer: reader.result as ArrayBuffer });
          resolve(result.value);
        } catch (error) {
          reject(error);
        }
      };
      reader.onerror = (error) => reject(error);
      reader.readAsArrayBuffer(file);
    });
  }

  if (extension === 'pdf') {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = async () => {
        try {
          const loadingTask = pdfjsLib.getDocument({ data: reader.result as ArrayBuffer });
          const pdf = await loadingTask.promise;
          let text = '';
          for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const textContent = await page.getTextContent();
            // @ts-ignore
            text += textContent.items.map((item) => item.str).join(' ');
            text += '\n';
          }
          resolve(text);
        } catch (error) {
          reject(error);
        }
      };
      reader.onerror = (error) => reject(error);
      reader.readAsArrayBuffer(file);
    });
  }
  
  return Promise.reject(new Error('Unsupported file type. Please use .txt, .csv, .docx, or .pdf files.'));
};


const App: React.FC = () => {
  const [formData, setFormData] = useState<LessonFormData>({
    targetSkillFocus: 'Mixed',
    specificLearningGoal: 'Students will be able to make polite requests using "Would you mind -ing".',
    contextTopic: 'Travel & Leisure',
    studentLevel: 'Level 3 (Intermediate)',
    activityStyle: 'Role-play',
    vocabularyList: '',
    sourceText: '',
    tasks: ['Full Lesson Procedure Design', 'Rich Worksheet & Activity Draft Design'],
  });

  const [generatedLesson, setGeneratedLesson] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleFormChange = useCallback((e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  }, []);
  
  const handleFileChange = useCallback(async (file: File | null) => {
    if (file) {
      try {
        const text = await readFileContent(file);
        setFormData(prev => ({ ...prev, vocabularyList: text }));
      } catch (error: any) {
        alert(error.message || 'Failed to read file.');
      }
    }
  }, []);

  const handleSourceFileChange = useCallback(async (file: File | null) => {
    if (file) {
       try {
        const text = await readFileContent(file);
        setFormData(prev => ({ ...prev, sourceText: text }));
      } catch (error: any) {
        alert(error.message || 'Failed to read file.');
      }
    }
  }, []);

  const handleTaskChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const { value, checked } = e.target as { value: Task; checked: boolean };
    setFormData(prev => {
        if (checked) {
            const taskOrder: Task[] = ['Full Lesson Procedure Design', 'Rich Worksheet & Activity Draft Design', 'Authentic Reading/Listening Comprehension Questions', 'Detailed Assessment Rubric Design'];
            const newTasks = [...prev.tasks, value].sort((a, b) => taskOrder.indexOf(a) - taskOrder.indexOf(b));
            return { ...prev, tasks: newTasks };
        } else {
            return { ...prev, tasks: prev.tasks.filter(t => t !== value) };
        }
    });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.tasks.length === 0) {
        return;
    }

    setIsLoading(true);
    setError(null);
    setGeneratedLesson('');

    try {
      const lessonPlan = await generateLessonPlan(formData);
      setGeneratedLesson(lessonPlan);
    } catch (err) {
      setError('Failed to generate lesson plan. Please check your API key and try again.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 font-sans text-slate-800">
      <main className="container mx-auto px-4 py-8 md:py-12">
        <header className="text-center mb-10">
          <h1 className="text-4xl md:text-5xl font-display font-bold text-slate-900">
            ✨ EFL Lesson Designer, the Aide of Expert English Teachers ✨
          </h1>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-4">
            <div className="sticky top-8 bg-white p-6 rounded-2xl shadow-lg border border-slate-200">
              <div className="flex items-center gap-3 mb-6">
                <div className="bg-indigo-100 p-2 rounded-full">
                  <SparklesIcon className="w-6 h-6 text-indigo-600" />
                </div>
                <h2 className="text-2xl font-display font-semibold text-slate-800">Lesson Designer</h2>
              </div>
              <LessonForm 
                formData={formData} 
                onFormChange={handleFormChange}
                onTaskChange={handleTaskChange}
                onFileChange={handleFileChange}
                onSourceFileChange={handleSourceFileChange}
                onSubmit={handleSubmit}
                isLoading={isLoading} 
              />
            </div>
          </div>

          <div className="lg:col-span-8">
             <LessonOutput 
                lessonPlan={generatedLesson}
                isLoading={isLoading}
                error={error}
             />
          </div>
        </div>
        
        <footer className="text-center mt-12 text-slate-500 text-sm">
            <p>&copy; 2024 EFL Lesson Designer. Powered by Gemini API.</p>
        </footer>
      </main>
    </div>
  );
};

export default App;

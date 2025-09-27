
import React, { useRef, useState } from 'react';
import { LessonFormData, Task } from '../types';
import { LoadingSpinnerIcon, UploadCloudIcon } from './Icons';

interface LessonFormProps {
  formData: LessonFormData;
  onFormChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => void;
  onTaskChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onFileChange: (file: File | null) => void;
  onSourceFileChange: (file: File | null) => void;
  onSubmit: (e: React.FormEvent) => void;
  isLoading: boolean;
}

const tasks: Task[] = ['Full Lesson Procedure Design', 'Rich Worksheet & Activity Draft Design', 'Authentic Reading/Listening Comprehension Questions', 'Detailed Assessment Rubric Design'];
const contextTopics: LessonFormData['contextTopic'][] = ['Culture & Traditions', 'Travel & Leisure', 'Global Citizenship', 'Daily Life & Hobbies', 'Health & Wellness', 'Technology & Media', 'Science & Nature', 'Future & Career'];

const FormField: React.FC<{ label: string; children: React.ReactNode; subLabel?: string }> = ({ label, children, subLabel }) => (
  <div>
    <label className="block text-sm font-medium text-slate-700 mb-1">{label}</label>
    {subLabel && <p className="text-xs text-slate-500 -mt-1 mb-1.5">{subLabel}</p>}
    {children}
  </div>
);

const StyledSelect: React.FC<React.SelectHTMLAttributes<HTMLSelectElement>> = (props) => (
  <select {...props} className="block w-full px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" />
);

const StyledInput: React.FC<React.InputHTMLAttributes<HTMLInputElement>> = (props) => (
  <input {...props} className="block w-full px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" />
);

const StyledTextarea: React.FC<React.TextareaHTMLAttributes<HTMLTextAreaElement>> = (props) => (
  <textarea {...props} className="block w-full px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" />
);


const LessonForm: React.FC<LessonFormProps> = ({ formData, onFormChange, onTaskChange, onFileChange, onSourceFileChange, onSubmit, isLoading }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const sourceFileInputRef = useRef<HTMLInputElement>(null);
  const [isVocabDragging, setIsVocabDragging] = useState(false);
  const [isSourceDragging, setIsSourceDragging] = useState(false);
  
  const handleFileButtonClick = () => fileInputRef.current?.click();
  const handleSourceFileButtonClick = () => sourceFileInputRef.current?.click();

  const handleDragEvents = (e: React.DragEvent<HTMLDivElement>, zone: 'vocab' | 'source') => {
    e.preventDefault();
    e.stopPropagation();
    const setter = zone === 'vocab' ? setIsVocabDragging : setIsSourceDragging;
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setter(true);
    } else if (e.type === 'dragleave') {
      setter(false);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>, zone: 'vocab' | 'source') => {
    handleDragEvents(e, zone);
    const setter = zone === 'vocab' ? setIsVocabDragging : setIsSourceDragging;
    setter(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (zone === 'vocab') {
        onFileChange(file);
      } else {
        onSourceFileChange(file);
      }
    }
  };

  const showVocabularyList = formData.tasks.includes('Full Lesson Procedure Design') || formData.tasks.includes('Rich Worksheet & Activity Draft Design');
  const showSourceText = formData.tasks.includes('Authentic Reading/Listening Comprehension Questions');
  
  const vocabSectionNumber = 2;
  const sourceTextSectionNumber = showVocabularyList ? 3 : 2;
  const coreDetailsSectionNumber = (showVocabularyList ? 1 : 0) + (showSourceText ? 1 : 0) + 2;

  const dropZoneClasses = (isDragging: boolean) => 
    `p-4 border-2 border-dashed rounded-lg transition-colors ${isDragging ? 'border-indigo-500 bg-indigo-50' : 'border-slate-300'}`;

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <FormField label="1. Select Tasks to Generate">
        <div className="space-y-2 mt-2">
            {tasks.map(task => (
                <label key={task} className="flex items-center cursor-pointer">
                    <input
                        type="checkbox"
                        name="tasks"
                        value={task}
                        checked={formData.tasks.includes(task)}
                        onChange={onTaskChange}
                        className="h-4 w-4 rounded border-slate-400 text-indigo-600 focus:ring-indigo-500"
                    />
                    <span className="ml-3 text-sm text-slate-800">{task}</span>
                </label>
            ))}
        </div>
      </FormField>

      {showVocabularyList && (
        <div 
          className="space-y-4 pt-5 border-t border-slate-200"
          onDragEnter={(e) => handleDragEvents(e, 'vocab')}
        >
          <h3 className="text-base font-semibold text-slate-800 -mb-1">{vocabSectionNumber}. Provide Vocabulary List</h3>
          <div 
              className={dropZoneClasses(isVocabDragging)}
              onDragOver={(e) => handleDragEvents(e, 'vocab')}
              onDragLeave={(e) => handleDragEvents(e, 'vocab')}
              onDrop={(e) => handleDrop(e, 'vocab')}
          >
            <FormField label="Paste a word list (optional)">
                <StyledTextarea 
                    name="vocabularyList" 
                    value={formData.vocabularyList} 
                    onChange={onFormChange}
                    rows={4}
                    placeholder="e.g., apple, banana, curious, delicious. Leave blank for AI to generate a list."
                />
            </FormField>
            <div className="relative my-4">
                <div className="absolute inset-0 flex items-center" aria-hidden="true"><div className="w-full border-t border-slate-300" /></div>
                <div className="relative flex justify-center"><span className="bg-white px-2 text-sm text-slate-500">Or Drag & Drop / Upload</span></div>
            </div>
            <div>
                <input type="file" ref={fileInputRef} className="hidden" accept=".txt,.csv,.docx,.pdf" onChange={(e) => onFileChange(e.target.files ? e.target.files[0] : null)} />
                <button type="button" onClick={handleFileButtonClick} className="w-full flex items-center justify-center gap-2 px-4 py-2 border border-slate-300 rounded-md shadow-sm text-sm font-medium text-slate-700 bg-white hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">
                    <UploadCloudIcon className="w-5 h-5 text-slate-500" />
                    <span>Upload Vocabulary File</span>
                </button>
                <p className="text-xs text-slate-500 text-center mt-2">Supports .txt, .csv, .docx, .pdf</p>
            </div>
          </div>
        </div>
      )}

      {showSourceText && (
        <div 
          className="space-y-4 pt-5 border-t border-slate-200"
          onDragEnter={(e) => handleDragEvents(e, 'source')}
        >
            <h3 className="text-base font-semibold text-slate-800 -mb-1">{sourceTextSectionNumber}. Provide Source Text</h3>
            <div
              className={dropZoneClasses(isSourceDragging)}
              onDragOver={(e) => handleDragEvents(e, 'source')}
              onDragLeave={(e) => handleDragEvents(e, 'source')}
              onDrop={(e) => handleDrop(e, 'source')}
            >
              <FormField label="Paste text or script (optional)">
                  <StyledTextarea 
                      name="sourceText" 
                      value={formData.sourceText} 
                      onChange={onFormChange}
                      rows={5}
                      placeholder="Paste the full English text here. Leave blank for AI to generate a text."
                  />
              </FormField>
              <div className="relative my-4">
                  <div className="absolute inset-0 flex items-center" aria-hidden="true"><div className="w-full border-t border-slate-300" /></div>
                  <div className="relative flex justify-center"><span className="bg-white px-2 text-sm text-slate-500">Or Drag & Drop / Upload</span></div>
              </div>
              <div>
                  <input type="file" ref={sourceFileInputRef} className="hidden" accept=".txt,.csv,.docx,.pdf" onChange={(e) => onSourceFileChange(e.target.files ? e.target.files[0] : null)} />
                  <button type="button" onClick={handleSourceFileButtonClick} className="w-full flex items-center justify-center gap-2 px-4 py-2 border border-slate-300 rounded-md shadow-sm text-sm font-medium text-slate-700 bg-white hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">
                      <UploadCloudIcon className="w-5 h-5 text-slate-500" />
                      <span>Upload Source Text File</span>
                  </button>
                  <p className="text-xs text-slate-500 text-center mt-2">Supports .txt, .csv, .docx, .pdf</p>
              </div>
            </div>
        </div>
      )}

      <div className="space-y-4 pt-5 border-t border-slate-200">
        <h3 className="text-base font-semibold text-slate-800 -mb-1">{coreDetailsSectionNumber}. Set Lesson Core Details</h3>
        <FormField label="Target Skill Focus">
            <StyledSelect name="targetSkillFocus" value={formData.targetSkillFocus} onChange={onFormChange}>
                <option>Vocabulary</option>
                <option>Grammar</option>
                <option>Function/Dialogue</option>
                <option>Reading Comprehension</option>
                <option>Writing</option>
                <option>Speaking</option>
                <option>Mixed</option>
            </StyledSelect>
        </FormField>
        <FormField label="Specific Learning Goal (필수)">
          <StyledInput name="specificLearningGoal" value={formData.specificLearningGoal} onChange={onFormChange} />
        </FormField>
        <FormField label="Context/Topic" subLabel="Optional for Grammar/Vocab Focus">
            <StyledSelect name="contextTopic" value={formData.contextTopic} onChange={onFormChange}>
                {contextTopics.map(topic => <option key={topic}>{topic}</option>)}
            </StyledSelect>
        </FormField>
        <FormField label="Student Level (언어 능력 기준 5단계)">
          <StyledSelect name="studentLevel" value={formData.studentLevel} onChange={onFormChange}>
            <option>Level 1 (Beginner)</option>
            <option>Level 2 (Low Intermediate)</option>
            <option>Level 3 (Intermediate)</option>
            <option>Level 4 (High Intermediate)</option>
            <option>Level 5 (Advanced)</option>
          </StyledSelect>
        </FormField>
         <FormField label="Desired Activity Style/Pedagogy">
            <StyledSelect name="activityStyle" value={formData.activityStyle} onChange={onFormChange}>
                <option>Role-play</option>
                <option>Board game</option>
                <option>Creative writing</option>
                <option>Project-based Learning (PBL, e.g., vlog script, poster)</option>
                <option>Debate</option>
                <option>Quiz show</option>
                <option>Collaborative Group Work</option>
            </StyledSelect>
        </FormField>
      </div>

      <div className="pt-6">
        <button 
          type="submit" 
          disabled={isLoading || formData.tasks.length === 0}
          className="w-full flex justify-center items-center gap-2 py-3 px-4 border border-transparent rounded-lg shadow-sm text-base font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-indigo-300 disabled:cursor-not-allowed"
        >
          {isLoading ? <><LoadingSpinnerIcon className="w-5 h-5" /> Generating...</> : 'Generate Lesson Materials'}
        </button>
        {formData.tasks.length === 0 &&
            <p className="text-xs text-center text-amber-700 bg-amber-50 border border-amber-200 rounded-md p-2 mt-3">
                Please select at least one task.
            </p>
        }
      </div>
    </form>
  );
};

export default LessonForm;

export type TargetSkillFocus = 'Vocabulary' | 'Grammar' | 'Function/Dialogue' | 'Reading Comprehension' | 'Writing' | 'Speaking' | 'Mixed';
export type StudentLevel = 'Level 1 (Beginner)' | 'Level 2 (Low Intermediate)' | 'Level 3 (Intermediate)' | 'Level 4 (High Intermediate)' | 'Level 5 (Advanced)';
export type ContextTopic = 'Culture & Traditions' | 'Travel & Leisure' | 'Global Citizenship' | 'Daily Life & Hobbies' | 'Health & Wellness' | 'Technology & Media' | 'Science & Nature' | 'Future & Career';
export type ActivityStyle = 'Role-play' | 'Board game' | 'Creative writing' | 'Project-based Learning (PBL, e.g., vlog script, poster)' | 'Debate' | 'Quiz show' | 'Collaborative Group Work';
export type Task = 'Full Lesson Procedure Design' | 'Rich Worksheet & Activity Draft Design' | 'Authentic Reading/Listening Comprehension Questions' | 'Detailed Assessment Rubric Design';

export interface LessonFormData {
  targetSkillFocus: TargetSkillFocus;
  specificLearningGoal: string;
  contextTopic: ContextTopic;
  studentLevel: StudentLevel;
  activityStyle: ActivityStyle;
  vocabularyList: string;
  sourceText: string;
  tasks: Task[];
}

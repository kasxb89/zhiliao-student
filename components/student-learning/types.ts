export type SubjectId = 'chinese' | 'math' | 'english' | 'physics' | 'chemistry' | 'biology' | 'geography' | 'civics';
export type Grade = '小学' | '初中' | '高中';
export interface LessonStep { title: string; text: string; focus: string; question: string; answer: string; }
export interface Lesson {
  id: SubjectId; name: string; english: string; color: string; tint: string;
  grade: Grade; chapter: string; title: string; subtitle: string; question: string;
  tags: string[]; duration: string; sceneTitle: string; sceneHint: string;
  parameterLabel: string; parameterMin: number; parameterMax: number; parameterDefault: number; parameterUnit: string;
  steps: LessonStep[];
  quiz: { question: string; options: string[]; correct: number; explanation: string; };
  prompts: { question: string; answer: string; }[];
  takeaway: string;
}
export interface SceneProps { subject: SubjectId; step: number; parameter: number; playing: boolean; }

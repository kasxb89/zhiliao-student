import { DSL_VERSION, validateScene, validateStage } from '@openmaic/dsl';
import type { Scene, Stage } from '@openmaic/dsl';
import type { Lesson } from './types';

/** The student view consumes OpenMAIC's actual Scene/Action/Quiz contracts. */
export function buildClassroom(lesson: Lesson): { dslVersion: string; stage: Stage; scenes: Scene[] } {
  const stage: Stage = { id: `zhiliao-${lesson.id}`, name: lesson.title, description: lesson.question, createdAt: 1792598400000, updatedAt: 1792598400000, languageDirective: '简体中文，适龄、分步、启发式讲解。' };
  const scene: Scene = { id: `${stage.id}-guided`, stageId: stage.id, title: lesson.title, order: 0, type: 'quiz', actions: lesson.steps.map((s, i) => ({ id: `${lesson.id}-speech-${i}`, type: 'speech', text: `${s.title}。${s.text}`, speed: 0.9 })), content: { type: 'quiz', questions: [{ id: `${lesson.id}-check`, type: 'single', question: lesson.quiz.question, options: lesson.quiz.options.map((label, i) => ({ label, value: String(i) })), answer: [String(lesson.quiz.correct)], analysis: lesson.quiz.explanation, hasAnswer: true, points: 1 }] } };
  const stageCheck = validateStage(stage);
  const sceneCheck = validateScene(scene);
  if (!stageCheck.valid || !sceneCheck.valid) throw new Error(`OpenMAIC 场景校验失败：${JSON.stringify({stageCheck, sceneCheck})}`);
  return { dslVersion: DSL_VERSION, stage, scenes: [scene] };
}

import type { ResumeLecture } from '@/types/learningProgressCatalog';

export function getHomeLearningEntry(lectures: readonly ResumeLecture[], completed: Record<string, boolean>, lastVisited: string | null) {
  const started = Boolean(lastVisited || Object.values(completed).some(Boolean));
  const next = lectures.find(lecture => lecture.id === lastVisited && !completed[lecture.id]) || (started ? lectures.find(lecture => !completed[lecture.id]) : undefined);
  if (next) return { started: true, title: next.title, href: `/curriculum/${next.id}`, reason: '未完了の講義から続けられます。' };
  const first = lectures[0];
  return {
    started,
    title: started ? '学んだ内容を振り返る' : (first?.title ?? '東洋医学とは何か'),
    href: started ? '/learn' : (first ? `/curriculum/${first.id}` : '/learn'),
    reason: started ? '目次から復習するテーマを選べます。' : '東洋医学の範囲と学び方を知り、短い例から始めます。',
  };
}

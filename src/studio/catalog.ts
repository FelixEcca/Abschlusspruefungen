import { navigationData } from '@/content/navigations'
import { schoolforms } from '@/data/schoolforms'
import type { StudioBrief } from './draft'

export const studioCatalog = schoolforms.map(school => ({
  ...school,
  subjects: school.subjects.map(subject => ({
    ...subject,
    topics: Array.from(
      new Set(
        navigationData[subject.examId].topics
          .map(topic => topic.title.trim())
          .filter(Boolean),
      ),
    ),
  })),
}))

export type StudioSchool = (typeof studioCatalog)[number]

export function getStudioSubject(
  brief: Pick<StudioBrief, 'school' | 'subject'>,
) {
  return studioCatalog
    .find(school => school.shortName === brief.school)
    ?.subjects.find(subject => subject.examId === brief.subject)
}

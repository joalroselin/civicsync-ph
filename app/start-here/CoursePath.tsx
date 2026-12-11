import Link from "next/link";
import { COURSES, type CourseId } from "./curriculum";

export function CoursePath({ current }: { current: CourseId }) {
  return (
    <nav aria-label="Civics 101 learning path">
      <ol className="space-y-1">
        {COURSES.map((course, i) => (
          <li key={course.id}>
            <Link href={course.href} aria-current={course.id === current ? "page" : undefined} className={`flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 text-sm leading-snug ${course.id === current ? "bg-navy-ink/5 font-semibold text-navy-ink" : "text-gray-600 hover:bg-gray-100 hover:text-navy-ink"}`}>
              <span aria-hidden="true" className="text-xs tabular-nums">{i + 1}</span>{course.title}
            </Link>
          </li>
        ))}
      </ol>
    </nav>
  );
}

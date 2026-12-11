import type { Metadata } from "next";
import { LessonFrame } from "../LessonFrame";
import { ParticipationLesson } from "./ParticipationLesson";

export const metadata: Metadata = {
  title: "Have your say · Civics 101",
  description: "Turn a concern into a clear question. Find a source, check the recipient, and prepare a draft you can choose to send yourself.",
};

export default function ParticipationPage() {
  return <LessonFrame title="Have your say"><ParticipationLesson /></LessonFrame>;
}

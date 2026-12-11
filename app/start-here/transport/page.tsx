import type { Metadata } from "next";
import { TransportLesson } from "./TransportLesson";
import { LessonFrame } from "../LessonFrame";
import { transportRecord } from "../lessonRecord";

export const metadata: Metadata = {
  title: "Walk through a real transport bill",
  description: "Practise reading HB 11345, a commuter-rights proposal. Check its filed text, compare dates, and use an official provision to check a claim.",
};

export default function TransportLessonPage() {
  return (
    <LessonFrame title="Walk through a real bill">
      <TransportLesson record={transportRecord()} />
    </LessonFrame>
  );
}

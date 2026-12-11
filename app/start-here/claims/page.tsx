import type { Metadata } from "next";
import { LessonFrame } from "../LessonFrame";
import { transportRecord } from "../lessonRecord";
import { ClaimsLesson } from "./ClaimsLesson";

export const metadata: Metadata = {
  title: "Check a political claim · Civics 101",
  description: "Work through a practice post, find the records it would need, and try wording a claim that stays close to the evidence.",
};

export default function ClaimsPage() {
  return <LessonFrame title="Check a claim"><ClaimsLesson record={transportRecord()} /></LessonFrame>;
}

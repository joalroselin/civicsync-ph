import type { Metadata } from "next";
import { LessonFrame } from "../LessonFrame";
import { OfficeLesson } from "./OfficeLesson";

export const metadata: Metadata = {
  title: "Find the right office · Civics 101",
  description: "Practise telling a national law question, a public transport complaint, and a local road concern apart, then find a sensible place to begin.",
};

export default function OfficePage() {
  return <LessonFrame title="Find the right office"><OfficeLesson /></LessonFrame>;
}

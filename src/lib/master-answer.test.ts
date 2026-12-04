import { it, expect } from "vitest";
import { buildMessage } from "@openuidev/lang-core";
import { answerForHistory, sectionsOf, renderAnswer } from "./master-answer";

it("preserves every character across presentation, saved history and invalid layout choices", () => {
  const text = '네.\r\n\r\n### 핵심\n인용 "따옴표", $view, 🪵\n\n~~~text\n# 코드 안 제목\n~~~\n\n## 다음\n끝.\n';
  const sections = sectionsOf(text);
  expect(sections.length).toBe(3);
  expect(sections.join("")).toBe(text);
  for (const choice of [-1,1,99]) {
    const program = renderAnswer(sections,choice);
    expect(answerForHistory(program)).toBe(text);
    expect(answerForHistory(buildMessage({content:program,context:{view:"원문"},end:true}))).toBe(text);
  }
});

it("places the exercise after its source and keeps the form and draft notes out of answer history", () => {
  const sections = ["첫 부분.\n", "## 실험\n쉰 날과 배운 날을 기록해요.\n", "## 핵심\n그대로 남기는 문장."];
  const exercise = { section: 1, labels: ["쉰 날", "배운 날"] };
  const rendered = renderAnswer(sections, -1, exercise);
  expect(rendered).toContain("Markdown(part1), exercise, Markdown(part2)");
  const stored = buildMessage({content: rendered, context: {note0: "unsubmitted draft"}, end: true});
  expect(answerForHistory(stored)).toBe(sections.join(""));
});

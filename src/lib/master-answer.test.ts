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

import { expect, it } from "vitest";
import { exerciseForAnswer } from "./answer-exercise";

it("accepts only exercises backed by the answer and omits empty or unrelated forms", () => {
  const sections = ["휴식 뒤와 수업 뒤에 느낀 점을 적어보세요."];
  const plan = {section: 0, evidence: "느낀 점을 적어보세요", fields: [{label:"쉰 날", source:"휴식 뒤"}, {label:"배운 날", source:"수업 뒤"}]};
  expect(exerciseForAnswer(sections,plan)).toEqual({section:0, labels:["쉰 날","배운 날"]});
  for(const bad of [{...plan,section:1},{...plan,evidence:"새 주장"},{...plan,fields:[]},{...plan,fields:[{label:"점수",source:"성장 점수"}]}]) {
    expect(exerciseForAnswer(sections,bad)).toBeUndefined();
  }
});

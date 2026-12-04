import { z } from "zod/v4";

const proposal = z.object({
  section: z.number().int(),
  evidence: z.string(),
  fields: z.array(z.object({ label: z.string(), source: z.string() })).max(3),
});
export type Exercise = { section: number; labels: string[] };

export const exerciseSchema = z.toJSONSchema(proposal);

export function exerciseForAnswer(sections: string[], value: unknown): Exercise | undefined {
  const parsed = proposal.safeParse(value);
  if (!parsed.success) return;
  const { section, evidence, fields } = parsed.data;
  if (!evidence.trim() || !sections[section]?.includes(evidence) || !fields.length) return;
  const full = sections.join("");
  const labels = fields.map(field => field.label.trim());
  if (new Set(labels).size !== labels.length || labels.some(label => !label || label.length > 60 || /[\r\n]/.test(label))) return;
  if (fields.some(field => !field.source.trim() || !full.includes(field.source))) return;
  return { section, labels };
}

// UI code is fixed. Model output and user notes occupy only string/data slots.
export function exerciseLines({ labels }: Exercise): string[] {
  const vars = labels.map((_, i) => "$note" + i);
  const inputs = labels.map((label, i) => 'TextArea(' + vars[i] + ', ' + JSON.stringify(label) + ', "", 3)');
  const notes = labels.map((label, i) => '(@Trim(' + vars[i] + ') == "" ? "" : ' + JSON.stringify("\n\n" + label + "\n") + ' + ' + vars[i] + ')');
  return [
    ...vars.map(name => name + ' = ""'),
    'noteMessage = "내가 남긴 기록이야. 앞선 대화와 함께 읽고 이어서 답해줘." + ' + notes.join(' + '),
    'notesEmpty = ' + vars.map(name => '@Trim(' + name + ') == ""').join(' && '),
    'sendNotes = Button("이 기록으로 이어서 대화", @ToAssistant(noteMessage), "solid", null, "md", "arrow-right", notesEmpty)',
    'exercise = Card([Title("내 기록", "sm"), ' + inputs.join(', ') + ', sendNotes], "outline")',
  ];
}

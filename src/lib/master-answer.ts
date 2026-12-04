import { parseMessage } from "@openuidev/lang-core";

import { exerciseLines, type Exercise } from "./answer-exercise";

const firstLine = 'root = Col([viewSwitch, $view == "원문" ? Code(original, "markdown") : page])';

// Split only at existing headings; never split fenced code. Every byte belongs
// to one slice, including newlines and any leading or trailing whitespace.
export function sectionsOf(text: string): string[] {
  const starts = [0];
  let fence = "";
  for (const line of text.matchAll(/^.*$/gm)) {
    const marker = /^ {0,3}(`{3,}|~{3,})/.exec(line[0])?.[1];
    if (marker) {
      if (!fence) fence = marker;
      else if (marker.startsWith(fence) && line[0].trim() === marker) fence = "";
    } else if (!fence && line.index > 0 && /^#{1,6}\s/.test(line[0])) {
      starts.push(line.index);
    }
  }
  return starts.map((start, i) => text.slice(start, starts[i + 1]));
}

export function renderAnswer(sections: string[], highlight: number, exercise?: Exercise): string {
  const parts = sections.map((_, i) => "part" + i);
  const blocks = parts.map((part, i) => i === highlight ? "Card([Markdown(" + part + ')], "soft")' : "Markdown(" + part + ")");
  if (exercise) blocks.splice(exercise.section + 1, 0, "exercise");
  return [
    firstLine,
    '$view = "답변"',
    'viewSwitch = SegmentedControl($view, ["답변", "원문"])',
    'page = Col([' + blocks.join(", ") + '])',
    ...(exercise ? exerciseLines(exercise) : []),
    'original = @Join([' + parts.join(", ") + '], "")',
    ...sections.map((s, i) => parts[i] + ' = ' + JSON.stringify(s).replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029")),
  ].join("\n");
}

// New turns receive the author's exact previous answer, not its OpenUI layout.
export function answerForHistory(stored: string): string {
  const program = parseMessage(stored).content;
  if (!program.startsWith(firstLine + "\n")) return stored;
  const parts: string[] = [];
  const lines = program.split("\n");
  const start = lines.findIndex(line => line.startsWith("original = @Join(["));
  if (start < 0) return stored;
  for (const line of lines.slice(start + 1)) {
    const prefix = "part" + parts.length + " = ";
    if (!line.startsWith(prefix)) return stored;
    try {
      const text: unknown = JSON.parse(line.slice(prefix.length));
      if (typeof text !== "string") return stored;
      parts.push(text);
    } catch { return stored; }
  }
  return parts.length ? parts.join("") : stored;
}

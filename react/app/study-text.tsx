// Keep an Arabic phrase (including its vowel marks and internal spaces)
// together. Turkish punctuation and suffixes belong to the enclosing LTR text.
const arabicRun =
  /([\p{Script=Arabic}\u0640][\p{Script=Arabic}\p{Mark}\u0640]*(?:[ \t]+[\p{Script=Arabic}\u0640][\p{Script=Arabic}\p{Mark}\u0640]*)*)/u;

export function StudyText({ children }: { children: string }) {
  const parts = children.split(arabicRun);
  return parts.map((text, i) =>
    i % 2 === 1 ? (
      <bdi dir="rtl" lang="ar" key={i} className="inlineArabic">
        {text}
      </bdi>
    ) : (
      text
    ),
  );
}

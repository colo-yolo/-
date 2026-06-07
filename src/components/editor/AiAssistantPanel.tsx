import { generateLocalAiDraft } from "@/lib/ai";

interface AiAssistantPanelProps {
  prompt: string;
}

export function AiAssistantPanel({ prompt }: AiAssistantPanelProps) {
  const draft = generateLocalAiDraft(prompt);

  return (
    <section className="editor-panel">
      <h3>AI 辅助草案</h3>
      <p className="lead" style={{ fontSize: 14 }}>
        {draft.summary}
      </p>
      <div className="stack">
        {draft.storyboard.map((shot) => (
          <div className="stat" key={`${shot.startMs}-${shot.title}`}>
            <strong style={{ fontSize: 14 }}>{shot.title}</strong>
            <span>
              {shot.startMs / 1000}s-{shot.endMs / 1000}s · {shot.description}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}

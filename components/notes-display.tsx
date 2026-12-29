import { generateHTML } from "@tiptap/html";
import StarterKit from "@tiptap/starter-kit";

export function NotesDisplay({ notes }: { notes: string | null }) {
  if (!notes) {
    return (
      <p className="text-sm text-muted-foreground">
        Sem observações para esta música.
      </p>
    );
  }

  let json: unknown;
  try {
    json = JSON.parse(notes);
  } catch {
    json = null;
  }

  const html =
    json !== null
      ? generateHTML(json as Parameters<typeof generateHTML>[0], [
          StarterKit.configure({ link: { openOnClick: true } }),
        ])
      : "";

  if (!html || html === "<p></p>") {
    return (
      <p className="text-sm text-muted-foreground">
        Sem observações para esta música.
      </p>
    );
  }

  return (
    <div
      className="tiptap text-sm"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

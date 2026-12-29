"use client";

import { useState } from "react";
import { EditorContent, useEditor, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import {
  Bold,
  Italic,
  Link as LinkIcon,
  List,
  ListOrdered,
  Strikethrough,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Toggle } from "@/components/ui/toggle";

export function RichTextEditor({
  value,
  onChange,
}: {
  value: string;
  onChange: (json: string) => void;
}) {
  const [linkUrl, setLinkUrl] = useState("");
  const [popoverOpen, setPopoverOpen] = useState(false);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        link: {
          openOnClick: false,
          HTMLAttributes: { rel: "noopener noreferrer", target: "_blank" },
        },
      }),
    ],
    content: value ? tryParse(value) : "<p></p>",
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class: "tiptap",
      },
    },
    onUpdate: ({ editor }) => {
      onChange(JSON.stringify(editor.getJSON()));
    },
  });

  if (!editor) return null;

  function applyLink() {
    if (!editor) return;
    const url = linkUrl.trim();
    if (!url) return;
    if (/^https?:\/\//.test(url) === false) return;
    editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
    setPopoverOpen(false);
    setLinkUrl("");
  }

  return (
    <div className="rounded-md border">
      <div className="flex flex-wrap items-center gap-1 border-b p-1.5">
        <ToolbarToggle
          editor={editor}
          active={editor.isActive("bold")}
          onClick={() => editor.chain().focus().toggleBold().run()}
          label="Negrito"
        >
          <Bold className="size-4" />
        </ToolbarToggle>
        <ToolbarToggle
          editor={editor}
          active={editor.isActive("italic")}
          onClick={() => editor.chain().focus().toggleItalic().run()}
          label="Itálico"
        >
          <Italic className="size-4" />
        </ToolbarToggle>
        <ToolbarToggle
          editor={editor}
          active={editor.isActive("strike")}
          onClick={() => editor.chain().focus().toggleStrike().run()}
          label="Tachado"
        >
          <Strikethrough className="size-4" />
        </ToolbarToggle>
        <ToolbarToggle
          editor={editor}
          active={editor.isActive("bulletList")}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          label="Lista"
        >
          <List className="size-4" />
        </ToolbarToggle>
        <ToolbarToggle
          editor={editor}
          active={editor.isActive("orderedList")}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          label="Lista numerada"
        >
          <ListOrdered className="size-4" />
        </ToolbarToggle>

        <Popover open={popoverOpen} onOpenChange={setPopoverOpen}>
          <PopoverTrigger asChild>
            <Toggle
              size="sm"
              variant="outline"
              pressed={editor.isActive("link")}
              aria-label="Inserir link"
              onClick={() => {
                setLinkUrl(editor.getAttributes("link").href ?? "");
              }}
            >
              <LinkIcon className="size-4" />
            </Toggle>
          </PopoverTrigger>
          <PopoverContent className="w-80" align="start">
            <div className="flex gap-2">
              <Input
                value={linkUrl}
                onChange={(e) => setLinkUrl(e.target.value)}
                placeholder="https://exemplo.com"
                type="url"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    applyLink();
                  }
                }}
              />
              <Button size="sm" onClick={applyLink}>
                Aplicar
              </Button>
            </div>
            {editor.isActive("link") ? (
              <Button
                size="sm"
                variant="ghost"
                className="mt-2 w-full"
                onClick={() => {
                  editor.chain().focus().extendMarkRange("link").unsetLink().run();
                  setPopoverOpen(false);
                }}
              >
                Remover link
              </Button>
            ) : null}
          </PopoverContent>
        </Popover>
      </div>
      <div className="px-3 py-2">
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}

function ToolbarToggle({
  children,
  label,
  active,
  onClick,
}: {
  editor: Editor;
  children: React.ReactNode;
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <Toggle
      size="sm"
      variant="outline"
      pressed={active}
      aria-label={label}
      title={label}
      onClick={onClick}
    >
      {children}
    </Toggle>
  );
}

function tryParse(value: string) {
  try {
    return JSON.parse(value);
  } catch {
    return "<p></p>";
  }
}

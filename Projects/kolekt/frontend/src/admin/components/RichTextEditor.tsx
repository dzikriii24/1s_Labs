import { useEffect, useRef } from 'react';
import { Bold, Heading2, Heading3, Italic, Link2, List, ListOrdered, Minus, RemoveFormatting, Underline } from 'lucide-react';

interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
}

/**
 * Lightweight, safe rich-text editor. Output HTML is additionally sanitized
 * server-side via DOMDocument allowlist before persistence.
 */
export function RichTextEditor({ value, onChange, placeholder }: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== (value || '')) {
      editorRef.current.innerHTML = value || '';
    }
  }, [value]);

  const exec = (cmd: string, arg?: string) => {
    editorRef.current?.focus();
    document.execCommand(cmd, false, arg);
    if (editorRef.current) onChange(editorRef.current.innerHTML);
  };

  const insertLink = () => {
    const url = window.prompt('Enter URL (https:// or /path):');
    if (!url) return;
    if (!/^(https?:\/\/|\/|mailto:)/i.test(url.trim())) {
      window.alert('Only http://, https://, mailto:, or relative /paths are allowed.');
      return;
    }
    exec('createLink', url.trim());
  };

  const buttons = [
    { icon: Bold, title: 'Bold', action: () => exec('bold') },
    { icon: Italic, title: 'Italic', action: () => exec('italic') },
    { icon: Underline, title: 'Underline', action: () => exec('underline') },
    { icon: Heading2, title: 'Heading 2', action: () => exec('formatBlock', 'h2') },
    { icon: Heading3, title: 'Heading 3', action: () => exec('formatBlock', 'h3') },
    { icon: List, title: 'Bullet list', action: () => exec('insertUnorderedList') },
    { icon: ListOrdered, title: 'Numbered list', action: () => exec('insertOrderedList') },
    { icon: Link2, title: 'Insert link', action: insertLink },
    { icon: Minus, title: 'Divider', action: () => exec('insertHorizontalRule') },
    { icon: RemoveFormatting, title: 'Clear formatting', action: () => exec('removeFormat') },
  ];

  return (
    <div className="overflow-hidden rounded-lg border border-[#EAEAEA] bg-white focus-within:border-[#171717]">
      <div className="flex flex-wrap items-center gap-0.5 border-b border-[#EAEAEA] bg-[#F8F8F8] px-2 py-1.5">
        {buttons.map((b) => {
          const Icon = b.icon;
          return (
            <button
              key={b.title}
              type="button"
              onClick={b.action}
              title={b.title}
              className="flex h-7 w-7 items-center justify-center rounded-md text-[#525252] transition-colors hover:bg-white hover:text-[#171717]"
            >
              <Icon className="h-3.5 w-3.5" />
            </button>
          );
        })}
      </div>
      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        data-placeholder={placeholder}
        onInput={() => {
          if (editorRef.current) onChange(editorRef.current.innerHTML);
        }}
        className="prose prose-sm min-h-[220px] max-w-none px-4 py-3 text-sm leading-relaxed text-[#171717] focus:outline-none [&_a]:underline [&_h2]:mt-4 [&_h2]:text-lg [&_h2]:font-bold [&_h3]:mt-3 [&_h3]:text-base [&_h3]:font-semibold [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:my-2 [&_ul]:list-disc [&_ul]:pl-5"
      />
    </div>
  );
}

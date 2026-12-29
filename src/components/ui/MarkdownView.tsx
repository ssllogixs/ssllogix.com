import ReactMarkdown from "react-markdown";
import { cn } from "@/lib/utils";

/**
 * Renders markdown strictly without raw HTML (no rehype-raw) per security guidelines.
 */
export function MarkdownView({
  content,
  className,
}: {
  content: string;
  className?: string;
}) {
  return (
    <div className={cn("prose-luxury max-w-none", className)}>
      <ReactMarkdown skipHtml>{content}</ReactMarkdown>
    </div>
  );
}

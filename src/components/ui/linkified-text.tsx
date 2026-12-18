import { Fragment } from "react";

const URL_PATTERN = /(https?:\/\/[^\s<>"']+)/g;
const TRAILING_PUNCTUATION = /[.,;:!?)\]]+$/;

/** Returns a safe http/https URL string, or null if invalid or unsafe. */
export function safeHttpUrl(value: string | null | undefined): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

/** Renders plain text with inline http/https URLs converted to clickable external links. */
export function LinkifiedText({
  text,
  linkClassName = "font-medium text-wb-coral underline underline-offset-2 break-all hover:text-wb-coral-hover",
}: {
  text: string;
  linkClassName?: string;
}) {
  const parts = text.split(URL_PATTERN);
  return (
    <>
      {parts.map((part, index) => {
        if (index % 2 === 1) {
          const trailingMatch = part.match(TRAILING_PUNCTUATION);
          const trailing = trailingMatch ? trailingMatch[0] : "";
          const rawUrl = trailing ? part.slice(0, -trailing.length) : part;
          const safe = safeHttpUrl(rawUrl);
          if (safe) {
            return (
              <Fragment key={index}>
                <a
                  href={safe}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={linkClassName}
                >
                  {rawUrl}
                </a>
                {trailing}
              </Fragment>
            );
          }
        }
        return <Fragment key={index}>{part}</Fragment>;
      })}
    </>
  );
}

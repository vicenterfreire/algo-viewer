/** Appends a generated block after existing code with one blank-line gap. */
export function appendTextBlock(document: string, block: string): string {
  if (block.length === 0) {
    return document;
  }

  if (document.length === 0) {
    return `${block}\n`;
  }

  if (document.endsWith("\n\n")) {
    return `${document}${block}\n`;
  }

  return document.endsWith("\n")
    ? `${document}\n${block}\n`
    : `${document}\n\n${block}\n`;
}

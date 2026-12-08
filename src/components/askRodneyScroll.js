// The chat log starts empty. Reading scrollHeight then forces a layout during the first
// render for nothing, so only pin the log to its newest line once it has something to show.
export function chatHasContent({ messages, streamedText, followUps, showCategories }) {
  return messages.length > 0 || streamedText.length > 0 || followUps.length > 0 || Boolean(showCategories);
}

export function pinChatToBottom(el, state) {
  if (!el || !chatHasContent(state)) return false;
  el.scrollTop = el.scrollHeight;
  return true;
}

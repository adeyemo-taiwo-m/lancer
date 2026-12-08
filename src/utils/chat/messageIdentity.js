export const createClientMessageId = () =>
  `client-${Date.now()}-${Math.random().toString(36).slice(2)}`;

const getSenderId = (message) => message?.own_id ?? message?.sender_id;

export const isSamePendingMessage = (existingMessage, incomingMessage) => {
  if (
    existingMessage?.client_message_id &&
    incomingMessage?.client_message_id
  ) {
    return existingMessage.client_message_id === incomingMessage.client_message_id;
  }

  if (!existingMessage?.isPending) return false;

  return (
    String(getSenderId(existingMessage)) === String(getSenderId(incomingMessage)) &&
    String(existingMessage.recipient_id) === String(incomingMessage.recipient_id) &&
    (existingMessage.message_content ?? '') === (incomingMessage.message_content ?? '')
  );
};

export const mergeIncomingMessage = (messages, incomingMessage) => {
  const existingIndex = messages.findIndex((message) =>
    isSamePendingMessage(message, incomingMessage)
  );

  if (existingIndex === -1) return [...messages, incomingMessage];

  return messages.map((message, index) =>
    index === existingIndex
      ? { ...message, ...incomingMessage, isPending: false }
      : message
  );
};

export const mergeHistoryWithPendingMessages = (history, currentMessages) => {
  const pendingMessages = currentMessages.filter((message) => message.isPending);

  return pendingMessages.reduce((merged, pendingMessage) => {
    return mergeIncomingMessage(merged, pendingMessage);
  }, history);
};

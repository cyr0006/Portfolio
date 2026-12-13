
import { useState } from "react";
import systemPromptMd from "../assets/portfolio_assistant_prompt.md?raw";

interface Message {
  text: string;
  sender: "user" | "assistant";
  timestamp?: Date;
}

const GREETING: Message = {
  text: "Hey! I'm Aryan's AI assistant. Ask me anything about his experience, projects, skills or education — I'm happy to help.",
  sender: "assistant",
};

const useChatbot = () => {
  const [messages, setMessages] = useState<Message[]>([GREETING]);
  const systemPrompt = systemPromptMd;

  const sendMessage = async (message: string) => {
    const newMessages: Message[] = [...messages, { text: message, sender: "user", timestamp: new Date() }];
    setMessages(newMessages);

    try {
      const conversationHistory = [
        { role: "system", content: systemPrompt },
        ...newMessages.map(m => ({
          role: m.sender === "user" ? "user" : "assistant",
          content: m.text,
        })),
      ];

      const res = await fetch("/.netlify/functions/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: conversationHistory }),
      });

      const data = await res.json();
      const botMessage = data?.choices?.[0]?.message?.content ?? "Sorry, I couldn’t generate a response.";
      setMessages([...newMessages, { text: botMessage, sender: "assistant", timestamp: new Date() }]);
    } catch (err) {
      console.error("Error fetching AI response", err);
    }
  };

  return { messages, sendMessage };
};

export default useChatbot;
export type { Message };

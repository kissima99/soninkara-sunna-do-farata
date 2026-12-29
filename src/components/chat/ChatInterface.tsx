import { useState, useEffect, useRef } from "react";
import { Send, Phone, User, Clock } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { messagesApi } from "@/lib/api";

type Message = {
  id: string;
  sender_id: string;
  receiver_id: string;
  content: string;
  whatsapp_shared: boolean;
  created_at: string;
};

type ChatInterfaceProps = {
  currentUserId: string;
  partnerUserId: string;
  partnerName: string;
};

export const ChatInterface: React.FC<ChatInterfaceProps> = ({
  currentUserId,
  partnerUserId,
  partnerName,
}) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadMessages();
  }, [currentUserId, partnerUserId]);

  const loadMessages = async () => {
    try {
      const data = await messagesApi.getConversation(currentUserId, partnerUserId);
      setMessages(data.messages || []);
    } catch (error) {
      console.error("Error loading messages:", error);
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    try {
      await messagesApi.send({
        senderId: currentUserId,
        receiverId: partnerUserId,
        content: inputValue,
      });
      setInputValue("");
      loadMessages();
    } catch (error) {
      console.error("Error sending message:", error);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  if (loading) {
    return (
      <div className="flex flex-col h-full">
        <div className="bg-indigo-900 p-4">
          <h2 className="text-white font-playfair text-xl font-bold">
            Discussion avec {partnerName}
          </h2>
        </div>
        <div className="flex-1 flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-900"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-white border border-indigo-100 rounded-2xl shadow-sm">
      <div className="bg-indigo-900 p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-indigo-800 flex items-center justify-center text-white">
            <User className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-white font-semibold">{partnerName}</h3>
            <p className="text-xs text-indigo-200">En ligne</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button className="p-2 text-white/70 hover:text-white">
            <Phone className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => {
          const isSender = msg.sender_id === currentUserId;
          return (
            <div
              key={msg.id}
              className={`flex ${
                isSender ? "justify-end" : "justify-start"
              }`}
            >
              <div
                className={`max-w-[80%] p-3 rounded-2xl ${
                  isSender
                    ? "bg-indigo-900 text-white"
                    : "bg-indigo-50 text-indigo-900 border border-indigo-100"
                }`}
              >
                <p className="text-sm">{msg.content}</p>
                {msg.whatsapp_shared && (
                  <div className="flex items-center gap-1 mt-1">
                    <Phone className="w-3 h-3 text-gold-500" />
                    <span className="text-xs text-gold-600">
                      Contact WhatsApp partagé
                    </span>
                  </div>
                )}
                <span className="text-[10px] opacity-60 mt-1 block">
                  {new Date(msg.created_at).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 border-t border-indigo-50 bg-white">
        <form onSubmit={sendMessage} className="flex gap-2">
          <Input
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Écrivez un message..."
            className="flex-1"
          />
          <Button type="submit" className="bg-indigo-900 text-white px-6">
            <Send className="w-4 h-4" />
          </Button>
        </form>
      </div>
    </div>
  );
};
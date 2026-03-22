import { useState, useRef, useEffect } from "react";
import { Send, Bot, User, AlertCircle, Building2, Lock, ShieldAlert } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { motion } from "framer-motion";
import { Navbar } from "@/components/layout/Navbar";
import { DonationModal } from "@/components/payment/DonationModal";
import { getSessionId } from "@/lib/session";
import { 
  useGetSession, 
  useGetChatHistory, 
  useSendChat,
  ChatRequestFaskes
} from "@workspace/api-client-react";

export default function Chat() {
  const sessionId = getSessionId();
  const [message, setMessage] = useState("");
  const [faskes, setFaskes] = useState<ChatRequestFaskes>(ChatRequestFaskes.Semua);
  const [isDonationModalOpen, setIsDonationModalOpen] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { data: session, refetch: refetchSession } = useGetSession(sessionId);
  const { data: history, refetch: refetchHistory } = useGetChatHistory(sessionId);
  const sendChat = useSendChat();

  const isSupporter = session?.isSupporter;
  const remainingSearches = (session?.searchLimit || 10) - (session?.searchCount || 0);
  const isOutOfQuota = !isSupporter && remainingSearches <= 0;

  // Auto scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [history?.messages, sendChat.isPending]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || sendChat.isPending) return;

    if (isOutOfQuota) {
      setIsDonationModalOpen(true);
      return;
    }

    try {
      await sendChat.mutateAsync({
        data: {
          sessionId,
          message: message.trim(),
          faskes
        }
      });
      setMessage("");
      refetchHistory();
      refetchSession(); // Update quota
    } catch (error: any) {
      if (error?.status === 429 || error?.response?.status === 429) {
        setIsDonationModalOpen(true);
      }
    }
  };

  return (
    <div className="min-h-screen bg-muted/20 flex flex-col pt-16 md:pt-16 pb-16 md:pb-0">
      <Navbar />
      
      <div className="flex-1 flex max-w-5xl w-full mx-auto p-4 md:p-6 gap-6 overflow-hidden relative">
        
        {/* Main Chat Area */}
        <div className="flex-1 flex flex-col bg-card rounded-2xl shadow-xl shadow-black/5 border border-border overflow-hidden relative">
          
          {/* Header */}
          <div className="bg-white/80 backdrop-blur-md border-b border-border p-4 flex items-center justify-between z-10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                <Bot className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h2 className="font-bold text-foreground">Sirkular AI</h2>
                <p className="text-xs text-muted-foreground">Regulasi & Manajemen Faskes</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {/* Faskes Filter */}
              <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-muted rounded-lg border border-border">
                <Building2 className="w-4 h-4 text-muted-foreground" />
                <select 
                  value={faskes}
                  onChange={(e) => setFaskes(e.target.value as ChatRequestFaskes)}
                  className="bg-transparent text-sm font-medium text-foreground outline-none cursor-pointer"
                >
                  <option value={ChatRequestFaskes.Semua}>Semua Faskes</option>
                  <option value={ChatRequestFaskes.RS}>Rumah Sakit</option>
                  <option value={ChatRequestFaskes.Klinik}>Klinik</option>
                  <option value={ChatRequestFaskes.Puskesmas}>Puskesmas</option>
                </select>
              </div>

              {/* Quota Badge */}
              <div onClick={() => !isSupporter && setIsDonationModalOpen(true)} className={`px-3 py-1.5 rounded-lg border text-sm font-bold flex items-center gap-2 cursor-pointer transition-colors ${
                isSupporter 
                  ? "bg-green-50 text-green-700 border-green-200" 
                  : remainingSearches <= 2 
                    ? "bg-red-50 text-red-700 border-red-200 animate-pulse" 
                    : "bg-blue-50 text-blue-700 border-blue-200"
              }`}>
                {isSupporter ? (
                  <>Unlimited <Lock className="w-3 h-3" /></>
                ) : (
                  <>{remainingSearches} Kouta <ShieldAlert className="w-4 h-4" /></>
                )}
              </div>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
            {!history?.messages?.length && (
              <div className="h-full flex flex-col items-center justify-center text-center p-8 opacity-60">
                <Bot className="w-16 h-16 text-primary mb-4" />
                <h3 className="text-xl font-bold mb-2">Halo, saya Sirkular</h3>
                <p className="text-sm text-muted-foreground max-w-sm">
                  Tanyakan hal terkait akreditasi, klaim BPJS, standar pelayanan, atau regulasi Kemenkes.
                </p>
                <div className="mt-8 flex flex-wrap justify-center gap-2">
                  <span className="px-3 py-1 bg-muted rounded-full text-xs cursor-pointer hover:bg-border" onClick={() => setMessage("Apa standar akreditasi terbaru untuk poli rawat jalan?")}>Standar Akreditasi</span>
                  <span className="px-3 py-1 bg-muted rounded-full text-xs cursor-pointer hover:bg-border" onClick={() => setMessage("Bagaimana alur klaim BPJS untuk gawat darurat?")}>Klaim BPJS</span>
                </div>
              </div>
            )}

            {history?.messages?.map((msg, i) => (
              <motion.div 
                key={msg.id || i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                  msg.role === 'user' ? 'bg-secondary text-white' : 'bg-primary text-white'
                }`}>
                  {msg.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                </div>
                
                <div className={`max-w-[85%] rounded-2xl px-5 py-4 ${
                  msg.role === 'user' 
                    ? 'bg-secondary text-secondary-foreground rounded-tr-none' 
                    : 'bg-muted/50 border border-border text-foreground rounded-tl-none prose prose-sm max-w-none prose-teal'
                }`}>
                  {msg.role === 'user' ? (
                    <p className="whitespace-pre-wrap">{msg.content}</p>
                  ) : (
                    <ReactMarkdown>{msg.content}</ReactMarkdown>
                  )}
                  
                  {msg.role === 'user' && msg.faskes && msg.faskes !== 'Semua' && (
                    <div className="mt-2 text-[10px] opacity-70 flex items-center gap-1">
                      <Building2 className="w-3 h-3" /> Filter: {msg.faskes}
                    </div>
                  )}
                </div>
              </motion.div>
            ))}

            {sendChat.isPending && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-4">
                <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center shrink-0">
                  <Bot className="w-4 h-4" />
                </div>
                <div className="bg-muted/50 border border-border rounded-2xl rounded-tl-none px-5 py-4 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-primary/50 animate-bounce" />
                  <span className="w-2 h-2 rounded-full bg-primary/50 animate-bounce" style={{ animationDelay: '150ms'}} />
                  <span className="w-2 h-2 rounded-full bg-primary/50 animate-bounce" style={{ animationDelay: '300ms'}} />
                </div>
              </motion.div>
            )}
            
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="p-4 bg-white border-t border-border">
            {isOutOfQuota ? (
              <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center justify-between">
                <div className="flex items-center gap-3 text-red-800">
                  <AlertCircle className="w-5 h-5" />
                  <div>
                    <p className="font-bold text-sm">Kuota Gratis Habis</p>
                    <p className="text-xs opacity-80">Jadilah supporter untuk akses tanpa batas.</p>
                  </div>
                </div>
                <button 
                  onClick={() => setIsDonationModalOpen(true)}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-bold shadow-md hover:bg-red-700 transition-colors"
                >
                  Donasi Sekarang
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex gap-2">
                <div className="flex-1 relative">
                  <input
                    type="text"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Ketik pertanyaan Anda di sini..."
                    disabled={sendChat.isPending}
                    className="w-full pl-5 pr-12 py-4 bg-muted/30 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-foreground placeholder:text-muted-foreground"
                  />
                  {/* Mobile Faskes Picker inline */}
                  <select 
                    value={faskes}
                    onChange={(e) => setFaskes(e.target.value as ChatRequestFaskes)}
                    className="sm:hidden absolute right-12 top-1/2 -translate-y-1/2 bg-transparent text-xs text-muted-foreground outline-none w-16"
                  >
                    <option value={ChatRequestFaskes.Semua}>Semua</option>
                    <option value={ChatRequestFaskes.RS}>RS</option>
                    <option value={ChatRequestFaskes.Klinik}>Klinik</option>
                    <option value={ChatRequestFaskes.Puskesmas}>PKM</option>
                  </select>
                </div>
                <button
                  type="submit"
                  disabled={!message.trim() || sendChat.isPending}
                  className="w-14 h-14 shrink-0 bg-primary text-white rounded-xl flex items-center justify-center shadow-lg shadow-primary/20 hover:bg-primary/90 hover:shadow-primary/30 disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-95"
                >
                  <Send className="w-5 h-5" />
                </button>
              </form>
            )}
            <div className="text-center mt-2">
               <p className="text-[10px] text-muted-foreground">AI dapat membuat kesalahan. Harap verifikasi dokumen regulasi asli.</p>
            </div>
          </div>
        </div>
      </div>

      <DonationModal 
        isOpen={isDonationModalOpen} 
        onClose={() => setIsDonationModalOpen(false)} 
        onSuccess={() => {
          setIsDonationModalOpen(false);
          refetchSession();
        }}
      />
    </div>
  );
}

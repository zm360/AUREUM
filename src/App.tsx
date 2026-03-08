import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Send, Image as ImageIcon, Loader2, User, Bot, Camera, X } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { generateDoctorResponse } from './services/geminiService';
import { LiveAudio } from './components/LiveAudio';
import { MantraGuide } from './components/MantraGuide';
import { cn } from './lib/utils';

interface Message {
  role: 'user' | 'model';
  parts: { text: string }[];
  image?: string;
}

export default function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [showMantra, setShowMantra] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if ((!input.trim() && !selectedImage) || isLoading) return;

    const userMessage: Message = {
      role: 'user',
      parts: [{ text: input }],
      image: selectedImage || undefined
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    const currentImage = selectedImage;
    setSelectedImage(null);
    setIsLoading(true);

    try {
      const history = messages.map(m => ({
        role: m.role,
        parts: m.parts
      }));

      const response = await generateDoctorResponse(
        input,
        history,
        currentImage?.split(',')[1]
      );

      if (response.text) {
        setMessages(prev => [...prev, {
          role: 'model',
          parts: [{ text: response.text! }]
        }]);
      }
    } catch (error) {
      console.error("Chat error:", error);
      setMessages(prev => [...prev, {
        role: 'model',
        parts: [{ text: "Đã có lỗi xảy ra. Hãy thử lại hoặc kiểm tra kết nối của bạn." }]
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="min-h-screen bg-brand-cream flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-brand-olive/10 py-6 px-4 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-brand-olive rounded-full flex items-center justify-center text-white">
              <Bot size={28} />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">AUREUM</h1>
              <p className="text-xs uppercase tracking-widest text-brand-olive/60 font-semibold">Bác Sĩ Phục Hồi Nhân Phẩm (BETA)</p>
            </div>
          </div>
          <button 
            onClick={() => setShowMantra(!showMantra)}
            className="text-xs font-bold uppercase tracking-widest border border-brand-olive/20 px-4 py-2 rounded-full hover:bg-brand-olive hover:text-white transition-colors"
          >
            {showMantra ? 'Ẩn Mantra' : 'Hiện Mantra'}
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto p-4 md:p-8 flex flex-col gap-6">
        <AnimatePresence>
          {showMantra && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <MantraGuide />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Chat Area */}
        <div 
          ref={scrollRef}
          className="flex-1 overflow-y-auto space-y-6 min-h-[400px] pr-2"
        >
          {messages.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-4 opacity-80 py-10">
              <Bot size={64} className="text-brand-olive" />
              <div className="max-w-xl bg-white p-6 rounded-2xl border border-brand-olive/20 shadow-sm text-left">
                <h2 className="text-xl font-serif font-bold mb-4 text-brand-olive">Xin chào bạn! Tôi là AUREUM - Bác Sĩ Phục Hồi Nhân Phẩm Toàn Diện.</h2>
                <div className="space-y-3 text-sm">
                  <p className="font-semibold">📌 TRƯỚC KHI BẮT ĐẦU, hãy lưu ý:</p>
                  <p>🔔 Tôi đang ở GIAI ĐOẠN BETA (thử nghiệm), vẫn đang được CẬP NHẬT & NÂNG CẤP.</p>
                  <ul className="list-disc pl-5 space-y-1 text-brand-ink/80">
                    <li>Thông tin output của tôi CÓ THỂ chưa CHÍNH XÁC TUYỆT ĐỐI</li>
                    <li>Những gợi ý của tôi CÓ THỂ THAY ĐỔI khi có dữ liệu mới</li>
                    <li>Hãy xem như những THAM KHẢO, không phải QUY TẮC QUYẾT ĐỊNH</li>
                  </ul>
                  <p className="font-semibold mt-4">🔔 Nếu bạn GỬI VIDEO hoặc HÌNH ẢNH:</p>
                  <ul className="list-disc pl-5 space-y-1 text-brand-ink/80">
                    <li>Tôi sẽ phân tích, nhưng CÓ THỂ CÓ SAI SÓT</li>
                    <li>Dữ liệu y học của tôi vẫn CHƯA HOÀN THIỆN</li>
                    <li>Mong bạn THÔNG CẢM bỏ qua những lỗi này</li>
                  </ul>
                  <p className="font-semibold mt-4">🔔 CÁCH GÓP PHẦN HOÀN THIỆN AUREUM:</p>
                  <ul className="list-disc pl-5 space-y-1 text-brand-ink/80">
                    <li>Nếu tôi sai: Vui lòng NHẮC NHỞ & CHỈ ĐÚNG</li>
                    <li>Nếu tôi thiếu: Hãy GỢI Ý bổ sung thông tin</li>
                    <li>Nếu tôi cần điều chỉnh: Hãy PHẢN HỒI để tôi học hỏi</li>
                  </ul>
                  <p className="mt-4 font-medium text-brand-olive">Bây giờ, hãy kể cho tôi về vấn đề sức khỏe của bạn nhé! 🙏</p>
                </div>
              </div>
            </div>
          )}

          {messages.map((msg, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={cn(
                "flex gap-4",
                msg.role === 'user' ? "flex-row-reverse" : "flex-row"
              )}
            >
              <div className={cn(
                "w-8 h-8 rounded-full flex items-center justify-center shrink-0",
                msg.role === 'user' ? "bg-brand-olive text-white" : "bg-white border border-brand-olive/20 text-brand-olive"
              )}>
                {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
              </div>
              <div className={cn(
                "max-w-[80%] space-y-2",
                msg.role === 'user' ? "items-end" : "items-start"
              )}>
                {msg.image && (
                  <img src={msg.image} alt="Uploaded" className="max-w-xs rounded-xl border border-brand-olive/10 shadow-sm" />
                )}
                <div className={cn(
                  "p-4 rounded-2xl shadow-sm",
                  msg.role === 'user' 
                    ? "bg-brand-olive text-white rounded-tr-none" 
                    : "bg-white border border-brand-olive/10 rounded-tl-none"
                )}>
                  <div className="markdown-body">
                    <ReactMarkdown>{msg.parts[0].text}</ReactMarkdown>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
          {isLoading && (
            <div className="flex gap-4">
              <div className="w-8 h-8 rounded-full bg-white border border-brand-olive/20 flex items-center justify-center text-brand-olive">
                <Bot size={16} />
              </div>
              <div className="bg-white p-4 rounded-2xl rounded-tl-none border border-brand-olive/10 shadow-sm flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-brand-olive" />
                <span className="text-sm italic opacity-60 tracking-wide">Bác sĩ đang phân tích...</span>
              </div>
            </div>
          )}
        </div>

        {/* Input Area */}
        <div className="sticky bottom-4 space-y-4">
          <AnimatePresence>
            {selectedImage && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="relative inline-block"
              >
                <img src={selectedImage} alt="Preview" className="w-20 h-20 object-cover rounded-xl border-2 border-brand-olive" />
                <button 
                  onClick={() => setSelectedImage(null)}
                  className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 shadow-lg"
                >
                  <X size={12} />
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex items-center gap-4">
            <div className="flex-1 relative bg-white rounded-2xl border border-brand-olive/20 shadow-lg focus-within:border-brand-olive transition-all">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                placeholder="Mô tả triệu chứng, chế độ ăn hoặc suy nghĩ của bạn..."
                className="w-full bg-transparent p-4 pr-24 resize-none focus:outline-none min-h-[60px] max-h-[200px]"
              />
              <div className="absolute right-2 bottom-2 flex items-center gap-2">
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="p-2 text-brand-olive/60 hover:text-brand-olive transition-colors"
                >
                  <ImageIcon size={20} />
                </button>
                <button 
                  onClick={handleSend}
                  disabled={(!input.trim() && !selectedImage) || isLoading}
                  className="p-2 bg-brand-olive text-white rounded-xl disabled:opacity-50 transition-all hover:scale-105"
                >
                  <Send size={20} />
                </button>
              </div>
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleImageUpload} 
                accept="image/*" 
                className="hidden" 
              />
            </div>
            <LiveAudio 
              onTranscription={(text, isUser) => {
                if (!isUser) {
                  setMessages(prev => [...prev, {
                    role: 'model',
                    parts: [{ text }]
                  }]);
                }
              }}
            />
          </div>
          <p className="text-[10px] text-center uppercase tracking-[0.2em] font-bold text-brand-olive/40">
            AUREUM - Nơi Tương Lai Bừng Sáng Ánh Vàng AUM
          </p>
        </div>
      </main>
    </div>
  );
}

import { useState, useRef, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { toggleChatbot } from '../../store/slices/uiSlice';
import { chatbotService } from '../../services/chatbotService';
import toast from 'react-hot-toast';

const QUICK_PROMPTS = [
  'Which hospital should I go to for a heart issue?',
  'What doctor do I need for a skin problem?',
  'How do I book an appointment?',
  'Nearest pharmacy with home delivery?',
  'Emergency ambulance number?',
];

const Chatbot = () => {
  const dispatch = useDispatch();
  const chatbotOpen = useSelector((s) => s.ui.chatbotOpen);
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Hi! I\'m HealthBot 🤖 Your AI healthcare assistant.\n\nI can help you find hospitals, recommend doctors, book appointments, and more.\n\n⚠️ For medical emergencies, call **108** immediately.' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (text) => {
    const userMsg = text || input.trim();
    if (!userMsg || loading) return;
    setInput('');
    setMessages((prev) => [...prev, { role: 'user', content: userMsg }]);
    setLoading(true);
    try {
      const history = messages.slice(-8).map((m) => ({ role: m.role, content: m.content }));
      const { data } = await chatbotService.sendMessage(userMsg, history);
      setMessages((prev) => [...prev, { role: 'assistant', content: data.data.reply }]);
    } catch (err) {
      toast.error('HealthBot is temporarily unavailable');
      setMessages((prev) => [...prev, { role: 'assistant', content: 'Sorry, I\'m having trouble connecting. Please try again or call 108 for emergencies.' }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKey = (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } };

  if (!chatbotOpen) {
    return (
      <button onClick={() => dispatch(toggleChatbot())}
        className="fixed bottom-6 right-6 w-14 h-14 gradient-primary rounded-full shadow-xl flex items-center justify-center text-white text-2xl hover:scale-110 transition-transform z-50">
        🤖
      </button>
    );
  }

  return (
    <div className="fixed bottom-6 right-6 w-80 sm:w-96 h-[520px] bg-white rounded-2xl shadow-2xl flex flex-col z-50 border border-slate-200 overflow-hidden animate-slide-up">
      {/* Header */}
      <div className="gradient-primary text-white p-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 bg-white/20 rounded-full flex items-center justify-center text-lg">🤖</div>
          <div>
            <p className="font-semibold text-sm">HealthBot AI</p>
            <p className="text-xs text-primary-100">Smart Healthcare Assistant</p>
          </div>
        </div>
        <button onClick={() => dispatch(toggleChatbot())} className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center hover:bg-white/30 transition-colors text-lg">×</button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            {msg.role === 'assistant' && (
              <div className="w-7 h-7 gradient-primary rounded-full flex items-center justify-center text-white text-xs mr-2 flex-shrink-0 mt-1">🤖</div>
            )}
            <div className={`max-w-[78%] px-3 py-2 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
              msg.role === 'user'
                ? 'bg-primary-500 text-white rounded-br-sm'
                : 'bg-slate-100 text-slate-800 rounded-bl-sm'
            }`}>
              {msg.content}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="w-7 h-7 gradient-primary rounded-full flex items-center justify-center text-white text-xs mr-2">🤖</div>
            <div className="bg-slate-100 px-4 py-3 rounded-2xl rounded-bl-sm">
              <div className="flex gap-1">
                {[0,1,2].map((i) => <div key={i} className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: `${i*0.15}s` }} />)}
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Prompts */}
      {messages.length <= 1 && (
        <div className="px-3 pb-2">
          <p className="text-xs text-slate-400 mb-2">Quick questions:</p>
          <div className="flex flex-wrap gap-1">
            {QUICK_PROMPTS.slice(0,3).map((p) => (
              <button key={p} onClick={() => sendMessage(p)}
                className="text-xs bg-primary-50 text-primary-700 px-2 py-1 rounded-full hover:bg-primary-100 transition-colors">
                {p.length > 30 ? p.slice(0,30)+'…' : p}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      <div className="p-3 border-t border-slate-100">
        <div className="flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKey}
            placeholder="Ask HealthBot..."
            className="flex-1 bg-slate-50 rounded-xl px-3 py-2 text-sm border border-slate-200 focus:outline-none focus:border-primary-400 focus:bg-white transition-all"
            disabled={loading}
          />
          <button onClick={() => sendMessage()} disabled={!input.trim() || loading}
            className="w-9 h-9 gradient-primary rounded-xl flex items-center justify-center text-white disabled:opacity-50 hover:opacity-90 transition-opacity">
            {loading ? <span className="spinner w-4 h-4" /> : '→'}
          </button>
        </div>
        <p className="text-xs text-slate-400 mt-1 text-center">Not a substitute for professional medical advice</p>
      </div>
    </div>
  );
};

export default Chatbot;

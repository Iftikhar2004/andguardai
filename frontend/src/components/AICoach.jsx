import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Send, Droplet, Lightbulb, Clock, Sparkles } from 'lucide-react';
import '../styles/AICoach.css';

const AICoach = ({ onBack }) => {
  const [messages, setMessages] = useState([
    {
      type: 'bot',
      text: "Hi there! I'm Dr. Hydro, your AI hygiene coach. I'm here to help you build better handwashing habits!",
      time: new Date()
    },
    {
      type: 'bot',
      text: "I've analyzed your washing patterns. You're doing great with a 7-day streak! 🔥",
      time: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  const quickActions = [
    { icon: '🏫', text: 'Set school reminders', action: 'school' },
    { icon: '🍽️', text: 'Before meal alerts', action: 'meals' },
    { icon: '📚', text: 'Learn WHO steps', action: 'learn' },
    { icon: '💡', text: 'Get tips', action: 'tips' }
  ];

  const responses = {
    school: "Great! I'll remind you to wash hands when you arrive at school and before/after classes. What time do your classes usually start?",
    meals: "Perfect! I'll send you reminders 5 minutes before your usual meal times. I've noticed you typically eat lunch around 1 PM. Should I remind you then?",
    learn: "Let me teach you the 6 WHO-recommended handwashing steps:\n\n1. 🤲 Palm to palm\n2. 🖐️ Between fingers\n3. ✋ Back of hands\n4. 👍 Thumbs\n5. ☝️ Fingertips\n6. 💪 Wrists\n\nEach step should take 3-5 seconds. Total time: 20 seconds minimum!",
    tips: "Here are personalized tips based on your habits:\n\n✅ You wash well in mornings - keep it up!\n⚠️ Weekend washing frequency drops 30%\n💡 Set weekend reminders?\n🎯 Your technique score: 94% - excellent!\n🔥 Current streak: 7 days"
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleQuickAction = (action) => {
    const userMessage = {
      type: 'user',
      text: quickActions.find(a => a.action === action).text,
      time: new Date()
    };
    setMessages(prev => [...prev, userMessage]);

    setIsTyping(true);
    setTimeout(() => {
      const botMessage = {
        type: 'bot',
        text: responses[action],
        time: new Date()
      };
      setMessages(prev => [...prev, botMessage]);
      setIsTyping(false);
    }, 1500);
  };

  const handleSend = () => {
    if (!input.trim()) return;

    const userMessage = {
      type: 'user',
      text: input,
      time: new Date()
    };
    setMessages(prev => [...prev, userMessage]);
    setInput('');

    setIsTyping(true);
    setTimeout(() => {
      let response = "I understand you're asking about: '" + input + "'. ";

      if (input.toLowerCase().includes('streak')) {
        response += "Your current streak is 7 days! Keep washing regularly to maintain it. 🔥";
      } else if (input.toLowerCase().includes('score') || input.toLowerCase().includes('technique')) {
        response += "Your technique score is 94%, which is excellent! Focus on consistent coverage for even better results.";
      } else if (input.toLowerCase().includes('reminder')) {
        response += "I can set smart reminders based on your routine. What times work best for you?";
      } else {
        response += "That's a great question! I'm here to help with handwashing techniques, reminders, and health tips. How can I assist you today?";
      }

      const botMessage = {
        type: 'bot',
        text: response,
        time: new Date()
      };
      setMessages(prev => [...prev, botMessage]);
      setIsTyping(false);
    }, 1500);
  };

  return (
    <motion.div
      className="ai-coach"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <div className="coach-header">
        <button className="back-btn" onClick={onBack}>
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="coach-info">
          <div className="coach-avatar-header">
            <Droplet className="w-6 h-6 text-blue-500" />
            <div className="status-dot"></div>
          </div>
          <div className="coach-details">
            <h2 className="coach-name">Dr. Hydro</h2>
            <p className="coach-status">AI Hygiene Coach • Online</p>
          </div>
        </div>
        <Sparkles className="w-5 h-5 text-yellow-500" />
      </div>

      <div className="coach-content">
        {/* Messages */}
        <div className="messages-container">
          <AnimatePresence>
            {messages.map((message, index) => (
              <motion.div
                key={index}
                className={`message ${message.type}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
              >
                {message.type === 'bot' && (
                  <div className="message-avatar">
                    <Droplet className="w-5 h-5 text-blue-500" />
                  </div>
                )}
                <div className="message-content">
                  <div className="message-bubble">
                    <p className="message-text">{message.text}</p>
                  </div>
                  <div className="message-time">
                    <Clock className="w-3 h-3" />
                    {message.time.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {isTyping && (
            <motion.div
              className="message bot"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <div className="message-avatar">
                <Droplet className="w-5 h-5 text-blue-500" />
              </div>
              <div className="message-content">
                <div className="message-bubble typing">
                  <div className="typing-indicator">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Quick Actions */}
        <div className="quick-actions">
          <div className="quick-actions-label">
            <Lightbulb className="w-4 h-4" />
            Quick Actions
          </div>
          <div className="quick-actions-grid">
            {quickActions.map((action, index) => (
              <motion.button
                key={index}
                className="quick-action-btn"
                onClick={() => handleQuickAction(action.action)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <span className="action-icon">{action.icon}</span>
                <span className="action-text">{action.text}</span>
              </motion.button>
            ))}
          </div>
        </div>

        {/* Input */}
        <div className="chat-input-container">
          <input
            type="text"
            className="chat-input"
            placeholder="Ask Dr. Hydro anything..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
          />
          <motion.button
            className="send-btn"
            onClick={handleSend}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            disabled={!input.trim()}
          >
            <Send className="w-5 h-5" />
          </motion.button>
        </div>

        {/* AI Features Badge */}
        <div className="ai-features-badge">
          <Sparkles className="w-4 h-4" />
          <span>Powered by AI • Learns your habits • Personalizes advice</span>
        </div>
      </div>
    </motion.div>
  );
};

export default AICoach;

'use client';

import React, { useState, useEffect, useRef } from 'react';
import { 
  BookOpen, Calendar, Clock, Target, CheckCircle2, Circle, 
  Send, Sparkles, Brain, Award, TrendingUp, MessageCircle,
  ChevronRight, Star, Zap, RefreshCw, Volume2, X, Menu
} from 'lucide-react';

// Types
interface Subject {
  name: string;
  topics: string[];
  hoursNeeded: number;
}

interface Task {
  id: string;
  subject: string;
  topic: string;
  description: string;
  date: string;
  completed: boolean;
  type: 'study' | 'revision' | 'practice';
}

interface StudyPlan {
  subjects: Subject[];
  dailyHours: number;
  examDate: string;
  grade: string;
  tasks: Task[];
  daysRemaining: number;
}

interface Message {
  id: string;
  type: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

// Motivational quotes
const motivationalQuotes = [
  { en: "You're doing amazing! Keep it up! 🌟", hi: "आप बहुत अच्छा कर रहे हैं! जारी रखो! 🌟" },
  { en: "Every small step counts. You've got this! 💪", hi: "हर छोटा कदम मायने रखता है। आप कर सकते हो! 💪" },
  { en: "Believe in yourself. You're capable of great things! ✨", hi: "खुद पर भरोसा रखो। तुम महान चीजें कर सकते हो! ✨" },
  { en: "Progress, not perfection. Keep going! 🚀", hi: "प्रगति, पूर्णता नहीं। चलते रहो! 🚀" },
  { en: "You're one step closer to your goal! 🎯", hi: "आप अपने लक्ष्य के एक कदम करीब हैं! 🎯" },
  { en: "Stay focused, stay positive! 🌈", hi: "केंद्रित रहो, सकारात्मक रहो! 🌈" },
];

// Subject templates
const subjectTemplates: Record<string, string[]> = {
  'Mathematics': ['Algebra', 'Geometry', 'Trigonometry', 'Calculus', 'Statistics', 'Number Theory'],
  'Science': ['Physics', 'Chemistry', 'Biology', 'Environmental Science'],
  'Physics': ['Mechanics', 'Thermodynamics', 'Waves', 'Optics', 'Electricity', 'Magnetism'],
  'Chemistry': ['Organic Chemistry', 'Inorganic Chemistry', 'Physical Chemistry', 'Equations'],
  'Biology': ['Cell Biology', 'Genetics', 'Ecology', 'Human Anatomy', 'Plant Biology'],
  'English': ['Grammar', 'Literature', 'Writing', 'Reading Comprehension', 'Vocabulary'],
  'Hindi': ['व्याकरण', 'साहित्य', 'लेखन', 'पठन'],
  'History': ['Ancient History', 'Medieval History', 'Modern History', 'World History'],
  'Geography': ['Physical Geography', 'Human Geography', 'Maps', 'Climate'],
  'Economics': ['Microeconomics', 'Macroeconomics', 'Indian Economy', 'Statistics'],
  'Computer Science': ['Programming', 'Data Structures', 'Algorithms', 'Networking', 'Database'],
};

// Helper functions
const generateId = () => Math.random().toString(36).substr(2, 9);

const formatDate = (date: Date) => {
  return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
};

const getDaysUntil = (dateStr: string) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const examDate = new Date(dateStr);
  const diffTime = examDate.getTime() - today.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

// Main Component
export default function StudyAssistant() {
  const [step, setStep] = useState<'welcome' | 'setup' | 'dashboard'>('welcome');
  const [language, setLanguage] = useState<'en' | 'hi'>('en');
  const [grade, setGrade] = useState('');
  const [subjects, setSubjects] = useState<string[]>([]);
  const [examDate, setExamDate] = useState('');
  const [dailyHours, setDailyHours] = useState(3);
  const [studyPlan, setStudyPlan] = useState<StudyPlan | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [showChat, setShowChat] = useState(false);
  const [currentQuote, setCurrentQuote] = useState(0);
  const [selectedSubject, setSelectedSubject] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  const chatEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Initialize with welcome message
  useEffect(() => {
    if (step === 'welcome') {
      const welcomeMsg: Message = {
        id: generateId(),
        type: 'assistant',
        content: language === 'en' 
          ? "Hello! 👋 I'm StudyBuddy, your AI study assistant. I'm here to help you prepare for your exams and make studying less stressful. Ready to create your personalized study plan?"
          : "नमस्ते! 👋 मैं StudyBuddy हूं, आपका AI स्टडी असिस्टेंट। मैं आपकी परीक्षा की तैयारी में मदद करने और पढ़ाई को कम तनावपूर्ण बनाने के लिए यहां हूं। क्या आप अपना व्यक्तिगत अध्ययन योजना बनाने के लिए तैयार हैं?",
        timestamp: new Date()
      };
      setMessages([welcomeMsg]);
    }
  }, [step, language]);

  // Auto-scroll chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Rotate motivational quotes
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentQuote((prev) => (prev + 1) % motivationalQuotes.length);
    }, 10000);
    return () => clearInterval(interval);
  }, []);

  // Generate study plan
  const generateStudyPlan = () => {
    const daysRemaining = getDaysUntil(examDate);
    const totalHoursAvailable = daysRemaining * dailyHours;
    const hoursPerSubject = totalHoursAvailable / subjects.length;

    const subjectDetails: Subject[] = subjects.map(sub => ({
      name: sub,
      topics: subjectTemplates[sub] || ['Topic 1', 'Topic 2', 'Topic 3'],
      hoursNeeded: Math.round(hoursPerSubject)
    }));

    const tasks: Task[] = [];
    const startDate = new Date();
    let currentDay = 0;

    // Generate study tasks
    subjectDetails.forEach((subject, subIndex) => {
      subject.topics.forEach((topic, topicIndex) => {
        const taskDate = new Date(startDate);
        taskDate.setDate(startDate.getDate() + currentDay);
        
        tasks.push({
          id: generateId(),
          subject: subject.name,
          topic: topic,
          description: language === 'en' 
            ? `Study ${topic} in ${subject.name}` 
            : `${subject.name} में ${topic} पढ़ें`,
          date: taskDate.toISOString().split('T')[0],
          completed: false,
          type: 'study'
        });

        // Add revision task for every 3rd topic
        if ((topicIndex + 1) % 3 === 0) {
          const revisionDate = new Date(taskDate);
          revisionDate.setDate(taskDate.getDate() + 3);
          tasks.push({
            id: generateId(),
            subject: subject.name,
            topic: `Revision: ${subject.topics.slice(Math.max(0, topicIndex - 2), topicIndex + 1).join(', ')}`,
            description: language === 'en'
              ? `Revise recent ${subject.name} topics`
              : `हाल के ${subject.name} विषयों की समीक्षा करें`,
            date: revisionDate.toISOString().split('T')[0],
            completed: false,
            type: 'revision'
          });
        }

        currentDay = (currentDay + 1) % (daysRemaining - 7);
      });
    });

    // Add weekly practice tests
    for (let week = 1; week <= Math.floor(daysRemaining / 7); week++) {
      const practiceDate = new Date(startDate);
      practiceDate.setDate(startDate.getDate() + (week * 7) - 1);
      tasks.push({
        id: generateId(),
        subject: 'All Subjects',
        topic: language === 'en' ? `Week ${week} Practice Test` : `सप्ताह ${week} अभ्यास परीक्षा`,
        description: language === 'en'
          ? 'Complete practice test for all covered topics'
          : 'सभी कवर किए गए विषयों के लिए अभ्यास परीक्षा पूरी करें',
        date: practiceDate.toISOString().split('T')[0],
        completed: false,
        type: 'practice'
      });
    }

    // Sort tasks by date
    tasks.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    const plan: StudyPlan = {
      subjects: subjectDetails,
      dailyHours,
      examDate,
      grade,
      tasks,
      daysRemaining
    };

    setStudyPlan(plan);
    setStep('dashboard');

    // Add confirmation message
    const confirmMsg: Message = {
      id: generateId(),
      type: 'assistant',
      content: language === 'en'
        ? `Great! I've created your personalized study plan! 🎉\n\n📚 ${subjects.length} subjects\n📅 ${daysRemaining} days until exam\n⏰ ${dailyHours} hours daily study\n✅ ${tasks.length} tasks scheduled\n\nYou've got this! Let's start your journey to success!`
        : `बहुत बढ़िया! मैंने आपकी व्यक्तिगत अध्ययन योजना बना दी है! 🎉\n\n📚 ${subjects.length} विषय\n📅 परीक्षा तक ${daysRemaining} दिन\n⏰ ${dailyHours} घंटे रोज़ाना पढ़ाई\n✅ ${tasks.length} कार्य निर्धारित\n\nआप कर सकते हो! चलो सफलता की यात्रा शुरू करते हैं!`,
      timestamp: new Date()
    };
    setMessages(prev => [...prev, confirmMsg]);
  };

  // Toggle task completion
  const toggleTask = (taskId: string) => {
    if (!studyPlan) return;
    
    const updatedTasks = studyPlan.tasks.map(task => 
      task.id === taskId ? { ...task, completed: !task.completed } : task
    );
    
    setStudyPlan({ ...studyPlan, tasks: updatedTasks });
    
    const task = studyPlan.tasks.find(t => t.id === taskId);
    if (task && !task.completed) {
      const quote = motivationalQuotes[Math.floor(Math.random() * motivationalQuotes.length)];
      const congratsMsg: Message = {
        id: generateId(),
        type: 'assistant',
        content: language === 'en' 
          ? `✅ Task completed! ${quote.en}` 
          : `✅ कार्य पूर्ण! ${quote.hi}`,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, congratsMsg]);
    }
  };

  // Handle chat input
  const handleSendMessage = () => {
    if (!inputMessage.trim()) return;

    const userMsg: Message = {
      id: generateId(),
      type: 'user',
      content: inputMessage,
      timestamp: new Date()
    };
    setMessages(prev => [...prev, userMsg]);

    // Generate AI response
    setTimeout(() => {
      const response = generateResponse(inputMessage);
      const aiMsg: Message = {
        id: generateId(),
        type: 'assistant',
        content: response,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, aiMsg]);
    }, 500);

    setInputMessage('');
  };

  // Generate contextual response
  const generateResponse = (input: string): string => {
    const lowerInput = input.toLowerCase();
    
    // Help with subjects
    if (lowerInput.includes('explain') || lowerInput.includes('what is') || lowerInput.includes('how to') || lowerInput.includes('समझाओ')) {
      if (lowerInput.includes('algebra') || lowerInput.includes('बीजगणित')) {
        return language === 'en'
          ? "📐 **Algebra Basics:**\n\nAlgebra uses letters (like x, y) to represent unknown numbers.\n\n**Key concepts:**\n• Variables: Letters representing numbers\n• Equations: Mathematical statements with = sign\n• Solve: Find the value of unknowns\n\n**Example:**\nIf 2x + 3 = 7\nThen 2x = 4\nSo x = 2\n\nWould you like me to explain any specific topic?"
          : "📐 **बीजगणित की मूल बातें:**\n\nबीजगणित में अक्षरों (जैसे x, y) का उपयोग अज्ञात संख्याओं के लिए होता है।\n\n**मुख्य अवधारणाएं:**\n• चर: संख्याओं का प्रतिनिधित्व करने वाले अक्षर\n• समीकरण: = चिह्न वाले गणितीय कथन\n• हल करें: अज्ञात का मान ज्ञात करें\n\n**उदाहरण:**\nयदि 2x + 3 = 7\nतो 2x = 4\nइसलिए x = 2\n\nक्या आप किसी विशेष विषय को समझाना चाहेंगे?";
      }
      if (lowerInput.includes('physics') || lowerInput.includes('भौतिकी')) {
        return language === 'en'
          ? "⚛️ **Physics Overview:**\n\nPhysics studies how the universe works!\n\n**Main branches:**\n• Mechanics: Motion & forces\n• Thermodynamics: Heat & energy\n• Waves: Sound & light\n• Electricity: Charges & currents\n\n**Remember:** Physics is about understanding patterns in nature. Start with formulas, understand their meaning!\n\nWhich area would you like to explore?"
          : "⚛️ **भौतिकी का अवलोकन:**\n\nभौतिकी अध्ययन करती है कि ब्रह्मांड कैसे काम करता है!\n\n**मुख्य शाखाएं:**\n• यांत्रिकी: गति और बल\n• ऊष्मागतिकी: ताप और ऊर्जा\n• तरंगें: ध्वनि और प्रकाश\n• बिजली: आवेश और धाराएं\n\n**याद रखें:** भौतिकी प्रकृति में पैटर्न को समझने के बारे में है!\n\nआप कौन सा क्षेत्र खोजना चाहेंगे?";
      }
      return language === 'en'
        ? "I'd be happy to help explain that! 📚 Could you tell me which specific topic or concept you'd like me to explain? I'll break it down into simple, easy-to-understand parts."
        : "मुझे समझाने में खुशी होगी! 📚 क्या आप बता सकते हैं कि आप किस विशेष विषय को समझना चाहते हैं? मैं इसे सरल भागों में तोड़ दूंगा।";
    }

    // Feeling overwhelmed
    if (lowerInput.includes('stressed') || lowerInput.includes('overwhelmed') || lowerInput.includes('tired') || lowerInput.includes('थका') || lowerInput.includes('तनाव')) {
      return language === 'en'
        ? "😊 I understand how you feel. It's okay to take a break!\n\n**Quick tips:**\n• Take 5-10 min break\n• Deep breathing: 4 in, 4 hold, 4 out\n• Stretch your body\n• Drink some water\n\nRemember: Progress > Perfection!\n\nWould you like me to adjust your study plan to be more manageable?"
        : "😊 मैं समझता हूं आप कैसा महसूस कर रहे हैं। ब्रेक लेना ठीक है!\n\n**त्वरित सुझाव:**\n• 5-10 मिनट का ब्रेक लें\n• गहरी सांस: 4 अंदर, 4 रोकें, 4 बाहर\n• अपने शरीर को स्ट्रेच करें\n• पानी पिएं\n\nयाद रखें: प्रगति > पूर्णता!\n\nक्या आप चाहते हैं कि मैं आपकी अध्ययन योजना को और आसान बना दूं?";
    }

    // Progress check
    if (lowerInput.includes('progress') || lowerInput.includes('how am i doing') || lowerInput.includes('प्रगति')) {
      if (studyPlan) {
        const completed = studyPlan.tasks.filter(t => t.completed).length;
        const total = studyPlan.tasks.length;
        const percentage = Math.round((completed / total) * 100);
        return language === 'en'
          ? `📊 **Your Progress:**\n\n✅ Completed: ${completed}/${total} tasks (${percentage}%)\n📅 Days remaining: ${getDaysUntil(studyPlan.examDate)}\n\n${percentage >= 50 ? "You're doing great! Keep up the momentum! 🚀" : "You're making progress! Every task counts! 💪"}`
          : `📊 **आपकी प्रगति:**\n\n✅ पूर्ण: ${completed}/${total} कार्य (${percentage}%)\n📅 शेष दिन: ${getDaysUntil(studyPlan.examDate)}\n\n${percentage >= 50 ? "आप बहुत अच्छा कर रहे हैं! 🚀" : "आप प्रगति कर रहे हैं! हर कार्य मायने रखता है! 💪"}`;
      }
    }

    // Default encouraging response
    const responses = language === 'en' ? [
      "I'm here to help! 😊 Feel free to ask me about any subject, concept, or if you need study tips!",
      "Great question! Let me know if you'd like me to explain any topic in detail or help adjust your study plan.",
      "You're doing well by staying engaged! What would you like to focus on?",
    ] : [
      "मैं मदद के लिए यहां हूं! 😊 किसी भी विषय या अवधारणा के बारे में पूछें!",
      "बढ़िया सवाल! बताएं कि क्या आप किसी विषय को विस्तार से समझना चाहते हैं।",
      "आप अच्छा कर रहे हैं! आप किस पर ध्यान देना चाहेंगे?",
    ];
    
    return responses[Math.floor(Math.random() * responses.length)];
  };

  // Calculate progress
  const getProgress = () => {
    if (!studyPlan) return 0;
    const completed = studyPlan.tasks.filter(t => t.completed).length;
    return Math.round((completed / studyPlan.tasks.length) * 100);
  };

  // Get today's tasks
  const getTodaysTasks = () => {
    if (!studyPlan) return [];
    const today = new Date().toISOString().split('T')[0];
    return studyPlan.tasks.filter(t => t.date === today);
  };

  // Get upcoming tasks
  const getUpcomingTasks = () => {
    if (!studyPlan) return [];
    const today = new Date().toISOString().split('T')[0];
    return studyPlan.tasks
      .filter(t => t.date >= today && !t.completed)
      .slice(0, 5);
  };

  // Available subjects list
  const availableSubjects = [
    'Mathematics', 'Science', 'Physics', 'Chemistry', 'Biology',
    'English', 'Hindi', 'History', 'Geography', 'Economics', 'Computer Science'
  ];

  // Render Welcome Screen
  if (step === 'welcome') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-accent-50 flex items-center justify-center p-4">
        <div className="max-w-2xl w-full">
          <div className="text-center mb-8 animate-fade-in">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-primary-500 to-accent-500 rounded-full mb-4 shadow-lg">
              <BookOpen className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-4xl font-bold gradient-text mb-2">StudyBuddy</h1>
            <p className="text-gray-600 text-lg">
              {language === 'en' ? 'Your AI Study Assistant' : 'आपका AI स्टडी असिस्टेंट'}
            </p>
          </div>

          <div className="bg-white rounded-2xl shadow-xl p-8 mb-6">
            <div className="flex justify-center gap-4 mb-8">
              <button
                onClick={() => setLanguage('en')}
                className={`px-6 py-3 rounded-lg font-medium transition-all ${
                  language === 'en'
                    ? 'bg-primary-500 text-white shadow-lg shadow-primary-200'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                English
              </button>
              <button
                onClick={() => setLanguage('hi')}
                className={`px-6 py-3 rounded-lg font-medium transition-all ${
                  language === 'hi'
                    ? 'bg-primary-500 text-white shadow-lg shadow-primary-200'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                हिंदी
              </button>
            </div>

            <div className="space-y-4 mb-8">
              {messages.map(msg => (
                <div key={msg.id} className={`chat-bubble p-4 rounded-xl ${
                  msg.type === 'assistant' 
                    ? 'bg-gradient-to-r from-primary-50 to-accent-50 border border-primary-100' 
                    : 'bg-gray-100'
                }`}>
                  <div className="flex items-start gap-3">
                    {msg.type === 'assistant' && (
                      <div className="w-8 h-8 bg-gradient-to-r from-primary-500 to-accent-500 rounded-full flex items-center justify-center flex-shrink-0">
                        <Sparkles className="w-4 h-4 text-white" />
                      </div>
                    )}
                    <p className="text-gray-700 whitespace-pre-line">{msg.content}</p>
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={() => setStep('setup')}
              className="w-full py-4 bg-gradient-to-r from-primary-500 to-accent-500 text-white rounded-xl font-semibold text-lg hover:shadow-lg hover:shadow-primary-200 transition-all flex items-center justify-center gap-2"
            >
              {language === 'en' ? "Let's Get Started" : "चलो शुरू करें"}
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          <div className="flex justify-center gap-6 text-sm text-gray-500">
            <div className="flex items-center gap-2">
              <Target className="w-4 h-4" />
              <span>{language === 'en' ? 'Personalized Plans' : 'व्यक्तिगत योजनाएं'}</span>
            </div>
            <div className="flex items-center gap-2">
              <Brain className="w-4 h-4" />
              <span>{language === 'en' ? 'Smart Scheduling' : 'स्मार्ट शेड्यूलिंग'}</span>
            </div>
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4" />
              <span>{language === 'en' ? 'Track Progress' : 'प्रगति ट्रैक करें'}</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Render Setup Screen
  if (step === 'setup') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-accent-50 py-8 px-4">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-800 mb-2">
              {language === 'en' ? 'Setup Your Study Plan' : 'अपनी अध्ययन योजना सेट करें'}
            </h1>
            <p className="text-gray-600">
              {language === 'en' 
                ? "Tell me about your studies, and I'll create a personalized plan for you!"
                : "मुझे अपनी पढ़ाई के बारे में बताएं, और मैं आपके लिए एक व्यक्तिगत योजना बनाऊंगा!"}
            </p>
          </div>

          <div className="bg-white rounded-2xl shadow-xl p-8 space-y-6">
            {/* Grade Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {language === 'en' ? '📚 Your Class/Grade' : '📚 आपकी कक्षा'}
              </label>
              <select
                value={grade}
                onChange={(e) => setGrade(e.target.value)}
                className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
              >
                <option value="">{language === 'en' ? 'Select your grade' : 'अपनी कक्षा चुनें'}</option>
                {[6, 7, 8, 9, 10, 11, 12].map(g => (
                  <option key={g} value={g}>{language === 'en' ? `Grade ${g}` : `कक्षा ${g}`}</option>
                ))}
                <option value="college">{language === 'en' ? 'College/University' : 'कॉलेज/विश्वविद्यालय'}</option>
              </select>
            </div>

            {/* Subject Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {language === 'en' ? '📖 Select Your Subjects' : '📖 अपने विषय चुनें'}
              </label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                {availableSubjects.map(sub => (
                  <button
                    key={sub}
                    onClick={() => {
                      setSubjects(prev => 
                        prev.includes(sub) 
                          ? prev.filter(s => s !== sub)
                          : [...prev, sub]
                      );
                    }}
                    className={`p-3 rounded-lg text-sm font-medium transition-all ${
                      subjects.includes(sub)
                        ? 'bg-primary-500 text-white shadow-lg shadow-primary-200'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {sub}
                  </button>
                ))}
              </div>
              {subjects.length > 0 && (
                <p className="mt-2 text-sm text-primary-600">
                  {language === 'en' 
                    ? `${subjects.length} subject(s) selected`
                    : `${subjects.length} विषय चुने गए`}
                </p>
              )}
            </div>

            {/* Exam Date */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {language === 'en' ? '📅 Exam Date' : '📅 परीक्षा की तारीख'}
              </label>
              <input
                type="date"
                value={examDate}
                onChange={(e) => setExamDate(e.target.value)}
                min={new Date().toISOString().split('T')[0]}
                className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
              />
            </div>

            {/* Daily Study Hours */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {language === 'en' 
                  ? `⏰ Daily Study Hours: ${dailyHours} hours`
                  : `⏰ रोज़ाना पढ़ाई के घंटे: ${dailyHours} घंटे`}
              </label>
              <input
                type="range"
                min="1"
                max="8"
                value={dailyHours}
                onChange={(e) => setDailyHours(Number(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary-500"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>1 {language === 'en' ? 'hour' : 'घंटा'}</span>
                <span>8 {language === 'en' ? 'hours' : 'घंटे'}</span>
              </div>
            </div>

            {/* Generate Plan Button */}
            <button
              onClick={generateStudyPlan}
              disabled={!grade || subjects.length === 0 || !examDate}
              className={`w-full py-4 rounded-xl font-semibold text-lg flex items-center justify-center gap-2 transition-all ${
                grade && subjects.length > 0 && examDate
                  ? 'bg-gradient-to-r from-primary-500 to-accent-500 text-white hover:shadow-lg hover:shadow-primary-200'
                  : 'bg-gray-200 text-gray-400 cursor-not-allowed'
              }`}
            >
              <Sparkles className="w-5 h-5" />
              {language === 'en' ? 'Generate My Study Plan' : 'मेरी अध्ययन योजना बनाएं'}
            </button>

            <button
              onClick={() => setStep('welcome')}
              className="w-full py-3 text-gray-500 hover:text-gray-700 transition-colors"
            >
              {language === 'en' ? '← Back' : '← वापस'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Render Dashboard
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-accent-50">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-r from-primary-500 to-accent-500 rounded-full flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-gray-800">StudyBuddy</h1>
              <p className="text-xs text-gray-500">
                {language === 'en' ? `${studyPlan?.daysRemaining} days to exam` : `परीक्षा तक ${studyPlan?.daysRemaining} दिन`}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowChat(!showChat)}
              className="p-2 rounded-lg bg-primary-100 text-primary-600 hover:bg-primary-200 transition-colors relative"
            >
              <MessageCircle className="w-5 h-5" />
              {messages.length > 0 && (
                <span className="absolute -top-1 -right-1 w-3 h-3 bg-accent-500 rounded-full"></span>
              )}
            </button>
            <button
              onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}
              className="px-3 py-2 rounded-lg bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors text-sm font-medium"
            >
              {language === 'en' ? 'हिं' : 'EN'}
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Motivational Quote */}
        <div className="bg-gradient-to-r from-primary-500 to-accent-500 rounded-2xl p-6 mb-6 text-white shadow-lg">
          <div className="flex items-center gap-3">
            <Star className="w-6 h-6 animate-pulse" />
            <p className="text-lg font-medium">
              {language === 'en' ? motivationalQuotes[currentQuote].en : motivationalQuotes[currentQuote].hi}
            </p>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-xl p-4 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-primary-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-800">{getProgress()}%</p>
                <p className="text-xs text-gray-500">{language === 'en' ? 'Progress' : 'प्रगति'}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl p-4 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-800">
                  {studyPlan?.tasks.filter(t => t.completed).length || 0}
                </p>
                <p className="text-xs text-gray-500">{language === 'en' ? 'Completed' : 'पूर्ण'}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-4 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-accent-100 rounded-lg flex items-center justify-center">
                <Calendar className="w-5 h-5 text-accent-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-800">{studyPlan?.daysRemaining || 0}</p>
                <p className="text-xs text-gray-500">{language === 'en' ? 'Days Left' : 'दिन शेष'}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-4 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center">
                <Clock className="w-5 h-5 text-yellow-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-800">{studyPlan?.dailyHours || 0}h</p>
                <p className="text-xs text-gray-500">{language === 'en' ? 'Daily' : 'रोज़ाना'}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {/* Today's Tasks */}
          <div className="md:col-span-2">
            <div className="bg-white rounded-2xl shadow-sm p-6 mb-6">
              <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <Zap className="w-5 h-5 text-yellow-500" />
                {language === 'en' ? "Today's Tasks" : "आज के कार्य"}
              </h2>
              
              {getTodaysTasks().length > 0 ? (
                <div className="space-y-3">
                  {getTodaysTasks().map(task => (
                    <div
                      key={task.id}
                      onClick={() => toggleTask(task.id)}
                      className={`task-item p-4 rounded-xl cursor-pointer transition-all ${
                        task.completed
                          ? 'bg-green-50 border border-green-200'
                          : 'bg-gray-50 border border-gray-100 hover:border-primary-200 hover:bg-primary-50'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        {task.completed ? (
                          <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0" />
                        ) : (
                          <Circle className="w-5 h-5 text-gray-400 flex-shrink-0" />
                        )}
                        <div className="flex-1">
                          <p className={`font-medium ${task.completed ? 'text-green-700 line-through' : 'text-gray-800'}`}>
                            {task.topic}
                          </p>
                          <div className="flex items-center gap-2 mt-1">
                            <span className={`text-xs px-2 py-0.5 rounded-full ${
                              task.type === 'study' ? 'bg-primary-100 text-primary-700' :
                              task.type === 'revision' ? 'bg-yellow-100 text-yellow-700' :
                              'bg-accent-100 text-accent-700'
                            }`}>
                              {task.type === 'study' ? (language === 'en' ? 'Study' : 'पढ़ाई') :
                               task.type === 'revision' ? (language === 'en' ? 'Revision' : 'दोहराई') :
                               (language === 'en' ? 'Practice' : 'अभ्यास')}
                            </span>
                            <span className="text-xs text-gray-500">{task.subject}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <Award className="w-8 h-8 text-green-500" />
                  </div>
                  <p className="text-gray-600">
                    {language === 'en' ? "No tasks for today! Great job! 🎉" : "आज कोई कार्य नहीं! बहुत बढ़िया! 🎉"}
                  </p>
                </div>
              )}
            </div>

            {/* Upcoming Tasks */}
            <div className="bg-white rounded-2xl shadow-sm p-6">
              <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-primary-500" />
                {language === 'en' ? "Upcoming Tasks" : "आगामी कार्य"}
              </h2>
              
              <div className="space-y-3">
                {getUpcomingTasks().map(task => (
                  <div
                    key={task.id}
                    onClick={() => toggleTask(task.id)}
                    className="task-item p-4 rounded-xl bg-gray-50 border border-gray-100 hover:border-primary-200 hover:bg-primary-50 cursor-pointer transition-all"
                  >
                    <div className="flex items-center gap-3">
                      <Circle className="w-5 h-5 text-gray-400 flex-shrink-0" />
                      <div className="flex-1">
                        <p className="font-medium text-gray-800">{task.topic}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-xs text-gray-500">{task.subject}</span>
                          <span className="text-xs text-gray-400">•</span>
                          <span className="text-xs text-primary-600">{formatDate(new Date(task.date))}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Subject Progress */}
            <div className="bg-white rounded-2xl shadow-sm p-6">
              <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-accent-500" />
                {language === 'en' ? "Subjects" : "विषय"}
              </h2>
              
              <div className="space-y-3">
                {studyPlan?.subjects.map(subject => {
                  const subjectTasks = studyPlan.tasks.filter(t => t.subject === subject.name);
                  const completed = subjectTasks.filter(t => t.completed).length;
                  const progress = subjectTasks.length > 0 ? (completed / subjectTasks.length) * 100 : 0;
                  
                  return (
                    <div key={subject.name} className="p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-gray-700">{subject.name}</span>
                        <span className="text-xs text-gray-500">{Math.round(progress)}%</span>
                      </div>
                      <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-primary-500 to-accent-500 rounded-full transition-all duration-500"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-2xl shadow-sm p-6">
              <h2 className="text-lg font-semibold text-gray-800 mb-4">
                {language === 'en' ? "Quick Actions" : "त्वरित कार्य"}
              </h2>
              
              <div className="space-y-2">
                <button
                  onClick={() => setShowChat(true)}
                  className="w-full p-3 text-left rounded-lg bg-primary-50 text-primary-700 hover:bg-primary-100 transition-colors flex items-center gap-2"
                >
                  <Brain className="w-5 h-5" />
                  {language === 'en' ? "Ask for help" : "मदद मांगें"}
                </button>
                <button
                  onClick={() => {
                    const msg: Message = {
                      id: generateId(),
                      type: 'assistant',
                      content: generateResponse('how am i doing'),
                      timestamp: new Date()
                    };
                    setMessages(prev => [...prev, msg]);
                    setShowChat(true);
                  }}
                  className="w-full p-3 text-left rounded-lg bg-accent-50 text-accent-700 hover:bg-accent-100 transition-colors flex items-center gap-2"
                >
                  <TrendingUp className="w-5 h-5" />
                  {language === 'en' ? "Check progress" : "प्रगति जांचें"}
                </button>
                <button
                  onClick={() => setStep('setup')}
                  className="w-full p-3 text-left rounded-lg bg-gray-50 text-gray-700 hover:bg-gray-100 transition-colors flex items-center gap-2"
                >
                  <RefreshCw className="w-5 h-5" />
                  {language === 'en' ? "Update plan" : "योजना अपडेट करें"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Chat Panel */}
      {showChat && (
        <div className="fixed inset-0 md:inset-auto md:bottom-4 md:right-4 md:w-96 md:h-[600px] bg-white md:rounded-2xl shadow-2xl flex flex-col z-50">
          <div className="flex items-center justify-between p-4 border-b bg-gradient-to-r from-primary-500 to-accent-500 md:rounded-t-2xl">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-white">StudyBuddy</h3>
                <p className="text-xs text-white/80">
                  {language === 'en' ? 'Here to help!' : 'मदद के लिए यहां!'}
                </p>
              </div>
            </div>
            <button
              onClick={() => setShowChat(false)}
              className="p-2 hover:bg-white/20 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-white" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin">
            {messages.map(msg => (
              <div
                key={msg.id}
                className={`chat-bubble flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`max-w-[85%] p-3 rounded-2xl ${
                  msg.type === 'user'
                    ? 'bg-primary-500 text-white rounded-br-none'
                    : 'bg-gray-100 text-gray-800 rounded-bl-none'
                }`}>
                  <p className="text-sm whitespace-pre-line">{msg.content}</p>
                </div>
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>

          <div className="p-4 border-t">
            <div className="flex gap-2">
              <input
                ref={inputRef}
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                placeholder={language === 'en' ? "Ask me anything..." : "कुछ भी पूछें..."}
                className="flex-1 p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all text-sm"
              />
              <button
                onClick={handleSendMessage}
                disabled={!inputMessage.trim()}
                className="p-3 bg-gradient-to-r from-primary-500 to-accent-500 text-white rounded-xl hover:shadow-lg transition-all disabled:opacity-50"
              >
                <Send className="w-5 h-5" />
              </button>
            </div>
            <div className="flex gap-2 mt-2 overflow-x-auto pb-1">
              {[
                { en: "Explain a concept", hi: "अवधारणा समझाएं" },
                { en: "I feel stressed", hi: "मुझे तनाव है" },
                { en: "Check progress", hi: "प्रगति जांचें" },
              ].map((quick, i) => (
                <button
                  key={i}
                  onClick={() => {
                    setInputMessage(language === 'en' ? quick.en : quick.hi);
                    inputRef.current?.focus();
                  }}
                  className="px-3 py-1.5 bg-gray-100 text-gray-600 rounded-full text-xs whitespace-nowrap hover:bg-gray-200 transition-colors"
                >
                  {language === 'en' ? quick.en : quick.hi}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

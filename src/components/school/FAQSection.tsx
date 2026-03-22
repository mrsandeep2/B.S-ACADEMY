import { useState, useRef } from "react";
import { motion, useInView } from "framer-motion";
import { ChevronDown } from "lucide-react";

const faqData = [
  {
    en: {
      question: "What classes does the school offer?",
      answer: "We offer education from Nursery to Class 10 with a well-structured and student-friendly learning environment.",
    },
    hi: {
      question: "स्कूल में कौन-कौन सी कक्षाएं उपलब्ध हैं?",
      answer: "हमारे स्कूल में नर्सरी से लेकर कक्षा 10 तक की शिक्षा प्रदान की जाती है।",
    },
  },
  {
    en: {
      question: "What curriculum does the school follow?",
      answer: "Our school follows a recognized curriculum that focuses on academic excellence as well as the overall development of students.",
    },
    hi: {
      question: "स्कूल कौन सा पाठ्यक्रम अपनाता है?",
      answer: "हमारा स्कूल मान्यता प्राप्त पाठ्यक्रम का पालन करता है, जो बच्चों के शैक्षणिक एवं समग्र विकास पर केंद्रित है।",
    },
  },
  {
    en: {
      question: "What are the school timings?",
      answer: "The school follows the same timing for all classes. During the summer season, classes are conducted in the morning, while in other months, the school runs in regular daytime hours.",
    },
    hi: {
      question: "स्कूल का समय क्या है?",
      answer: "स्कूल का समय सभी कक्षाओं के लिए समान होता है। गर्मी के दिनों में स्कूल सुबह (मॉर्निंग) में चलता है, जबकि अन्य दिनों में सामान्य समय के अनुसार चलता है।",
    },
  },
  {
    en: {
      question: "Does the school provide transport facilities?",
      answer: "Yes, we provide safe and reliable transport facilities covering nearby areas, with proper care and supervision.",
    },
    hi: {
      question: "क्या स्कूल में परिवहन की सुविधा है?",
      answer: "हाँ, स्कूल सुरक्षित एवं सुविधाजनक परिवहन सुविधा प्रदान करता है, जिसमें बच्चों की सुरक्षा का विशेष ध्यान रखा जाता है।",
    },
  },
  {
    en: {
      question: "How can I apply for admission?",
      answer: "You can apply for admission by filling out the form available on our website or by visiting the school office during working hours.",
    },
    hi: {
      question: "प्रवेश के लिए आवेदन कैसे करें?",
      answer: "आप हमारी वेबसाइट पर उपलब्ध फॉर्म भरकर या स्कूल कार्यालय में जाकर प्रवेश के लिए आवेदन कर सकते हैं।",
    },
  },
];

interface AccordionItemProps {
  question: string;
  answer: string;
  isOpen: boolean;
  onToggle: () => void;
}

const AccordionItem = ({ question, answer, isOpen, onToggle }: AccordionItemProps) => (
  <div className="border-b border-accent/30 last:border-b-0">
    <button
      onClick={onToggle}
      className="w-full py-4 px-4 sm:px-6 flex items-start gap-4 text-left hover:bg-accent/10 transition-colors group"
    >
      <div className="flex-1">
        <h4 className="font-semibold text-foreground text-sm sm:text-base leading-relaxed group-hover:text-accent transition-colors">
          {question}
        </h4>
      </div>
      <motion.div
        animate={{ rotate: isOpen ? 180 : 0 }}
        transition={{ duration: 0.3 }}
        className="flex-shrink-0 mt-0.5"
      >
        <ChevronDown className="h-5 w-5 text-accent" />
      </motion.div>
    </button>
    <motion.div
      initial={false}
      animate={{ height: isOpen ? "auto" : 0, opacity: isOpen ? 1 : 0 }}
      transition={{ duration: 0.3 }}
      className="overflow-hidden"
    >
      <div className="px-4 sm:px-6 pb-4 text-foreground/80 text-sm sm:text-base leading-relaxed font-body">
        {answer}
      </div>
    </motion.div>
  </div>
);

const FAQSection = () => {
  const [openIndexEn, setOpenIndexEn] = useState<number | null>(0);
  const [openIndexHi, setOpenIndexHi] = useState<number | null>(0);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section className="relative overflow-hidden bg-background py-12 md:py-16 lg:py-20" ref={ref}>
      <div className="container mx-auto px-4 md:px-8 lg:px-16">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="mb-12 text-center"
        >
          <div className="inline-block px-4 py-1.5 mb-4 bg-accent/10 rounded-full border border-accent/30">
            <span className="text-xs sm:text-sm font-semibold text-accent tracking-wider uppercase">
              FAQ
            </span>
          </div>
          <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold text-foreground mb-3 leading-tight">
            Frequently Asked <span className="text-accent">Questions</span>
          </h2>
          <p className="text-foreground/70 text-base sm:text-lg max-w-2xl mx-auto font-body">
            Quick answers in simple language.
          </p>
        </motion.div>

        {/* Parallel FAQ Columns */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 max-w-6xl mx-auto"
        >
          {/* English FAQ Column */}
          <div>
            <h3 className="text-2xl sm:text-3xl font-bold text-foreground mb-6">
              English FAQs <span className="text-accent">({faqData.length})</span>
            </h3>
            <div className="bg-accent/20 border border-accent/40 rounded-2xl overflow-hidden backdrop-blur-sm shadow-lg">
              {faqData.map((item, index) => (
                <AccordionItem
                  key={`en-${index}`}
                  question={item.en.question}
                  answer={item.en.answer}
                  isOpen={openIndexEn === index}
                  onToggle={() => setOpenIndexEn(openIndexEn === index ? null : index)}
                />
              ))}
            </div>
          </div>

          {/* Hindi FAQ Column */}
          <div>
            <h3 className="text-2xl sm:text-3xl font-bold text-foreground mb-6">
              हिंदी FAQs <span className="text-accent">({faqData.length})</span>
            </h3>
            <div className="bg-accent/20 border border-accent/40 rounded-2xl overflow-hidden backdrop-blur-sm shadow-lg">
              {faqData.map((item, index) => (
                <AccordionItem
                  key={`hi-${index}`}
                  question={item.hi.question}
                  answer={item.hi.answer}
                  isOpen={openIndexHi === index}
                  onToggle={() => setOpenIndexHi(openIndexHi === index ? null : index)}
                />
              ))}
            </div>
          </div>
        </motion.div>

        {/* Footer CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mt-12 text-center"
        >
          <p className="text-foreground/70 text-sm sm:text-base font-body mb-4">
            Have more questions? Feel free to contact us!
          </p>
          <a
            href="#contact"
            className="inline-block px-6 py-2.5 bg-accent text-white font-semibold rounded-lg hover:bg-accent/90 transition-all hover:scale-105"
          >
            Get in Touch
          </a>
        </motion.div>
      </div>

      {/* Decorative elements */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-accent/5 rounded-full -translate-y-1/2 translate-x-1/3 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-primary/5 rounded-full translate-y-1/2 -translate-x-1/3 blur-3xl pointer-events-none" />
    </section>
  );
};

export default FAQSection;

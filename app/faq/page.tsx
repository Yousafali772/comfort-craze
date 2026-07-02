'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, MessageCircle, Truck, Shield, Clock, CreditCard, Settings, RefreshCw } from 'lucide-react';

const faqCategories = [
  { id: 'general', label: 'General', icon: MessageCircle },
  { id: 'delivery', label: 'Delivery', icon: Truck },
  { id: 'warranty', label: 'Warranty', icon: Shield },
  { id: 'payment', label: 'Payment', icon: CreditCard },
  { id: 'custom', label: 'Custom Orders', icon: Settings },
  { id: 'returns', label: 'Returns', icon: RefreshCw },
];

const faqs = [
  {
    category: 'general',
    question: 'What makes Comfort Craze sofas different?',
    answer: 'Every Comfort Craze sofa is handcrafted by skilled artisans using premium materials. We use only kiln-dried hardwood frames, high-density foam, and luxury fabrics. Each piece undergoes rigorous quality checks and comes with a comprehensive 10-year warranty.',
  },
  {
    category: 'general',
    question: 'Where are your sofas manufactured?',
    answer: 'All our sofas are proudly manufactured in our state-of-the-art facility in Lahore, Pakistan. We maintain complete control over quality by keeping production in-house rather than outsourcing.',
  },
  {
    category: 'delivery',
    question: 'How long does delivery take?',
    answer: 'Standard delivery takes 2-3 weeks for in-stock items. Made-to-order and customized pieces take 4-6 weeks. We offer white-glove delivery service which includes professional installation and packaging removal.',
  },
  {
    category: 'delivery',
    question: 'Do you deliver outside Pakistan?',
    answer: 'Currently, we deliver across Pakistan only. International shipping may be available for bulk orders - please contact our sales team for more information.',
  },
  {
    category: 'delivery',
    question: 'What is white-glove delivery?',
    answer: 'White-glove delivery includes professional installation by our trained team. They will unpack, assemble (if needed), position your sofa exactly where you want it, and remove all packaging materials.',
  },
  {
    category: 'warranty',
    question: 'What does the 10-year warranty cover?',
    answer: 'Our warranty covers structural defects in the frame, foam degeneration beyond normal wear, and mechanism failures for recliner sofas. It does not cover normal wear and tear, fabric fading, or damage from misuse.',
  },
  {
    category: 'warranty',
    question: 'How do I claim warranty service?',
    answer: 'Contact our customer support with your order number and photos of the issue. Our team will assess and either send a technician for repair or arrange a replacement, depending on the nature of the defect.',
  },
  {
    category: 'payment',
    question: 'What payment methods do you accept?',
    answer: 'We accept all major credit/debit cards, net banking, UPI, EMI options from select banks, and Cash on Delivery (COD) for eligible orders. International cards are also accepted.',
  },
  {
    category: 'payment',
    question: 'Do you offer EMI options?',
    answer: 'Yes, we offer EMI options from major banks and NBFCs for orders above Rs 50,000. EMI tenure ranges from 3 to 24 months. Check the available options at checkout.',
  },
  {
    category: 'custom',
    question: 'How does the customization process work?',
    answer: 'Use our customization tool to select your preferred sofa type, dimensions, fabric, color, foam density, and additional features. Once submitted, our design team will review and provide a quote. After confirmation and payment, production begins.',
  },
  {
    category: 'custom',
    question: 'Can I change my customization after ordering?',
    answer: 'Customization changes can only be made within 24 hours of placing your order, before production begins. After production starts, changes are not possible.',
  },
  {
    category: 'custom',
    question: 'How long do custom orders take?',
    answer: 'Custom orders typically take 4-6 weeks from confirmation to delivery. Complex designs or special materials may take longer. We will provide an estimated timeline with your quote.',
  },
  {
    category: 'returns',
    question: 'What is your return policy?',
    answer: 'Standard products can be returned within 7 days of delivery if unused and in original packaging. Custom-made products are non-returnable unless there is a manufacturing defect.',
  },
  {
    category: 'returns',
    question: 'How do I initiate a return?',
    answer: 'Contact our customer support within 7 days of delivery. Provide your order number and reason for return. We will arrange pickup and process your refund within 5-7 business days of receiving the product.',
  },
];

export default function FAQPage() {
  const [activeCategory, setActiveCategory] = useState('general');
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const filteredFaqs = faqs.filter((faq) => faq.category === activeCategory);

  return (
    <div className="min-h-screen bg-background">
      <section className="py-20 bg-primary text-white">
        <div className="container-luxury text-center">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="heading-xl"
          >
            Frequently Asked Questions
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-white/70 mt-4 max-w-xl mx-auto"
          >
            Find answers to common questions about Comfort Craze products and services
          </motion.p>
        </div>
      </section>

      <section className="section-padding">
        <div className="container-luxury">
          <div className="flex flex-wrap justify-center gap-3 mb-12">
            {faqCategories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`flex items-center gap-2 px-5 py-3 rounded-xl transition-colors ${
                  activeCategory === cat.id
                    ? 'bg-primary text-white'
                    : 'bg-white text-text-light hover:bg-accent/10'
                }`}
              >
                <cat.icon className="w-5 h-5" />
                <span className="font-medium">{cat.label}</span>
              </button>
            ))}
          </div>

          <div className="max-w-3xl mx-auto">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeCategory}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-4"
              >
                {filteredFaqs.map((faq, index) => (
                  <div
                    key={index}
                    className="bg-white rounded-2xl shadow-soft overflow-hidden"
                  >
                    <button
                      onClick={() => setOpenIndex(openIndex === index ? null : index)}
                      className="w-full flex items-center justify-between p-6 text-left"
                    >
                      <span className="font-semibold text-primary pr-8">{faq.question}</span>
                      <ChevronDown
                        className={`w-5 h-5 text-accent flex-shrink-0 transition-transform ${
                          openIndex === index ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    <AnimatePresence>
                      {openIndex === index && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                        >
                          <div className="px-6 pb-6 pt-0 text-text-light">
                            {faq.answer}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ))}
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="mt-16 text-center bg-white rounded-2xl shadow-soft p-8 max-w-xl mx-auto">
            <MessageCircle className="w-12 h-12 text-accent mx-auto mb-4" />
            <h3 className="heading-sm mb-2">Still have questions?</h3>
            <p className="text-text-light mb-6">
              Our customer support team is here to help you
            </p>
            <a href="/contact" className="btn-primary">
              Contact Us
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}

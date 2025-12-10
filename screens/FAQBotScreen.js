// src/screens/FAQBotScreen.js
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import axios from 'axios';
import { COLORS } from '../constants/colors';
import Header from '../components/common/Header';
import Card from '../components/common/Card';
import { EXPO_PUBLIC_GEMINI_API_KEY } from '@env'; // ✅ Make sure .env is configured properly

const FAQBotScreen = () => {
  const [messages, setMessages] = useState([
    {
      sender: 'bot',
      text: '👋 Hi! I’m Mira — your PCOD Health Assistant powered by Gemini. Ask me anything about PCOD, your cycle, or general health!',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  // 🔹 Offline fallback answers if Gemini fails
  const faqAnswers = [
    { q: ['pcod', 'pcos'], a: 'PCOD (Polycystic Ovarian Disease) is a hormonal disorder affecting the ovaries, causing irregular periods, acne, and weight gain.' },
    { q: ['symptoms', 'signs'], a: 'Common PCOD symptoms: irregular periods, acne, hair fall, weight gain, and mood swings.' },
    { q: ['diet', 'food'], a: 'Eat high-fiber foods, lean proteins, and avoid processed sugar for better PCOD control.' },
    { q: ['exercise', 'workout'], a: 'Yoga, cardio, or strength training 3–5 times a week help balance hormones.' },
    { q: ['treatment', 'medicine'], a: 'PCOD treatment involves lifestyle changes and sometimes medication under a doctor’s supervision.' },
    { q: ['period', 'cycle'], a: 'A healthy cycle is about 28 days. PCOD may cause delays or missed periods.' },
    { q: ['fertility', 'pregnant'], a: 'Many women with PCOD can conceive with proper lifestyle changes and medical help.' },
    { q: ['doctor', 'checkup'], a: 'Visit your gynecologist every 6 months if you have PCOD or irregular periods.' },
    { q: ['bye', 'thank'], a: 'You’re welcome! 💜 Stay healthy and take care!' },
  ];

  // 🔹 Handle message send and AI reply
  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage = { sender: 'user', text: input.trim() };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      // ✅ Correct Gemini 2.5 Flash API call
      const response = await axios.post(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${EXPO_PUBLIC_GEMINI_API_KEY}`,
        {
          contents: [
            {
              role: 'user',
              parts: [
                {
                  text: `
You are "Mira", a helpful and kind PCOD health assistant.
If the question is about PCOD, health, or periods, answer accurately and empathetically.
If it’s general, answer politely as an AI assistant.
User: ${input}`,
                },
              ],
            },
          ],
        },
        {
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      const botText =
        response.data?.candidates?.[0]?.content?.parts?.[0]?.text ||
        "Hmm 🤔 I couldn't find an answer. Try rephrasing your question!";

      setMessages((prev) => [...prev, { sender: 'bot', text: botText }]);
    } catch (error) {
      console.error('Gemini API Error:', error.response?.data || error.message);

      // 🩺 Fallback: Local FAQ
      const lowerInput = input.toLowerCase();
      let reply = "Hmm 🤔 I'm not sure about that. Try asking about PCOD, diet, or periods.";

      for (const faq of faqAnswers) {
        if (faq.q.some((keyword) => lowerInput.includes(keyword))) {
          reply = faq.a;
          break;
        }
      }

      setMessages((prev) => [...prev, { sender: 'bot', text: reply }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Header
        title="FAQ Bot 🤖"
        subtitle="Powered by Gemini AI"
        gradient={COLORS.gradientTertiary}
      />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <Card style={{ flex: 1 }}>
          <ScrollView
            style={styles.chatContainer}
            contentContainerStyle={{ paddingVertical: 10 }}
          >
            {messages.map((msg, index) => (
              <View
                key={index}
                style={[
                  styles.messageBubble,
                  msg.sender === 'user' ? styles.userBubble : styles.botBubble,
                ]}
              >
                <Text
                  style={[
                    styles.messageText,
                    msg.sender === 'user' ? styles.userText : styles.botText,
                  ]}
                >
                  {msg.text}
                </Text>
              </View>
            ))}

            {loading && (
              <View style={[styles.messageBubble, styles.botBubble]}>
                <ActivityIndicator color={COLORS.primary} size="small" />
                <Text style={[styles.messageText, styles.botText, { marginTop: 6 }]}>
                  Mira is thinking...
                </Text>
              </View>
            )}
          </ScrollView>

          {/* Input Section */}
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              placeholder="Type your question..."
              placeholderTextColor="#aaa"
              value={input}
              onChangeText={setInput}
            />
            <TouchableOpacity onPress={handleSend} disabled={loading}>
              <LinearGradient
                colors={COLORS.gradientPrimary}
                style={styles.sendButton}
              >
                <Text style={styles.sendText}>➤</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </Card>
      </KeyboardAvoidingView>
    </View>
  );
};

// --- Styles ---
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  chatContainer: { paddingHorizontal: 12 },
  messageBubble: {
    maxWidth: '75%',
    borderRadius: 16,
    padding: 12,
    marginVertical: 6,
  },
  userBubble: {
    alignSelf: 'flex-end',
    backgroundColor: COLORS.primary,
    borderBottomRightRadius: 0,
  },
  botBubble: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.lightBackground,
    borderBottomLeftRadius: 0,
  },
  messageText: { fontSize: 15, lineHeight: 20 },
  userText: { color: COLORS.textWhite },
  botText: { color: COLORS.textPrimary },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    padding: 10,
  },
  input: {
    flex: 1,
    backgroundColor: COLORS.lightBackground,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    color: COLORS.textPrimary,
  },
  sendButton: {
    marginLeft: 10,
    padding: 12,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendText: { color: COLORS.textWhite, fontSize: 18 },
});

export default FAQBotScreen;
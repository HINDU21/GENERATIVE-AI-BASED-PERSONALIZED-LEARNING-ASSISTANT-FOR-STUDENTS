import axios from "axios";
import { Difficulty, QuizQuestion, DailyPlan } from "../types";

// 🔥 Qwen (Ollama) Model Wrapper
class AIModel {
  static async generate(prompt: string, maxTokens = 600) {
    try {
      const res = await axios.post("http://localhost:11434/api/generate", {
        model: "qwen:1.8b", // ✅ FAST MODEL
        prompt,
        stream: false,
        options: {
          num_predict: maxTokens,
          temperature: 0.7,
          top_p: 0.9,
          repeat_penalty: 1.1,
          stop: [] // 🔥 prevents early stopping
}
      });

      return res.data.response;
    } catch (error) {
      console.error("Ollama Error:", error);
      return "AI is not responding. Make sure Ollama is running.";
    }
  }
}

// 🧠 Doubt Solving
export const getDoubtSolvingResponse = async (
  parts: any[],
  history: { role: string; parts: { text: string }[] }[]
) => {
  const lastUserMessage =
    parts.find((p) => p.text)?.text || "Explain this topic.";

  try {
    // 🔥 IMPROVED PROMPT
    const prompt = `
Answer the question clearly and completely.

IMPORTANT:
- Do not stop mid-sentence
- Always end with a proper conclusion
- Ensure the answer is complete

Question: ${lastUserMessage}
`;

    // 🔥 INCREASED TOKENS
    return await AIModel.generate(prompt, 800);
  } catch {
    return "AI Error. Please try again.";
  }
};

// 📝 Generate Quiz
// 📝 Generate Quiz
export const generateQuiz = async (
  topic: string,
  difficulty: Difficulty,
  count: number
): Promise<QuizQuestion[]> => {
  try {
    const prompt = `
Generate ${count} MCQs on ${topic} (${difficulty}).

Format:
Q1: Question
1. Option
2. Option
3. Option
4. Option
Correct: number
Exp: explanation
`;

    const responseText = await AIModel.generate(prompt, 500);

    console.log("QUIZ RAW:", responseText);

    const questions: QuizQuestion[] = [];

    const blocks = responseText.split(/Q\d*:|Q:|\d+\./).filter(b => b.trim());

    blocks.forEach((block) => {
      const lines = block
        .split("\n")
        .map(l => l.trim())
        .filter(Boolean);

      if (lines.length < 5) return;

      const questionText = lines[0];

      const options = lines
        .filter(l => /^[1-4]/.test(l))
        .slice(0, 4)
        .map(o => o.replace(/^[1-4][\.\):]?\s*/, ""));

      let correctAnswer = 0;
      const correctLine = lines.find(l => l.toLowerCase().includes("correct"));
      if (correctLine) {
        const match = correctLine.match(/\d/);
        if (match) correctAnswer = parseInt(match[0]) - 1;
      }

      let explanation = "Correct answer.";
      const expLine = lines.find(l => l.toLowerCase().includes("exp"));
      if (expLine) {
        explanation = expLine.replace(/exp:\s*/i, "");
      }

      if (questionText && options.length === 4) {
        questions.push({
          question: questionText,
          options,
          correctAnswer,
          explanation,
        });
      }
    });

    // 🔥 FALLBACK (NO WHITE SCREEN)
    if (questions.length === 0) {
      return [
        {
          question: "Sample Question (AI parsing failed)",
          options: ["Option 1", "Option 2", "Option 3", "Option 4"],
          correctAnswer: 0,
          explanation: "Fallback question",
        },
      ];
    }

    return questions.slice(0, count);
  } catch (error) {
    console.error(error);
    return [
      {
        question: "Error generating quiz",
        options: ["Retry", "Check model", "Restart server", "Debug"],
        correctAnswer: 0,
        explanation: "Something went wrong",
      },
    ];
  }
};


// 📄 Summarize Notes
export const summarizeNotes = async (text: string) => {
  try {
    const prompt = `Summarize in 3 bullet points:\n${text.substring(0, 800)}`;

    // 🔥 INCREASED TOKENS
    const summary = await AIModel.generate(prompt, 250);

    return `# 📝 AI Summary\n\n${summary}\n\n*(Qwen AI)*`;
  } catch {
    return "Summary failed.";
  }
};

// 📅 Generate Study Plan
export const generateStudyPlan = async (
  examName: string,
  daysRemaining: number,
  dailyHours: number
): Promise<DailyPlan[]> => {
  const daysToPlan = Math.min(daysRemaining, 7);
  const plans: DailyPlan[] = [];

  try {
    const prompt = `Give ${daysToPlan} study topics for ${examName}`;

    // 🔥 INCREASED TOKENS
    const response = await AIModel.generate(prompt, 300);

    const topics = response
      .split("\n")
      .map((t) => t.trim())
      .filter((t) => t.length > 3);

    for (let i = 0; i < daysToPlan; i++) {
      plans.push({
        day: `Day ${i + 1}`,
        tasks: [
          {
            time: "Morning",
            task: `Study: ${topics[i] || "Topic " + (i + 1)}`,
            priority: "High",
          },
          {
            time: "Afternoon",
            task: "Practice questions",
            priority: "Medium",
          },
          {
            time: "Evening",
            task: "Revision",
            priority: "Low",
          },
        ],
      });
    }
  } catch {
    for (let i = 1; i <= daysToPlan; i++) {
      plans.push({
        day: `Day ${i}`,
        tasks: [
          {
            time: "All Day",
            task: `Focus on ${examName}`,
            priority: "High",
          },
        ],
      });
    }
  }

  return plans;
};
import Material from "../models/material.models.js";
import fetch from "node-fetch"; // Install: npm i node-fetch@3
import dotenv from "dotenv";
dotenv.config();

const OPENROUTER_KEY = process.env.AI_KEY; // Your OpenRouter API key

// 🧩 Get AI-generated summary of a file
export const getFileSummary = async (req, res) => {
  try {
    const { fileId } = req.params;

    const material = await Material.findById(fileId);
    if (!material) return res.status(404).json({ message: "File not found" });

    const prompt = `Summarize the following content:\n\n${material.title}\n${material.description}`;

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${OPENROUTER_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "openai/gpt-4o",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.5,
        max_tokens: 400,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(errText);
    }

    const data = await response.json();
    const summary = data?.choices?.[0]?.message?.content || "No summary returned";

    res.status(200).json({ success: true, summary });
  } catch (err) {
    console.error("❌ getFileSummary Error:", err.message);
    res.status(500).json({ message: "AI Summary failed", error: err.message });
  }
};

// 🧩 Get AI-generated quiz of a file
export const getFileQuiz = async (req, res) => {
  try {
    const { fileId } = req.params;

    const material = await Material.findById(fileId);
    if (!material) return res.status(404).json({ message: "File not found" });

    const prompt = `Create a 5-question multiple choice quiz based on:\n\n${material.title}\n${material.description}`;

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${OPENROUTER_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "openai/gpt-4o",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.5,
        max_tokens: 500,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(errText);
    }

    const data = await response.json();
    const quiz = data?.choices?.[0]?.message?.content || "No quiz returned";

    res.status(200).json({ success: true, quiz });
  } catch (err) {
    console.error("❌ getFileQuiz Error:", err.message);
    res.status(500).json({ message: "AI Quiz failed", error: err.message });
  }
};

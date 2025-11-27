import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Using the fixed message as requested
const FIXED_MESSAGE = "Fabulous birthday Nimra Chachi! Hope your day is full of fun and laughter. Just enjoy your day and take it easy! Wishing you a great and happy year ahead! 🎉🎂🥳";

export const generateBirthdayMission = async (): Promise<string> => {
  // We return the fixed message directly to ensure it is exactly what was requested.
  return FIXED_MESSAGE;
};
import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import {
  evaluateFourSkillsLocally,
  evaluateSpeechLocally,
} from './src/utils/localEvaluator.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

interface EvaluateSpeechRequest {
  sentence?: string;
  promptQuestion?: string;
  unitTitle?: string;
  topicEn?: string;
  level?: string;
  domain?: 'general' | 'business' | 'banking';
  targetWords?: string[];
  targetVocabEntries?: Array<{ word: string; variants?: string[] }>;
  uiLang?: 'en' | 'ar';
}

const evaluationSchema = {
  type: 'object',
  properties: {
    grammar: {
      type: 'object',
      properties: {
        isCorrect: {
          type: 'boolean',
          description: 'True if the English sentence has no grammatical errors.',
        },
        correctedSentence: {
          type: 'string',
          description: 'The grammatically corrected English sentence (or the original sentence if already correct).',
        },
        errorHighlights: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              original: { type: 'string' },
              correction: { type: 'string' },
            },
            required: ['original', 'correction'],
          },
          description: 'Specific short grammatical phrases that were corrected.',
        },
        explanation: {
          type: 'string',
          description: 'Clear, encouraging explanation of grammar accuracy or fixes in the requested UI language (English or Arabic).',
        },
      },
      required: ['isCorrect', 'correctedSentence', 'errorHighlights', 'explanation'],
    },
    naturalness: {
      type: 'object',
      properties: {
        isNatural: {
          type: 'boolean',
          description: 'True if the phrasing sounds natural and idiomatic to a native English speaker.',
        },
        unnaturalPhrase: {
          type: 'string',
          description: 'The exact phrase that sounds stiff, translated literally, or unnatural (empty string if already natural).',
        },
        nativeAlternativePhrase: {
          type: 'string',
          description: 'The natural, idiomatic replacement phrase (empty string if already natural).',
        },
        fixedSentence: {
          type: 'string',
          description: 'The full English sentence rewritten to sound natural and fluent.',
        },
        explanation: {
          type: 'string',
          description: 'Explanation of why a native speaker prefers this phrasing, written in the requested UI language (English or Arabic).',
        },
      },
      required: ['isNatural', 'unnaturalPhrase', 'nativeAlternativePhrase', 'fixedSentence', 'explanation'],
    },
    targetWordsUsed: {
      type: 'array',
      items: { type: 'string' },
      description: 'Subset of the provided target vocabulary words (exact base forms from the targetWords list) that appeared in the user sentence (including inflected forms).',
    },
    encouragement: {
      type: 'string',
      description: 'A short, warm, academic encouragement or follow-up tip in the requested UI language.',
    },
  },
  required: ['grammar', 'naturalness', 'targetWordsUsed', 'encouragement'],
};

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/evaluate-speech', async (req, res) => {
    const body = req.body as EvaluateSpeechRequest;
    const sentence = typeof body.sentence === 'string' ? body.sentence.trim() : '';
    const promptQuestion = typeof body.promptQuestion === 'string' ? body.promptQuestion.trim() : '';
    const unitTitle = typeof body.unitTitle === 'string' ? body.unitTitle.trim() : '';
    const topicEn = typeof body.topicEn === 'string' ? body.topicEn.trim() : '';
    const level = typeof body.level === 'string' ? body.level.trim() : 'B1';
    const domain =
      body.domain === 'banking' || body.domain === 'business' ? body.domain : 'general';
    const targetWords = Array.isArray(body.targetWords)
      ? body.targetWords.filter((w): w is string => typeof w === 'string').slice(0, 20)
      : [];
    const targetVocabEntries = Array.isArray(body.targetVocabEntries)
      ? body.targetVocabEntries
          .filter(
            (e): e is { word: string; variants?: string[] } =>
              Boolean(e) && typeof e === 'object' && typeof e.word === 'string',
          )
          .slice(0, 20)
      : targetWords;
    const uiLang = body.uiLang === 'ar' ? 'ar' : 'en';

    if (!sentence) {
      res.status(400).json({ error: uiLang === 'ar' ? 'يرجى كتابة جملة أو التحدث بها أولاً.' : 'Please speak or type a sentence first.' });
      return;
    }

    if (sentence.length > 1000) {
      res.status(400).json({ error: uiLang === 'ar' ? 'النص طويل جداً. يرجى الاكتفاء بجملة أو فقرة قصيرة.' : 'Sentence is too long. Please keep it under 1000 characters.' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.json(evaluateSpeechLocally(sentence, targetVocabEntries, uiLang, level, domain));
      return;
    }

    const explanationLang = uiLang === 'ar' ? 'Modern Standard Arabic (clear, natural, learner-friendly Arabic)' : 'English';

    const levelGuidance =
      level === 'A1' || level === 'A2'
        ? `The learner is practicing a Foundation unit (${level}). Keep coaching very encouraging, gentle, and simple: focus on basic word order, simple present/past verbs, polite everyday greetings/requests, and clear short phrasing without overwhelming them with complex executive jargon.`
        : level === 'C1' || level === 'C2'
        ? `The learner is practicing an Executive / Advanced unit (${level}). Apply high-bar coaching: actively check for concise executive nuance, formal register consistency, tight collocations, calibrated hedging (e.g., "arguably", "we recommend"), and elimination of wordy filler.`
        : `The learner is practicing a Professional / Intermediate unit (${level}). Balance solid grammar accuracy with natural professional tone, workplace/banking collocations, and clear client-ready phrasing.`;

    const systemInstruction =
      domain === 'banking'
        ? `You are a Senior Banking Trainer & Communication Coach for the "Read to Speak" platform, specializing in ${topicEn || 'Banking & Finance English'}.
Difficulty Calibration (${level}): ${levelGuidance}
Evaluate the learner's English response across two structured dimensions:
1. Grammar Check: Identify grammatical errors matching ${level} expectations (tense, prepositions, subject-verb agreement, articles, clause structure) and provide the grammatically corrected English sentence. All English sentences MUST remain in English.
2. Naturalness, Banking Terminology & Compliance Tone Check:
   - Adapt feedback strictness to ${level}: at A1–A2 keep fixes simple and encouraging (polite greetings, basic teller words); at B1–B2 enforce natural professional tone and accurate banking collocations (flagging vague terms like "open a loan", "do a transfer", "proof of money"); at C1–C2 refine executive precision and financial hedging.
   - Evaluate professionalism, compliance-safe phrasing, and empathy: strictly flag accusatory KYC/AML language ("you are suspicious", "your money is illegal") or blunt rejections ("your loan is rejected", "we blocked you") and rewrite them into calm, non-accusatory, empathetic client communication ("routine regulatory verification", "we are unable to approve your application at this stage", "our security team placed a temporary hold on the card").
   - If phrasing already fits ${level} banking standards cleanly, set isNatural: true, unnaturalPhrase: "", nativeAlternativePhrase: "", and fixedSentence to the smooth sentence.
3. Target Vocabulary Detection: Check which words/phrases from the provided targetWords list were used in the learner's response (including inflections). Return their exact base strings from targetWords.
4. Language Rule: Write ALL explanations ("grammar.explanation", "naturalness.explanation", and "encouragement") strictly in ${explanationLang}. Keep all English sentences and phrase pairs strictly in English.`
        : `You are a calm, encouraging, and precise English language coach for the "Read to Speak" platform (covering CEFR levels A1 to C2${domain === 'business' ? ' and Business English' : ''}).
Difficulty Calibration (${level}): ${levelGuidance}
Evaluate the learner's English sentence carefully across two distinct dimensions:
1. Grammar Check: Identify any grammatical errors (tense, subject-verb agreement, articles, prepositions, word order, clause structure). Provide the grammatically corrected English sentence. Note: All corrected/example English sentences MUST remain in English.
2. Naturalness Check: Even if grammar is 100% correct, check if the phrasing sounds like a literal translation (especially from Arabic, such as "I did a big mistake", "open the light", "close the TV", "strong rain", "very delicious", "according to my opinion") or lacks the precision/register expected at ${level}. If unnatural or improvable for ${level}, isolate the specific "unnaturalPhrase", provide the "nativeAlternativePhrase" (e.g. "made a big mistake"), and give the full "fixedSentence". If it already sounds natural and well-calibrated for ${level}, set isNatural: true, unnaturalPhrase: "", nativeAlternativePhrase: "", and fixedSentence to the smooth sentence.
3. Target Vocabulary Detection: Check which words from the provided targetWords list were used in the learner's sentence (including conjugated/inflected forms like bent/bending for bend, adapted for adapt). Return their exact base strings from targetWords.
4. Language Rule: Write ALL explanations ("grammar.explanation", "naturalness.explanation", and "encouragement") strictly in ${explanationLang}. Keep all English sentences, corrected sentences, and error/naturalness phrase pairs strictly in English.`;

    const userInput = `Learner Level: ${level}
Domain: ${domain === 'banking' ? `Banking & Finance (${topicEn || 'Banking'})` : domain}
Lesson Unit: ${unitTitle || 'General Practice'}
Speaking Prompt: ${promptQuestion || 'Open speaking practice'}
Target Vocabulary Words: ${targetWords.length > 0 ? targetWords.join(', ') : 'None specified'}
Learner's Spoken/Typed Sentence: "${sentence}"

Evaluate this sentence now and return the structured JSON.`;

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-3.5-flash-lite',
        input: userInput,
        system_instruction: systemInstruction,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: evaluationSchema,
        },
        store: false,
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        res.json(evaluateSpeechLocally(sentence, targetVocabEntries, uiLang, level, domain));
        return;
      }

      const parsed = JSON.parse(rawText);
      res.json(parsed);
    } catch {
      // Gracefully fall back to local evaluator when Gemini free tier/billing or network is unavailable
      res.json(evaluateSpeechLocally(sentence, targetVocabEntries, uiLang, level, domain));
    }
  });

  const VALID_PLACEMENT_LEVELS = new Set(['A0/A1', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2']);
  const VALID_CEFR_ORDER: Record<string, number> = {
    'A0/A1': 0,
    A1: 1,
    A2: 2,
    B1: 3,
    B2: 4,
    C1: 5,
    C2: 6,
  };

  const placementAssessmentSchema = {
    type: 'object',
    properties: {
      writing: {
        type: 'object',
        properties: {
          level: {
            type: 'string',
            enum: ['A0/A1', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'],
            description: 'Assigned CEFR level for the learner writing responses.',
          },
          scorePercent: {
            type: 'number',
            description: 'Numeric readiness score from 0 to 100 matching the assigned CEFR level.',
          },
          feedbackEn: {
            type: 'string',
            description: '1-2 clear sentences in English evaluating grammar, vocabulary range, coherence, and naturalness.',
          },
          feedbackAr: {
            type: 'string',
            description: '1-2 clear sentences in Modern Standard Arabic evaluating the writing performance.',
          },
        },
        required: ['level', 'scorePercent', 'feedbackEn', 'feedbackAr'],
      },
      speaking: {
        type: 'object',
        properties: {
          level: {
            type: 'string',
            enum: ['A0/A1', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'],
            description: 'Assigned CEFR level for the learner speaking transcripts.',
          },
          scorePercent: {
            type: 'number',
            description: 'Numeric readiness score from 0 to 100 matching the assigned CEFR level.',
          },
          feedbackEn: {
            type: 'string',
            description: '1-2 clear sentences in English evaluating fluency, vocabulary, and grammar in speaking.',
          },
          feedbackAr: {
            type: 'string',
            description: '1-2 clear sentences in Modern Standard Arabic evaluating the speaking performance.',
          },
        },
        required: ['level', 'scorePercent', 'feedbackEn', 'feedbackAr'],
      },
      strengthsEn: {
        type: 'string',
        description: '1 concise English sentence highlighting the learner strongest skill across Reading, Listening, Writing, and Speaking.',
      },
      strengthsAr: {
        type: 'string',
        description: '1 concise Arabic sentence highlighting the learner strongest skill.',
      },
      focusAreaEn: {
        type: 'string',
        description: '1 concise English sentence identifying which skill needs the most focus and why.',
      },
      focusAreaAr: {
        type: 'string',
        description: '1 concise Arabic sentence identifying which skill needs the most focus and why.',
      },
      summaryEn: {
        type: 'string',
        description: 'Personalized 2-sentence English summary combining all 4 skills and recommending the next study step.',
      },
      summaryAr: {
        type: 'string',
        description: 'Personalized 2-sentence Arabic summary combining all 4 skills and recommending the next study step.',
      },
    },
    required: [
      'writing',
      'speaking',
      'strengthsEn',
      'strengthsAr',
      'focusAreaEn',
      'focusAreaAr',
      'summaryEn',
      'summaryAr',
    ],
  };

  interface EvaluatePlacementBody {
    reading?: { correct?: number; total?: number; scorePercent?: number; level?: string };
    listening?: { correct?: number; total?: number; scorePercent?: number; level?: string };
    writingResponses?: Array<{ prompt?: string; answer?: string }>;
    speakingResponses?: Array<{ prompt?: string; answer?: string }>;
  }

  app.post('/api/evaluate-placement', async (req, res) => {
    const body = (req.body || {}) as EvaluatePlacementBody;
    const readingRaw = body.reading || {};
    const listeningRaw = body.listening || {};

    const reading = {
      correct: Math.max(0, Number(readingRaw.correct) || 0),
      total: Math.max(1, Number(readingRaw.total) || 8),
      scorePercent: Math.max(0, Math.min(100, Number(readingRaw.scorePercent) || 0)),
      level: VALID_PLACEMENT_LEVELS.has(String(readingRaw.level))
        ? (readingRaw.level as 'A0/A1' | 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2')
        : 'A0/A1',
    };

    const listening = {
      correct: Math.max(0, Number(listeningRaw.correct) || 0),
      total: Math.max(1, Number(listeningRaw.total) || 5),
      scorePercent: Math.max(0, Math.min(100, Number(listeningRaw.scorePercent) || 0)),
      level: VALID_PLACEMENT_LEVELS.has(String(listeningRaw.level))
        ? (listeningRaw.level as 'A0/A1' | 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2')
        : 'A0/A1',
    };

    const writingItems = Array.isArray(body.writingResponses)
      ? body.writingResponses
          .map((item) => ({
            prompt: typeof item?.prompt === 'string' ? item.prompt.slice(0, 400) : '',
            answer: typeof item?.answer === 'string' ? item.answer.trim().slice(0, 1500) : '',
          }))
          .slice(0, 4)
      : [];

    const speakingItems = Array.isArray(body.speakingResponses)
      ? body.speakingResponses
          .map((item) => ({
            prompt: typeof item?.prompt === 'string' ? item.prompt.slice(0, 400) : '',
            answer: typeof item?.answer === 'string' ? item.answer.trim().slice(0, 1500) : '',
          }))
          .slice(0, 4)
      : [];

    const localBaseline = evaluateFourSkillsLocally({
      reading,
      listening,
      writingResponses: writingItems.map((i) => i.answer),
      speakingResponses: speakingItems.map((i) => i.answer),
    });

    const ai = getGeminiClient();
    if (!ai) {
      res.json(localBaseline);
      return;
    }

    const systemInstruction = `You are a certified CEFR English examiner for the bilingual "Read to Speak" platform (levels A0/A1, A1, A2, B1, B2, C1, C2).
Assess the learner's 4-skills CEFR placement test accurately and encouragingly:
1. Writing Assessment: Evaluate the writing prompt responses for grammar accuracy, vocabulary range, coherence/connectors, and naturalness. Assign one CEFR level from [A0/A1, A1, A2, B1, B2, C1, C2] and scorePercent (0-100). Provide feedback in BOTH English (feedbackEn) and clear Modern Standard Arabic (feedbackAr).
2. Speaking Assessment: Evaluate the spoken transcripts (note: captured via Web Speech API or typed fallback, so ignore minor missing punctuation) for fluency, vocabulary range, and grammar. Assign one CEFR level from [A0/A1, A1, A2, B1, B2, C1, C2] and scorePercent (0-100). Provide feedback in BOTH English (feedbackEn) and Arabic (feedbackAr).
3. Holistic 4-Skill Synthesis: Using Reading (${reading.level}, ${reading.correct}/${reading.total}), Listening (${listening.level}, ${listening.correct}/${listening.total}), plus your Writing and Speaking ratings, write strengthsEn/strengthsAr, focusAreaEn/focusAreaAr, and a concise 2-sentence summaryEn/summaryAr explaining which skill is strongest and which skill needs the most focus.`;

    const userInput = `Reading Result: ${reading.level} (${reading.correct}/${reading.total} correct, ${reading.scorePercent}%)
Listening Result: ${listening.level} (${listening.correct}/${listening.total} correct, ${listening.scorePercent}%)

Writing Prompts & Learner Responses:
${writingItems
  .map((item, idx) => `W${idx + 1} Prompt: ${item.prompt}\nLearner Writing: "${item.answer || '(No response)'}"`)
  .join('\n\n')}

Speaking Prompts & Learner Transcripts:
${speakingItems
  .map((item, idx) => `S${idx + 1} Prompt: ${item.prompt}\nLearner Transcript: "${item.answer || '(No response)'}"`)
  .join('\n\n')}

Evaluate Writing, Speaking, and provide the 4-skill strength & weakness diagnostic JSON.`;

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-3.5-flash-lite',
        input: userInput,
        system_instruction: systemInstruction,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: placementAssessmentSchema,
        },
        store: false,
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        res.json(localBaseline);
        return;
      }

      const parsed = JSON.parse(rawText);

      const writingLevel = VALID_PLACEMENT_LEVELS.has(parsed?.writing?.level)
        ? parsed.writing.level
        : localBaseline.skills.writing.level;
      const speakingLevel = VALID_PLACEMENT_LEVELS.has(parsed?.speaking?.level)
        ? parsed.speaking.level
        : localBaseline.skills.speaking.level;

      const skills = {
        reading: localBaseline.skills.reading,
        listening: localBaseline.skills.listening,
        writing: {
          skill: 'writing' as const,
          level: writingLevel,
          scorePercent: Math.max(
            10,
            Math.min(100, Math.round(Number(parsed?.writing?.scorePercent) || localBaseline.skills.writing.scorePercent)),
          ),
          feedbackEn:
            typeof parsed?.writing?.feedbackEn === 'string' && parsed.writing.feedbackEn.trim()
              ? parsed.writing.feedbackEn.trim()
              : localBaseline.skills.writing.feedbackEn,
          feedbackAr:
            typeof parsed?.writing?.feedbackAr === 'string' && parsed.writing.feedbackAr.trim()
              ? parsed.writing.feedbackAr.trim()
              : localBaseline.skills.writing.feedbackAr,
        },
        speaking: {
          skill: 'speaking' as const,
          level: speakingLevel,
          scorePercent: Math.max(
            10,
            Math.min(100, Math.round(Number(parsed?.speaking?.scorePercent) || localBaseline.skills.speaking.scorePercent)),
          ),
          feedbackEn:
            typeof parsed?.speaking?.feedbackEn === 'string' && parsed.speaking.feedbackEn.trim()
              ? parsed.speaking.feedbackEn.trim()
              : localBaseline.skills.speaking.feedbackEn,
          feedbackAr:
            typeof parsed?.speaking?.feedbackAr === 'string' && parsed.speaking.feedbackAr.trim()
              ? parsed.speaking.feedbackAr.trim()
              : localBaseline.skills.speaking.feedbackAr,
        },
      };

      const orderedSkills = ['reading', 'listening', 'writing', 'speaking'] as const;
      let strongestSkill: (typeof orderedSkills)[number] = 'reading';
      let weakestSkill: (typeof orderedSkills)[number] = 'speaking';

      for (const sk of orderedSkills) {
        const curr = (VALID_CEFR_ORDER[skills[sk].level] ?? 0) * 100 + skills[sk].scorePercent;
        const best = (VALID_CEFR_ORDER[skills[strongestSkill].level] ?? 0) * 100 + skills[strongestSkill].scorePercent;
        const low = (VALID_CEFR_ORDER[skills[weakestSkill].level] ?? 0) * 100 + skills[weakestSkill].scorePercent;
        if (curr > best) strongestSkill = sk;
        if (curr < low) weakestSkill = sk;
      }

      const avgRank =
        ((VALID_CEFR_ORDER[skills.reading.level] ?? 0) +
          (VALID_CEFR_ORDER[skills.listening.level] ?? 0) +
          (VALID_CEFR_ORDER[skills.writing.level] ?? 0) +
          (VALID_CEFR_ORDER[skills.speaking.level] ?? 0)) /
        4;
      const weakestRank = VALID_CEFR_ORDER[skills[weakestSkill].level] ?? 0;
      const balancedRank = Math.min(avgRank, weakestRank + 1.0);
      const bands = ['A0/A1', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as const;
      const roundedRank = Math.max(0, Math.min(6, Math.round(balancedRank)));
      const recommendedLevel = bands[roundedRank];
      const targetCefrLevel = recommendedLevel === 'A0/A1' ? 'A1' : recommendedLevel;
      const recommendedTrack =
        balancedRank - Math.floor(balancedRank) >= 0.45 ||
        skills[weakestSkill].scorePercent >= 70
          ? 'continuation'
          : 'core';

      res.json({
        ...localBaseline,
        skills,
        strongestSkill,
        weakestSkill,
        recommendedLevel,
        targetCefrLevel,
        recommendedTrack,
        strengthsEn:
          typeof parsed?.strengthsEn === 'string' && parsed.strengthsEn.trim()
            ? parsed.strengthsEn.trim()
            : localBaseline.strengthsEn,
        strengthsAr:
          typeof parsed?.strengthsAr === 'string' && parsed.strengthsAr.trim()
            ? parsed.strengthsAr.trim()
            : localBaseline.strengthsAr,
        focusAreaEn:
          typeof parsed?.focusAreaEn === 'string' && parsed.focusAreaEn.trim()
            ? parsed.focusAreaEn.trim()
            : localBaseline.focusAreaEn,
        focusAreaAr:
          typeof parsed?.focusAreaAr === 'string' && parsed.focusAreaAr.trim()
            ? parsed.focusAreaAr.trim()
            : localBaseline.focusAreaAr,
        summaryEn:
          typeof parsed?.summaryEn === 'string' && parsed.summaryEn.trim()
            ? parsed.summaryEn.trim()
            : localBaseline.summaryEn,
        summaryAr:
          typeof parsed?.summaryAr === 'string' && parsed.summaryAr.trim()
            ? parsed.summaryAr.trim()
            : localBaseline.summaryAr,
        evaluatedBy: 'gemini',
      });
    } catch {
      res.json(localBaseline);
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('/{*splat}', (_req, res) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Read to Speak server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();

import { google } from '@ai-sdk/google';
import { generateObject } from 'ai';
import { z } from 'zod';

export async function POST(req: Request) {
  // 1. Read the job description text sent from the browser
  const { jobDescription } = await req.json();

  // 2. Ask Gemini to fill out a strict JSON template instead of free-text paragraphs
  const { object } = await generateObject({
    model: google('gemini-3.5-flash-lite'),
    schema: z.object({
      roleTitle: z.string().describe('The exact job title'),
      isRemote: z.boolean().describe('True if the job allows 100% remote work'),
      requiredSkills: z.array(z.string()).describe('Top 5 technical skills required'),
      matchScore: z.number().min(1).max(10).describe('Fit score from 1 to 10'),
      oneTipToStandOut: z.string().describe('One short advice tip for applying'),
    }),
    prompt: `Analyze this job description for a Senior Full-Stack & Applied AI Engineer (skilled in Angular, Vue, Next.js, TypeScript, Gemini Agents, and Docker):

${jobDescription}`,
  });

  // 3. Send the guaranteed JSON object back to the browser
  return Response.json(object);
}
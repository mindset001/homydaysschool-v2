/** Read-only: counts academic records by class/term/year. Run: tsx src/scripts/auditResultTerms.ts */
import 'dotenv/config';
import mongoose from 'mongoose';
import { Student } from '../models/Student.js';

await mongoose.connect(process.env.MONGODB_URI!);
const students = await Student.find({}, 'class academicRecords').lean();
const counts: Record<string, number> = {};
for (const s of students as any[]) {
  for (const r of s.academicRecords ?? []) {
    const withScores = (r.results?.length ?? 0) > 0 ? 'scores' : 'empty';
    const k = `${s.class} | ${r.term} | ${r.year} | ${withScores}`;
    counts[k] = (counts[k] ?? 0) + 1;
  }
}
Object.keys(counts).sort().forEach((k) => console.log(counts[k], '\t', k));
await mongoose.disconnect();

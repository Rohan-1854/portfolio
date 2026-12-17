// Keyword-based answers used when the AI endpoint is not configured or is down.
// Built from the same data files, so it never says anything the site doesn't.
import { achievements, education, experience, profile, skills } from '../data/profile';
import { projects } from '../data/projects';
import { certificates } from '../data/certificates';

const has = (q: string, ...words: string[]) => words.some((w) => q.includes(w));

export function localAnswer(question: string): string {
  const q = question.toLowerCase();

  const stop = new Set(['the', 'real', 'time', 'with', 'food']);
  const keyword = (title: string) => title.toLowerCase().split(/[^a-z]+/).find((w) => w.length > 3 && !stop.has(w)) ?? '';
  const project = projects.find((p) => q.includes(keyword(p.title)));
  if (project) {
    return `**${project.title}**: ${project.blurb}\n${project.points.map((p) => `- ${p}`).join('\n')}\nStack: ${project.stack.join(', ')}.${
      project.github ? `\nCode: ${project.github}` : ''
    }`;
  }
  if (has(q, 'security', 'cyber', 'hack', 'ctf', 'pentest', 'soc', 'osint')) {
    const sec = projects.filter((p) => p.tags.includes('Security'));
    return `Rohan focuses on **cybersecurity**:\n- Deloitte cyber job simulation: threat analysis, vulnerability assessment, incident response\n${sec
      .map((p) => `- **${p.title}**: ${p.blurb}`)
      .join('\n')}\n- 2nd Runner-Up in a college CTF\n- Tools: ${skills.find((s) => s.group === 'Security')?.items.join(', ')}`;
  }
  if (has(q, 'project', 'built', 'build', 'work on', 'portfolio')) {
    return `Here are Rohan's main projects:\n${projects.slice(0, 5).map((p) => `- **${p.title}**: ${p.blurb}`).join('\n')}\nAsk about any of them for details.`;
  }
  if (has(q, 'experience', 'intern', 'job', 'work', 'deloitte', 'outlier')) {
    return experience.map((e) => `- **${e.role}**, ${e.org} (${e.period}): ${e.points[0]}`).join('\n');
  }
  if (has(q, 'ai', 'llm', 'agent', 'langgraph', 'rag', 'machine')) {
    return `Rohan builds AI agents: **Ledger** is a 7-node LangGraph.js pipeline that grounds Llama 3.3 70B in live financial data using RAG. He also worked as an AI Trainer at Outlier (LLM evaluation, RLHF) and holds Oracle OCI AI Foundations and Data Science certifications.`;
  }
  if (has(q, 'skill', 'stack', 'tech', 'language', 'know')) {
    return skills.filter((s) => s.group !== 'Soft skills').map((s) => `- **${s.group}**: ${s.items.join(', ')}`).join('\n');
  }
  if (has(q, 'cert', 'course', 'oracle', 'coursera', 'google', 'ibm')) {
    const top = certificates.filter((c) => c.highlight);
    return `Rohan has **${certificates.length} certificates**. Highlights:\n${top.map((c) => `- ${c.title} (${c.issuer})`).join('\n')}`;
  }
  if (has(q, 'educat', 'college', 'university', 'study', 'degree', 'cgpa', 'school')) {
    return education.map((e) => `- **${e.degree}**, ${e.school} (${e.period}): ${e.detail}`).join('\n');
  }
  if (has(q, 'achiev', 'leetcode', 'award', 'hackathon', 'competition')) {
    return achievements.map((a) => `- **${a.title}** (${a.date})`).join('\n');
  }
  if (has(q, 'contact', 'email', 'hire', 'reach', 'available', 'linkedin')) {
    return `Rohan is open to internships and full-time roles. Email **${profile.email}** or use the Contact form below. LinkedIn: ${profile.socials.linkedin}`;
  }
  if (has(q, 'who', 'about', 'yourself', 'introduce', 'hi', 'hello', 'hey')) {
    return `Hi! I can answer questions about **${profile.name}**: ${profile.tagline} Try asking about his security work, projects, skills or certifications.`;
  }
  return `I'm not sure about that one. I can tell you about Rohan's **security work, projects, experience, skills, certifications or education**. For anything else, email ${profile.email}.`;
}

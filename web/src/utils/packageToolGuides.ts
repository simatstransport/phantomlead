export interface ToolGuide {
  id: string;
  name: string;
  icon: string;
  badge: string;
  shortcut: string;
  secondaryShortcut?: string;
  colorBorder: string;
  colorBg: string;
  colorText: string;
  instructionTitle: string;
  instructions: string[];
  tips: string;
}

export const ALL_TOOLS: Record<string, ToolGuide> = {
  mcq: {
    id: 'mcq',
    name: 'LMS MCQ Helper',
    icon: '🎯',
    badge: 'MCQ & Online Tests (Auto)',
    shortcut: 'Ctrl + J',
    secondaryShortcut: 'Ctrl + I / F8',
    colorBorder: 'border-blue-500/40',
    colorBg: 'bg-blue-500/10',
    colorText: 'text-blue-400',
    instructionTitle: 'How to use LMS MCQ Helper (Auto Mode):',
    instructions: [
      'After attempting a quiz or question in Safe Exam Browser, press Ctrl + J (or Ctrl + I).',
      'The assistant will automatically analyze the question options and select the correct answer for you.',
      'When you click "Next", press the shortcut again to solve the new question.'
    ],
    tips: 'Auto Mode: Solves and selects the radio option for you directly.'
  },
  mcq_manual: {
    id: 'mcq_manual',
    name: 'LMS MCQ Helper (Manual Selection)',
    icon: '✋',
    badge: 'Zero-Touch • Manual Selection Mode',
    shortcut: 'Ctrl + J',
    secondaryShortcut: 'Ctrl + I / F8',
    colorBorder: 'border-emerald-500/40',
    colorBg: 'bg-emerald-500/10',
    colorText: 'text-emerald-400',
    instructionTitle: 'How to use LMS MCQ Helper (Manual Selection):',
    instructions: [
      'In Safe Exam Browser, press Ctrl + J (or Ctrl + I / F8) on any quiz question.',
      'A draggable solution card will appear showing the verified answer, derivation, and reasoning.',
      'It NEVER auto-clicks or touches the webpage. You select the radio option yourself with 100% safety!'
    ],
    tips: 'Manual Selection: Clean popup display without automated webpage DOM clicks.'
  },
  skill_assess: {
    id: 'skill_assess',
    name: 'LMS Skill Assess Helper',
    icon: '⚡',
    badge: 'Multi-Question Assessment Solver (Auto)',
    shortcut: 'Ctrl + U',
    colorBorder: 'border-amber-500/40',
    colorBg: 'bg-amber-500/10',
    colorText: 'text-amber-400',
    instructionTitle: 'How to use LMS Skill Assess Helper (Auto Mode - Ctrl + U):',
    instructions: [
      'Open your multi-question skill assessment or comprehensive exam test page in Safe Exam Browser.',
      'Press Ctrl + U once anywhere on the test page.',
      'The AI engine reads all questions displayed on the screen simultaneously and automatically analyzes and selects the verified correct options.',
      'Works seamlessly for single-page tests containing 10, 20, or more questions at once.'
    ],
    tips: 'One-Click Batch Solve: Press Ctrl + U on any skill assessment test page to auto-solve and select all options across the entire questionnaire.'
  },
  skill_assess_manual: {
    id: 'skill_assess_manual',
    name: 'LMS Skill Assess Helper (Manual Selection)',
    icon: '⚡',
    badge: 'Zero-Touch • Manual Selection Mode',
    shortcut: 'Ctrl + U',
    colorBorder: 'border-amber-500/40',
    colorBg: 'bg-amber-500/10',
    colorText: 'text-amber-400',
    instructionTitle: 'How to use LMS Skill Assess Helper (Manual Selection - Ctrl + U):',
    instructions: [
      'Open your multi-question assessment test page in Safe Exam Browser.',
      'Press Ctrl + U once anywhere on the test page.',
      'A draggable floating card appears displaying verified answers, derivations, and step-by-step proofs for all questions simultaneously.',
      'Zero DOM manipulation: it NEVER auto-clicks or touches the webpage. You select each radio option yourself with 100% safety!'
    ],
    tips: 'Manual Multi-Question Solve: Shows all question solutions in a clear card for you to manually select without automated webpage clicks.'
  },
  reasoning: {
    id: 'reasoning',
    name: 'LMS Reasoning MCQ Helper',
    icon: '🧩',
    badge: 'Analytical & Visual Aptitude',
    shortcut: 'Ctrl + I',
    colorBorder: 'border-cyan-500/40',
    colorBg: 'bg-cyan-500/10',
    colorText: 'text-cyan-400',
    instructionTitle: 'How to use Reasoning MCQ Helper:',
    instructions: [
      'For analytical, visual, or complex diagram-based questions, press Ctrl + I.',
      'The reasoning engine verifies radio options and deduction sequences.',
      'Auto-selects optimal deductions and persists across consecutive questions.'
    ],
    tips: 'Ideal for aptitude assessment rounds and visual pattern matching.'
  },
  java: {
    id: 'java',
    name: 'Java Coding Helper',
    icon: '☕',
    badge: 'Java Core & Algorithms',
    shortcut: 'Ctrl + K',
    secondaryShortcut: 'F10',
    colorBorder: 'border-purple-500/40',
    colorBg: 'bg-purple-500/10',
    colorText: 'text-purple-400',
    instructionTitle: 'How to use Java Coding Helper:',
    instructions: [
      'Place your mouse cursor inside the Question area (NOT inside the code sandbox editor).',
      'Press Ctrl + K (or F10). A pop-up HUD overlay will appear in the bottom-right corner.',
      'The AI generates the complete verified Java solution. Click "Replace Code" to automatically inject the code into the sandbox editor.',
      'If any compiler error or runtime test case failure occurs, press Ctrl + K again and click "Regenerate Code" to receive the corrected code.'
    ],
    tips: 'Always place cursor in the problem statement text before pressing Ctrl + K.'
  },
  viva: {
    id: 'viva',
    name: 'Viva Paragraph Explainer Helper',
    icon: '📝',
    badge: 'Theory & Oral Viva Voce',
    shortcut: 'Ctrl + L',
    colorBorder: 'border-pink-500/40',
    colorBg: 'bg-pink-500/10',
    colorText: 'text-pink-400',
    instructionTitle: 'How to use Viva & Paragraph Explainer:',
    instructions: [
      'Similar to the coding helper: highlight or position cursor on the topic/question.',
      'Press Ctrl + L. A pop-up HUD overlay will appear in the top-right corner.',
      'Comprehensive technical answers and explanations will generate. Click "Push to Sandbox" to insert the answer directly.'
    ],
    tips: 'Provides concise, high-scoring technical viva definitions and structured paragraph answers.'
  },
  c_code: {
    id: 'c_code',
    name: 'C Coding Helper',
    icon: '⚙️',
    badge: 'C Programming & Pointers',
    shortcut: 'Ctrl + Y',
    colorBorder: 'border-emerald-500/40',
    colorBg: 'bg-emerald-500/10',
    colorText: 'text-emerald-400',
    instructionTitle: 'How to use C Coding Helper:',
    instructions: [
      'Works identically to Java coding: place cursor in question description (outside sandbox).',
      'Press Ctrl + Y. An overlay pop-up appears in the bottom-right.',
      'Click "Replace Code" to inject the verified C program into the editor. Press Ctrl + Y again and click "Regenerate" if compiler flags an error.'
    ],
    tips: 'Pre-configured with standard POSIX headers, memory allocation safeguards, and pointer syntax.'
  },
  python: {
    id: 'python',
    name: 'Python 3 Coding Helper',
    icon: '🐍',
    badge: 'Python 3 & Scripts',
    shortcut: 'Ctrl + T',
    colorBorder: 'border-emerald-500/40',
    colorBg: 'bg-emerald-500/10',
    colorText: 'text-emerald-400',
    instructionTitle: 'How to use Python 3 Coding Helper:',
    instructions: [
      'Works identically to Java coding: place cursor in question description (outside sandbox).',
      'Press Ctrl + T. An overlay pop-up appears in the bottom-right.',
      'Click "Replace Code" to inject the Python 3 solution with clean indentation. Press Ctrl + T again to regenerate if needed.'
    ],
    tips: 'Zero indentation errors. Resolves data structure logic and test inputs cleanly.'
  },
  dbms: {
    id: 'dbms',
    name: 'DBMS & SQL Coding Helper',
    icon: '🗄️',
    badge: 'SQL Queries & PL/SQL',
    shortcut: 'Ctrl + D',
    colorBorder: 'border-indigo-500/40',
    colorBg: 'bg-indigo-500/10',
    colorText: 'text-indigo-400',
    instructionTitle: 'How to use DBMS & SQL Coding Helper (Ctrl + D):',
    instructions: [
      'Place your cursor in the problem description or schema description area (outside the SQL editor).',
      'Press Ctrl + D. A floating HUD solution overlay will appear in the bottom-right corner.',
      'The AI analyzes relational schemas, tables, joins, and requirements to generate 100% verified SQL / PL-SQL queries.',
      'Click "Replace Code" to automatically inject the SQL query into the code editor. Press Ctrl + D again to regenerate if needed.'
    ],
    tips: 'Specialized in complex SQL joins, aggregations, DDL, DML, subqueries, and PL/SQL blocks.'
  }
};

/**
 * Returns the exact list of tools included in a customer's package code.
 */
export const getToolsForPackage = (packageCode?: string | null): ToolGuide[] => {
  const code = (packageCode || '').toUpperCase();

  if (code === 'FULL_ACCESS_MANUAL' || code.includes('MANUAL')) {
    return [ALL_TOOLS.mcq_manual, ALL_TOOLS.skill_assess_manual, ALL_TOOLS.java, ALL_TOOLS.viva, ALL_TOOLS.c_code, ALL_TOOLS.python, ALL_TOOLS.dbms];
  }
  if (code.includes('FULL') || code === 'FULL_ACCESS') {
    return [ALL_TOOLS.mcq, ALL_TOOLS.skill_assess, ALL_TOOLS.reasoning, ALL_TOOLS.java, ALL_TOOLS.viva, ALL_TOOLS.c_code, ALL_TOOLS.python, ALL_TOOLS.dbms];
  }
  if (code.includes('JAVA_QA') || (code.includes('JAVA') && code.includes('QA'))) {
    return [ALL_TOOLS.java, ALL_TOOLS.viva, ALL_TOOLS.mcq, ALL_TOOLS.skill_assess];
  }
  if (code.includes('QA') || code.includes('PLACEMENT')) {
    return [ALL_TOOLS.mcq, ALL_TOOLS.reasoning, ALL_TOOLS.skill_assess];
  }
  if (code.includes('PYTHON') && code.includes('C')) {
    return [ALL_TOOLS.python, ALL_TOOLS.c_code];
  }
  if (code.includes('JAVA') && code.includes('VIVA')) {
    return [ALL_TOOLS.java, ALL_TOOLS.viva];
  }
  if (code.includes('JAVA')) {
    return [ALL_TOOLS.java, ALL_TOOLS.viva];
  }
  if (code.includes('PYTHON')) {
    return [ALL_TOOLS.python];
  }
  if (code.includes('C_') || code === 'C') {
    return [ALL_TOOLS.c_code];
  }

  // Fallback to full suite if general or custom
  return [ALL_TOOLS.mcq, ALL_TOOLS.java, ALL_TOOLS.viva, ALL_TOOLS.python, ALL_TOOLS.c_code];
};

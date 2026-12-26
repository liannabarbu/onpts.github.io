// Every tool that asks for an email: id used by the page -> file in assets/tools and its display name.
export const TOOLS = {
  'ca-framework': { file: 'CoC-CA-Evaluation-Framework.pdf', name: 'CoC Collaborative Applicant Evaluation Framework' },
  'ca-rating-tool': { file: 'CoC-CA-Evaluation-Rating-Tool.xlsx', name: 'CoC Collaborative Applicant Rating Tool' },
  'high-performance-framework': { file: 'CoC-High-Performance-Assessment.pdf', name: 'CoC High-Performance Assessment' },
  'high-performance-rating-tool': { file: 'CoC-High-Performance-Rating-Tool.xlsx', name: 'CoC High-Performance Rating Tool' },
  'board-self-assessment': { file: 'CoC-Board-Self-Assessment.pdf', name: 'CoC Board Self-Assessment' },
  'board-results-tool': { file: 'CoC-Board-Self-Assessment-Results-Tool.xlsx', name: 'CoC Board Self-Assessment Results Tool' },
  'cash-flow': { file: 'Cash-Flow-Forecast-Tool.xlsx', name: 'Cash Flow Forecast Tool' },
  'budget-scenario': { file: 'Budget-Scenario-Planning-Tool.xlsx', name: 'Budget Scenario Planning Tool' },
  'risk-matrix': { file: 'Risk-Assessment-Matrix.pptx', name: 'Risk Assessment Matrix' },
  'pestle': { file: 'PESTLE-Analysis.pptx', name: 'PESTLE Analysis' },
  'stakeholder-map': { file: 'Stakeholder-Management-Map.pptx', name: 'Stakeholder Management Map' },
  'contingency-simple': { file: 'Simple-Contingency-Plan-Template.docx', name: 'Simple Contingency Plan Template' },
  'contingency-complex': { file: 'Complex-Contingency-Plan-Template.doc', name: 'Complex Contingency Plan Template' },
};

export const CREATE_TABLE =
  'CREATE TABLE IF NOT EXISTS downloads (id INTEGER PRIMARY KEY AUTOINCREMENT, created_at TEXT NOT NULL, ' +
  'email TEXT NOT NULL, name TEXT, organization TEXT, tool TEXT NOT NULL, updates_ok INTEGER NOT NULL DEFAULT 0)';

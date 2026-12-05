export interface AuthResponse {
  access_token: string;
  token_type: string;
  user_email: string;
}

export interface SubmissionItem {
  id?: number | string;
  position: number;
  text?: string;
  content?: string;
  word_count?: number;
}

export interface AnalysisResult {
  id?: number | string;
  analysis_text: string;
  analysis_word_count: number;
  created_at?: string;
  items?: SubmissionItem[];
}

// Types based on the product specs and frontend API specs

export interface CriteriaMatch {
  name: string;
  match: boolean;
}

export interface Lead {
  name: string;
  company: string;
  jobTitle: string;
  linkedInUrl: string;
  criterionList: CriteriaMatch[];
  description: string;
}

export interface ICPSearchRequest {
  searchText: string;
  document?: string;
  category: string;
}

export interface ICPSearchResponse {
  requestId: string;
  error?: string;
}

export type SearchState = 'CREATING_CRITERIAS' | 'SEARCHING_LEADS' | 'SUCCESS' | 'FAILURE';

export interface SearchStatusResponse {
  state: SearchState;
  criterias?: string[];
  leads?: Lead[];
  error?: string;
}

// Interface for the ICP service - this allows easy replacement with real implementation
export interface ICPService {
  createSearch(request: ICPSearchRequest): Promise<ICPSearchResponse>;
  getSearchStatus(requestId: string): Promise<SearchStatusResponse>;
}

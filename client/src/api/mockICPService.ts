import type { ICPService, ICPSearchRequest, ICPSearchResponse, SearchStatusResponse, Lead } from '@/types/icp';

// Mock data for development
const MOCK_CRITERIAS = [
  "Senior executives in B2B SaaS companies",
  "Decision makers with budget authority for software tools",
  "Leaders in companies with 50-500 employees"
];

const MOCK_LEADS: Lead[] = [
  {
    name: "Sarah Johnson",
    company: "TechFlow Solutions",
    jobTitle: "VP of Engineering",
    linkedInUrl: "https://linkedin.com/in/sarah-johnson-tech",
    description: "Senior technical leader with budget authority in a growing B2B SaaS company, perfect match for our ICP criteria.",
    criterionList: [
      { name: "Senior executives in B2B SaaS companies", match: true },
      { name: "Decision makers with budget authority for software tools", match: true },
      { name: "Leaders in companies with 50-500 employees", match: true }
    ]
  },
  {
    name: "Michael Chen",
    company: "DataSync Inc",
    jobTitle: "CTO",
    linkedInUrl: "https://linkedin.com/in/michael-chen-cto",
    description: "Technology executive in a mid-size B2B company with strong decision-making authority.",
    criterionList: [
      { name: "Senior executives in B2B SaaS companies", match: true },
      { name: "Decision makers with budget authority for software tools", match: true },
      { name: "Leaders in companies with 50-500 employees", match: true }
    ]
  },
  {
    name: "Emily Rodriguez",
    company: "CloudBase Systems",
    jobTitle: "Head of Product",
    linkedInUrl: "https://linkedin.com/in/emily-rodriguez-product",
    description: "Product leader in a SaaS company with influence over tool selection and budget decisions.",
    criterionList: [
      { name: "Senior executives in B2B SaaS companies", match: true },
      { name: "Decision makers with budget authority for software tools", match: true },
      { name: "Leaders in companies with 50-500 employees", match: false }
    ]
  },
  {
    name: "David Kim",
    company: "StartupFlow",
    jobTitle: "Founder & CEO",
    linkedInUrl: "https://linkedin.com/in/david-kim-startup",
    description: "Young entrepreneur leading a fast-growing startup, has budget authority but company is still small.",
    criterionList: [
      { name: "Senior executives in B2B SaaS companies", match: false },
      { name: "Decision makers with budget authority for software tools", match: true },
      { name: "Leaders in companies with 50-500 employees", match: false }
    ]
  },
  {
    name: "Jennifer Walsh",
    company: "Enterprise Solutions Corp",
    jobTitle: "VP of Sales",
    linkedInUrl: "https://linkedin.com/in/jennifer-walsh-sales",
    description: "Senior sales executive in large enterprise with extensive experience in B2B software procurement.",
    criterionList: [
      { name: "Senior executives in B2B SaaS companies", match: true },
      { name: "Decision makers with budget authority for software tools", match: true },
      { name: "Leaders in companies with 50-500 employees", match: true }
    ]
  }
];

class MockICPService implements ICPService {
  private searches = new Map<string, { 
    state: 'CREATING_CRITERIAS' | 'SEARCHING_LEADS' | 'SUCCESS' | 'FAILURE', 
    startTime: number,
    criterias?: string[],
    leads?: Lead[],
    error?: string
  }>();

  async createSearch(request: ICPSearchRequest): Promise<ICPSearchResponse> {
    // Simulate validation
    if (request.searchText.length < 10) {
      return {
        requestId: '',
        error: 'Search text must be at least 10 characters long'
      };
    }

    if (!request.category) {
      return {
        requestId: '',
        error: 'Category is required'
      };
    }

    // Currently only 'sales' category is supported
    if (request.category !== 'sales') {
      return {
        requestId: '',
        error: 'Only "sales" category is currently supported'
      };
    }

    // Generate a mock request ID
    const requestId = `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    // Initialize the search state
    this.searches.set(requestId, {
      state: 'CREATING_CRITERIAS',
      startTime: Date.now()
    });

    // Simulate the async process
    this.simulateSearchProcess(requestId);

    return { requestId };
  }

  async getSearchStatus(requestId: string): Promise<SearchStatusResponse> {
    const search = this.searches.get(requestId);
    
    if (!search) {
      return {
        state: 'FAILURE',
        error: 'Search request not found'
      };
    }

    const response: SearchStatusResponse = {
      state: search.state
    };

    if (search.criterias) {
      response.criterias = search.criterias;
    }

    if (search.leads) {
      response.leads = search.leads;
    }

    if (search.error) {
      response.error = search.error;
    }

    return response;
  }

  private async simulateSearchProcess(requestId: string): Promise<void> {
    // Simulate CREATING_CRITERIAS phase (2-3 seconds)
    setTimeout(() => {
      const search = this.searches.get(requestId);
      if (search) {
        search.state = 'SEARCHING_LEADS';
        search.criterias = MOCK_CRITERIAS;
        this.searches.set(requestId, search);
      }
    }, 2000 + Math.random() * 1000);

    // Simulate SEARCHING_LEADS phase (3-5 seconds total)
    setTimeout(() => {
      const search = this.searches.get(requestId);
      if (search) {
        // 90% chance of success, 10% chance of failure for demo
        const isSuccess = Math.random() > 0.1;
        
        if (isSuccess) {
          search.state = 'SUCCESS';
          search.leads = MOCK_LEADS;
        } else {
          search.state = 'FAILURE';
          search.error = 'Failed to find matching leads. Please try with different criteria.';
        }
        
        this.searches.set(requestId, search);
      }
    }, 4000 + Math.random() * 2000);
  }
}

export const mockICPService = new MockICPService();

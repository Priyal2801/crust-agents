import type { ICPService, ICPSearchRequest, ICPSearchResponse, SearchStatusResponse } from '@/types/icp';
import apiClient from './client';

class RealICPService implements ICPService {
  async createSearch(request: ICPSearchRequest): Promise<ICPSearchResponse> {
    try {
      const response = await apiClient.post('/icp-search', request);
      return response.data;
    } catch (error: any) {
      return {
        requestId: '',
        error: error.response?.data?.message || 'Failed to create search request'
      };
    }
  }

  async getSearchStatus(requestId: string): Promise<SearchStatusResponse> {
    try {
      const response = await apiClient.get(`/icp-search/status/${requestId}`);
      return response.data;
    } catch (error: any) {
      return {
        state: 'FAILURE',
        error: error.response?.data?.message || 'Failed to get search status'
      };
    }
  }
}

export const realICPService = new RealICPService();

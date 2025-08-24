import type { ICPService } from '@/types/icp';
import { mockICPService } from './mockICPService';
import { realICPService } from './realICPService';

// Configuration flag to switch between mock and real implementation
// Set this to false when you want to use the real API
const USE_MOCK_SERVICE = true;

export const icpService: ICPService = USE_MOCK_SERVICE ? mockICPService : realICPService;

import { Badge } from '@/components/ui/badge';
import type { SearchState } from '@/types/icp';

interface SearchStatusProps {
  state: SearchState;
  criterias?: string[];
}

export function SearchStatus({ state, criterias }: SearchStatusProps) {
  const getStatusColor = (state: SearchState) => {
    switch (state) {
      case 'CREATING_CRITERIAS':
        return 'bg-[#1A73E8] text-white';
      case 'SEARCHING_LEADS':
        return 'bg-[#FBBC04] text-[#202124]';
      case 'SUCCESS':
        return 'bg-[#34A853] text-white';
      case 'FAILURE':
        return 'bg-[#EA4335] text-white';
      default:
        return 'bg-[#5f6368] text-white';
    }
  };

  const getStatusText = (state: SearchState) => {
    switch (state) {
      case 'CREATING_CRITERIAS':
        return 'Creating Criteria...';
      case 'SEARCHING_LEADS':
        return 'Searching for Leads...';
      case 'SUCCESS':
        return 'Search Completed';
      case 'FAILURE':
        return 'Search Failed';
      default:
        return 'Unknown Status';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Badge className={`${getStatusColor(state)} px-4 py-2 rounded-md font-medium text-sm`}>
          {getStatusText(state)}
        </Badge>
        {(state === 'CREATING_CRITERIAS' || state === 'SEARCHING_LEADS') && (
          <div className="animate-spin h-5 w-5 border-2 border-[#1A73E8] border-t-transparent rounded-full"></div>
        )}
      </div>

      {criterias && criterias.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-lg font-medium text-[#202124]">Generated Criteria:</h3>
          <div className="space-y-3">
            {criterias.map((criteria, index) => (
              <div key={index} className="flex items-start gap-3 p-4 bg-[#F8F9FA] border border-[#E8EAED] rounded-md">
                <div className="flex-shrink-0 w-6 h-6 bg-[#34A853] text-white rounded-full flex items-center justify-center mt-0.5">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </div>
                <span className="text-[#202124] leading-relaxed">{criteria}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

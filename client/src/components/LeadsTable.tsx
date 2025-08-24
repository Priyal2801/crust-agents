import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import type { Lead } from '@/types/icp';

interface LeadsTableProps {
  leads: Lead[];
  criterias: string[];
}

export function LeadsTable({ leads, criterias }: LeadsTableProps) {
  const getCriteriaMatch = (lead: Lead, criteriaName: string) => {
    return lead.criterionList.find(c => c.name === criteriaName);
  };

  return (
    <TooltipProvider>
      <div className="overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-[#F8F9FA] hover:bg-[#F8F9FA] border-b border-[#E8EAED]">
                <TableHead className="font-medium text-[#202124] whitespace-nowrap py-4 px-6">Name</TableHead>
                <TableHead className="font-medium text-[#202124] whitespace-nowrap py-4 px-6">Company</TableHead>
                <TableHead className="font-medium text-[#202124] whitespace-nowrap py-4 px-6">Job Title</TableHead>
                <TableHead className="font-medium text-[#202124] whitespace-nowrap py-4 px-6">LinkedIn</TableHead>
                {criterias.map((criteria, index) => (
                  <TableHead key={index} className="font-medium text-[#202124] min-w-[180px] text-center py-4 px-6">
                    <div className="truncate" title={criteria}>
                      {criteria.length > 25 ? `${criteria.substring(0, 25)}...` : criteria}
                    </div>
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {leads.map((lead, leadIndex) => (
                <Tooltip key={leadIndex}>
                  <TooltipTrigger asChild>
                    <TableRow className="hover:bg-[#F8F9FA] cursor-pointer transition-colors border-b border-[#F1F3F4]">
                      <TableCell className="font-medium text-[#202124] whitespace-nowrap py-4 px-6">
                        {lead.name}
                      </TableCell>
                      <TableCell className="text-[#5f6368] whitespace-nowrap py-4 px-6">
                        {lead.company}
                      </TableCell>
                      <TableCell className="text-[#5f6368] whitespace-nowrap py-4 px-6">
                        {lead.jobTitle}
                      </TableCell>
                      <TableCell className="whitespace-nowrap py-4 px-6">
                        <a
                          href={lead.linkedInUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#1A73E8] hover:text-[#1557B0] font-medium transition-colors duration-200 flex items-center gap-2"
                          onClick={(e) => e.stopPropagation()}
                        >
                          View Profile
                          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
                          </svg>
                        </a>
                      </TableCell>
                      {criterias.map((criteria, criteriaIndex) => {
                        const match = getCriteriaMatch(lead, criteria);
                        return (
                          <TableCell key={criteriaIndex} className="text-center py-4 px-6">
                            <Badge
                              variant={match?.match ? "default" : "outline"}
                              className={
                                match?.match
                                  ? "bg-[#34A853] hover:bg-[#2D8F47] text-white border-[#34A853] px-3 py-1.5 font-medium rounded-md"
                                  : "bg-white hover:bg-[#FEF7F0] text-[#EA4335] border-[#EA4335] px-3 py-1.5 font-medium rounded-md"
                              }
                            >
                              {match?.match ? "✓ Match" : "✗ No Match"}
                            </Badge>
                          </TableCell>
                        );
                      })}
                    </TableRow>
                  </TooltipTrigger>
                  <TooltipContent side="top" className="max-w-sm p-4 bg-white border border-[#E8EAED] shadow-lg rounded-md">
                    <div className="space-y-3">
                      <h4 className="font-medium text-[#202124] text-sm">
                        Why {lead.name} was selected:
                      </h4>
                      <p className="text-sm text-[#5f6368] leading-relaxed">
                        {lead.description}
                      </p>
                    </div>
                  </TooltipContent>
                </Tooltip>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </TooltipProvider>
  );
}

import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { Lead } from '@/types/icp';

interface LeadCardProps {
  lead: Lead;
}

export function LeadCard({ lead }: LeadCardProps) {
  return (
    <Card className="w-full bg-white border border-gray-200 rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200">
      <CardHeader className="border-b border-gray-100 bg-brand-surface rounded-t-lg">
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-lg text-brand-on-surface font-semibold">{lead.name}</CardTitle>
            <CardDescription className="text-sm text-brand-on-surface-variant mt-1">
              {lead.jobTitle} at {lead.company}
            </CardDescription>
          </div>
          <a
            href={lead.linkedInUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-brand-primary hover:text-brand-primary-dark text-sm font-medium transition-colors duration-200 flex items-center gap-1"
          >
            LinkedIn →
          </a>
        </div>
      </CardHeader>
      <CardContent className="space-y-4 p-6 bg-white rounded-b-lg">
        <p className="text-sm text-brand-on-surface leading-relaxed">{lead.description}</p>
        
        <div className="space-y-2">
          <h4 className="text-sm font-semibold text-brand-on-surface">Criteria Match:</h4>
          <div className="flex flex-wrap gap-2">
            {lead.criterionList.map((criterion, index) => (
              <Badge
                key={index}
                variant={criterion.match ? "default" : "outline"}
                className={
                  criterion.match 
                    ? "bg-brand-secondary hover:bg-brand-secondary-dark text-white border-brand-secondary rounded-full px-3 py-1" 
                    : "bg-white hover:bg-gray-50 text-brand-error border-brand-error rounded-full px-3 py-1"
                }
              >
                {criterion.match ? "✓" : "✗"} {criterion.name}
              </Badge>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

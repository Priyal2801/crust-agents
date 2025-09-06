import { Loader2, Search, Users, CheckCircle } from "lucide-react";
import { Card } from "@/components/ui/card";

interface StatusDisplayProps {
  status: string | null;
}

const statusConfig = {
  SEARCHING_CRITERIA: {
    icon: Search,
    title: "Searching Criteria",
    description: "Analyzing your requirements and setting up search parameters...",
    color: "text-warning"
  },
  FINDING_LEADS: {
    icon: Users,
    title: "Finding Leads",
    description: "Scanning databases and profiles to find matching leads...",
    color: "text-primary"
  },
  FOUND_LEADS: {
    icon: CheckCircle,
    title: "Leads Found",
    description: "Successfully found matching leads for your criteria!",
    color: "text-success"
  }
};

export function StatusDisplay({ status }: StatusDisplayProps) {
  if (!status) return null;

  const config = statusConfig[status as keyof typeof statusConfig];
  if (!config) return null;

  const { icon: Icon, title, description, color } = config;
  const isLoading = status !== "FOUND_LEADS";

  return (
    <Card className="p-6 bg-card border-border animate-fade-in">
      <div className="flex items-center space-x-4">
        <div className={`p-3 rounded-full bg-secondary ${isLoading ? 'animate-pulse-glow' : ''}`}>
          {isLoading ? (
            <Loader2 className={`h-6 w-6 ${color} animate-spin`} />
          ) : (
            <Icon className={`h-6 w-6 ${color}`} />
          )}
        </div>
        
        <div className="flex-1">
          <h3 className={`text-lg font-semibold ${color}`}>
            {title}
          </h3>
          <p className="text-muted-foreground text-sm">
            {description}
          </p>
        </div>
        
        {isLoading && (
          <div className="flex space-x-1">
            <div className="w-2 h-2 bg-primary rounded-full animate-bounce"></div>
            <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
            <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
          </div>
        )}
      </div>
    </Card>
  );
}
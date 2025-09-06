import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ExternalLink, User } from "lucide-react";

interface Profile {
  name: string;
  linkedinurl: string;
  jobtitle: string;
}

interface ProfileCardProps {
  profile: Profile;
  index: number;
}

export function ProfileCard({ profile, index }: ProfileCardProps) {
  return (
    <Card className="p-4 bg-card border-border hover:border-primary/50 transition-all duration-200 animate-fade-in group" 
          style={{ animationDelay: `${index * 0.1}s` }}>
      <div className="flex items-start space-x-4">
        <div className="p-2 rounded-full bg-primary/10 group-hover:bg-primary/20 transition-colors">
          <User className="h-5 w-5 text-primary" />
        </div>
        
        <div className="flex-1 space-y-2">
          <h3 className="font-semibold text-foreground text-lg">
            {profile.name}
          </h3>
          <p className="text-muted-foreground text-sm">
            {profile.jobtitle}
          </p>
          
          <Button 
            variant="outline" 
            size="sm" 
            className="mt-3 border-primary/20 hover:border-primary hover:bg-primary/10 text-primary"
            onClick={() => window.open(profile.linkedinurl, '_blank')}
          >
            <ExternalLink className="h-4 w-4 mr-2" />
            View LinkedIn
          </Button>
        </div>
      </div>
    </Card>
  );
}
import { ProfileCard } from "./ProfileCard";
import { Card } from "@/components/ui/card";

interface Profile {
  name: string;
  linkedinurl: string;
  jobtitle: string;
}

interface ProfileListProps {
  profiles: Profile[];
}

export function ProfileList({ profiles }: ProfileListProps) {
  if (profiles.length === 0) return null;

  return (
    <div className="w-full max-w-4xl mx-auto">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-foreground mb-2">
          Found {profiles.length} Qualified Leads
        </h2>
        <p className="text-muted-foreground">
          Here are the leads that match your criteria
        </p>
      </div>
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {profiles.map((profile, index) => (
          <ProfileCard 
            key={`${profile.name}-${profile.linkedinurl}`} 
            profile={profile} 
            index={index}
          />
        ))}
      </div>
    </div>
  );
}
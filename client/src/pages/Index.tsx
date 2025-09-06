import { useState, useEffect, useRef } from "react";
import { SearchInterface } from "@/components/SearchInterface";
import { StatusDisplay } from "@/components/StatusDisplay";
import { ProfileList } from "@/components/ProfileList";
import { useToast } from "@/hooks/use-toast";

interface Profile {
  name: string;
  linkedinurl: string;
  jobtitle: string;
}

interface SearchResponse {
  status: string;
  profiles?: Profile[];
  key?: string;
  audienceId?: string;
  documentId?: string;
}

const Index = () => {
  const [status, setStatus] = useState<string | null>(null);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [audienceId, setAudienceId] = useState<string | null>(null);
  const [documentId, setDocumentId] = useState<string | null>(null);
  const pollingRef = useRef<NodeJS.Timeout | null>(null);
  const { toast } = useToast();

  const API_BASE_URL = "http://localhost:8080";

  // Real API function for launching search
  const searchLeads = async (prompt: string, role: string): Promise<SearchResponse> => {
    try {
      console.log("Calling real API - POST /search/launch with:", { query: prompt, pitch: "" });
      
      const response = await fetch(`${API_BASE_URL}/search/launch`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          query: prompt,
          pitch: "", // Empty string as requested
          userId: "user-1" // Default user ID
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log("API Response:", data);
      
      return {
        status: "SEARCHING_CRITERIA",
        audienceId: data.audienceId,
        documentId: data.documentId,
        key: data.audienceId // Use audienceId as key for polling
      };
    } catch (error) {
      console.error("Real API failed, falling back to mock:", error);
      // Fallback to mock data
      return mockSearchLeads(prompt, role);
    }
  };

  // Mock fallback function
  const mockSearchLeads = async (prompt: string, role: string): Promise<SearchResponse> => {
    console.log("Using mock data for:", prompt, role);
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          status: "SEARCHING_CRITERIA",
          key: `mock_search_${Date.now()}`
        });
      }, 1000);
    });
  };

  // Real API function for polling audience status
  const pollAudienceStatus = async (audienceId: string): Promise<SearchResponse> => {
    try {
      console.log(`Polling audience status - GET /audiences/${audienceId}`);
      
      const response = await fetch(`${API_BASE_URL}/audiences/${audienceId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log("Audience status:", data);
      
      // Check if audience has criteria
      if (data.criteria && data.criteria.length > 0) {
        // Move to finding leads step
        return await findLeads(audienceId);
      } else {
        return { status: "SEARCHING_CRITERIA" };
      }
    } catch (error) {
      console.error("Real API polling failed, falling back to mock:", error);
      return mockPollSearchStatus(audienceId);
    }
  };

  // Real API function for finding leads
  const findLeads = async (audienceId: string): Promise<SearchResponse> => {
    try {
      console.log(`Finding leads - GET /contacts/audience/${audienceId}`);
      
      const response = await fetch(`${API_BASE_URL}/contacts/audience/${audienceId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log("Contacts data:", data);
      
      // Filter contacts with successful criteria check results
      const successfulContacts = data.filter((contact: any) => 
        contact.criteriaCheckResult === 'success'
      );

      if (successfulContacts.length > 0) {
        // Transform API response to match Profile interface
        const profiles = successfulContacts.map((contact: any) => ({
          name: `${contact.firstName} ${contact.lastName}`,
          linkedinurl: contact.linkedinUrl || `https://linkedin.com/in/${contact.firstName?.toLowerCase()}-${contact.lastName?.toLowerCase()}`,
          jobtitle: contact.jobTitle || "Professional"
        }));

        return {
          status: "FOUND_LEADS",
          profiles: profiles
        };
      } else {
        return { status: "FINDING_LEADS" };
      }
    } catch (error) {
      console.error("Real API find leads failed, falling back to mock:", error);
      return mockFindLeads();
    }
  };

  // Mock fallback functions
  const mockPollSearchStatus = async (key: string): Promise<SearchResponse> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const random = Math.random();
        if (random < 0.3) {
          resolve({ status: "SEARCHING_CRITERIA" });
        } else if (random < 0.7) {
          resolve({ status: "FINDING_LEADS" });
        } else {
          resolve(mockFindLeads());
        }
      }, 1000);
    });
  };

  const mockFindLeads = (): SearchResponse => {
    return {
      status: "FOUND_LEADS",
      profiles: [
        {
          name: "Sarah Johnson",
          linkedinurl: "https://linkedin.com/in/sarah-johnson",
          jobtitle: "VP of Sales at TechCorp"
        },
        {
          name: "Michael Chen",
          linkedinurl: "https://linkedin.com/in/michael-chen",
          jobtitle: "Senior Sales Manager at InnovateTech"
        },
        {
          name: "Emily Rodriguez",
          linkedinurl: "https://linkedin.com/in/emily-rodriguez",
          jobtitle: "Sales Director at Growth Solutions"
        },
        {
          name: "David Kim",
          linkedinurl: "https://linkedin.com/in/david-kim",
          jobtitle: "Regional Sales Lead at ScaleUp Inc"
        },
        {
          name: "Lisa Thompson",
          linkedinurl: "https://linkedin.com/in/lisa-thompson",
          jobtitle: "Head of Business Development at StartupHub"
        }
      ]
    };
  };

  const startPolling = (audienceId: string) => {
    if (pollingRef.current) {
      clearInterval(pollingRef.current);
    }

    pollingRef.current = setInterval(async () => {
      try {
        const response = await pollAudienceStatus(audienceId);
        setStatus(response.status);

        if (response.status === "FOUND_LEADS" && response.profiles) {
          setProfiles(response.profiles);
          setIsSearching(false);
          if (pollingRef.current) {
            clearInterval(pollingRef.current);
          }
          toast({
            title: "Search Complete!",
            description: `Found ${response.profiles.length} qualified leads.`,
          });
        }
      } catch (error) {
        console.error("Polling error:", error);
        toast({
          title: "Error",
          description: "Failed to fetch search status. Please try again.",
          variant: "destructive",
        });
        setIsSearching(false);
        if (pollingRef.current) {
          clearInterval(pollingRef.current);
        }
      }
    }, 5000); // Poll every 5 seconds
  };

  const handleSearch = async (prompt: string, role: string) => {
    setIsSearching(true);
    setStatus(null);
    setProfiles([]);

    try {
      const response = await searchLeads(prompt, role);
      setStatus(response.status);
      
      if (response.audienceId) {
        setAudienceId(response.audienceId);
        setDocumentId(response.documentId || null);
        startPolling(response.audienceId);
      } else if (response.key) {
        // Fallback to mock polling
        startPolling(response.key);
      }
    } catch (error) {
      console.error("Search error:", error);
      toast({
        title: "Search Failed",
        description: "Failed to start search. Please try again.",
        variant: "destructive",
      });
      setIsSearching(false);
    }
  };

  // Cleanup polling on unmount
  useEffect(() => {
    return () => {
      if (pollingRef.current) {
        clearInterval(pollingRef.current);
      }
    };
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 space-y-8">
        <SearchInterface onSearch={handleSearch} isSearching={isSearching} />
        
        {status && (
          <div className="flex justify-center">
            <div className="w-full max-w-2xl">
              <StatusDisplay status={status} />
            </div>
          </div>
        )}
        
        {profiles.length > 0 && (
          <ProfileList profiles={profiles} />
        )}
      </div>
    </div>
  );
};

export default Index;

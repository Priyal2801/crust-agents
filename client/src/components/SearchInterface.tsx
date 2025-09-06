import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search } from "lucide-react";

interface SearchInterfaceProps {
  onSearch: (prompt: string, role: string) => void;
  isSearching: boolean;
}

export function SearchInterface({ onSearch, isSearching }: SearchInterfaceProps) {
  const [prompt, setPrompt] = useState("");
  const [role, setRole] = useState("SALES");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (prompt.trim()) {
      onSearch(prompt, role);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto space-y-4">
      <div className="text-center space-y-2">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-primary-glow bg-clip-text text-transparent">
          Lead Finder
        </h1>
        <p className="text-muted-foreground text-lg">
          Find qualified leads with AI-powered search
        </p>
      </div>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Describe your ideal lead criteria..."
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            className="pl-10 h-12 text-base border-2 border-border bg-card focus:border-primary transition-colors"
            disabled={isSearching}
          />
        </div>
        
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>Role:</span>
          </div>
          <Select value={role} onValueChange={setRole} disabled={isSearching}>
            <SelectTrigger className="w-32 bg-card border-border">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-popover border-border">
              <SelectItem value="SALES">SALES</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Button 
          type="submit" 
          disabled={!prompt.trim() || isSearching}
          className="w-full h-12 text-base font-semibold bg-primary hover:bg-primary/90 disabled:opacity-50 transition-all duration-200"
        >
          {isSearching ? "Searching..." : "Find Leads"}
        </Button>
      </form>
    </div>
  );
}
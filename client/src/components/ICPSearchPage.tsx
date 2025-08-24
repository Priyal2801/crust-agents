import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { LeadsTable } from '@/components/LeadsTable';
import { SearchStatus } from '@/components/SearchStatus';
import { icpService } from '@/api/icpService';
import type { SearchStatusResponse } from '@/types/icp';

export function ICPSearchPage() {
  const [searchText, setSearchText] = useState('');
  const [document, setDocument] = useState('');
  const [category, setCategory] = useState('sales');
  const [isSearching, setIsSearching] = useState(false);
  const [searchResult, setSearchResult] = useState<SearchStatusResponse | null>(null);
  const [error, setError] = useState<string>('');
  const [requestId, setRequestId] = useState<string>('');

  // Poll for search status
  useEffect(() => {
    if (!requestId || !isSearching) return;

    const interval = setInterval(async () => {
      try {
        const status = await icpService.getSearchStatus(requestId);
        setSearchResult(status);

        // Stop polling if we reach a terminal state
        if (status.state === 'SUCCESS' || status.state === 'FAILURE') {
          setIsSearching(false);
          if (status.state === 'FAILURE' && status.error) {
            setError(status.error);
          }
        }
      } catch (err) {
        setError('Failed to get search status');
        setIsSearching(false);
      }
    }, 2000); // Poll every 2 seconds

    return () => clearInterval(interval);
  }, [requestId, isSearching]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate input
    if (searchText.length < 10) {
      setError('Search text must be at least 10 characters long');
      return;
    }

    setError('');
    setIsSearching(true);
    setSearchResult(null);

    try {
      const response = await icpService.createSearch({
        searchText,
        document: document.trim() || undefined,
        category
      });

      if (response.error) {
        setError(response.error);
        setIsSearching(false);
        return;
      }

      setRequestId(response.requestId);
    } catch (err) {
      setError('Failed to start search');
      setIsSearching(false);
    }
  };

  const handleReset = () => {
    setSearchText('');
    setDocument('');
    setCategory('sales');
    setIsSearching(false);
    setSearchResult(null);
    setError('');
    setRequestId('');
  };

  return (
    <div className="min-h-screen bg-white py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-8">
        <div className="text-center space-y-6 py-8">
          <h1 className="text-5xl font-bold text-[#202124] tracking-tight">ICP Search Agent</h1>
          <p className="text-xl text-[#5f6368] max-w-2xl mx-auto leading-relaxed font-normal">
            Find your ideal customer profile using AI-powered search
          </p>
        </div>

        <Card className="bg-white border border-[#E8EAED] rounded-lg shadow-sm">
          <CardHeader className="px-8 py-6 border-b border-[#E8EAED]">
            <CardTitle className="text-[#202124] text-2xl font-semibold mb-2">Search Configuration</CardTitle>
            <CardDescription className="text-[#5f6368] text-base leading-relaxed">
              Enter your search criteria and any relevant documents to find matching leads
            </CardDescription>
          </CardHeader>
          <CardContent className="px-8 py-8">
            <form onSubmit={handleSubmit} className="space-y-8">
              <div className="space-y-4">
                <Label htmlFor="searchText" className="text-[#202124] font-medium text-base block mb-3">
                  Search Text <span className="text-[#EA4335]">*</span>
                </Label>
                <Input
                  id="searchText"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder="e.g., Senior technology executives in B2B SaaS companies with 50-500 employees..."
                  disabled={isSearching}
                  className="w-full h-12 px-4 py-3 border border-[#DADCE0] rounded-md bg-white text-[#202124] placeholder-[#5f6368] focus:border-[#1A73E8] focus:ring-2 focus:ring-[#1A73E8]/20 focus:outline-none transition-all duration-200 disabled:bg-[#F8F9FA] disabled:text-[#5f6368] disabled:border-[#F1F3F4]"
                />
                <p className="text-sm text-[#5f6368] mt-2">
                  Minimum 10 characters. Current: <span className={searchText.length >= 10 ? "text-[#34A853] font-medium" : "text-[#FBBC04] font-medium"}>{searchText.length}</span>
                </p>
              </div>

              <div className="space-y-4">
                <Label htmlFor="category" className="text-[#202124] font-medium text-base block mb-3">
                  Category <span className="text-[#EA4335]">*</span>
                </Label>
                <Select value={category} onValueChange={setCategory} disabled={isSearching}>
                  <SelectTrigger className="w-full h-12 px-4 py-3 border border-[#DADCE0] rounded-md bg-white text-[#202124] focus:border-[#1A73E8] focus:ring-2 focus:ring-[#1A73E8]/20 focus:outline-none transition-all duration-200 disabled:bg-[#F8F9FA] disabled:text-[#5f6368] disabled:border-[#F1F3F4]">
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>
                  <SelectContent className="bg-white border border-[#E8EAED] rounded-md shadow-lg">
                    <SelectItem value="sales" className="cursor-pointer hover:bg-[#F8F9FA] focus:bg-[#F8F9FA] text-[#202124]">
                      Sales
                    </SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-sm text-[#5f6368] mt-2">
                  Select the category for your search (currently only 'Sales' is available)
                </p>
              </div>

              <div className="space-y-4">
                <Label htmlFor="document" className="text-[#202124] font-medium text-base block mb-3">
                  Supporting Documents (Optional)
                </Label>
                <Textarea
                  id="document"
                  value={document}
                  onChange={(e) => setDocument(e.target.value)}
                  placeholder="Paste any relevant documents, company descriptions, or additional context here..."
                  disabled={isSearching}
                  rows={6}
                  className="w-full px-4 py-3 border border-[#DADCE0] rounded-md bg-white text-[#202124] placeholder-[#5f6368] focus:border-[#1A73E8] focus:ring-2 focus:ring-[#1A73E8]/20 focus:outline-none transition-all duration-200 disabled:bg-[#F8F9FA] disabled:text-[#5f6368] disabled:border-[#F1F3F4] resize-vertical min-h-[120px]"
                />
                <p className="text-sm text-[#5f6368] mt-2">
                  Additional context to help refine the search criteria
                </p>
              </div>

              {error && (
                <Alert variant="destructive" className="border-[#EA4335] bg-[#FEF7F0] rounded-md p-4">
                  <AlertDescription className="text-[#EA4335] font-medium">{error}</AlertDescription>
                </Alert>
              )}

              <div className="flex gap-4 pt-4">
                <Button
                  type="submit"
                  disabled={isSearching || searchText.length < 10}
                  className="flex-1 bg-[#1A73E8] hover:bg-[#1557B0] disabled:bg-[#F1F3F4] disabled:cursor-not-allowed disabled:text-[#5f6368] text-white font-medium py-3 px-6 rounded-md shadow-sm hover:shadow-md transition-all duration-200 flex items-center justify-center min-h-[48px]"
                >
                  {isSearching ? (
                    <>
                      <div className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full mr-3"></div>
                      Searching...
                    </>
                  ) : (
                    'Start Search'
                  )}
                </Button>
                
                {(searchResult || isSearching) && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleReset}
                    disabled={isSearching}
                    className="border border-[#DADCE0] bg-white text-[#1A73E8] hover:bg-[#F8F9FA] hover:border-[#1A73E8] disabled:bg-[#F8F9FA] disabled:cursor-not-allowed disabled:text-[#5f6368] disabled:border-[#F1F3F4] font-medium py-3 px-6 rounded-md transition-all duration-200 min-h-[48px]"
                  >
                    Reset
                  </Button>
                )}
              </div>
            </form>
          </CardContent>
        </Card>

        {searchResult && (
          <Card className="bg-white border border-[#E8EAED] rounded-lg shadow-sm">
            <CardHeader className="px-8 py-6 border-b border-[#E8EAED]">
              <CardTitle className="text-[#202124] text-2xl font-semibold">Search Progress</CardTitle>
            </CardHeader>
            <CardContent className="px-8 py-8">
              <SearchStatus
                state={searchResult.state}
                criterias={searchResult.criterias}
              />
            </CardContent>
          </Card>
        )}

        {searchResult?.leads && searchResult.leads.length > 0 && (
          <div className="space-y-6">
            <Card className="bg-white border border-[#E8EAED] rounded-lg shadow-sm">
              <CardHeader className="px-8 py-6 border-b border-[#E8EAED]">
                <CardTitle className="text-[#202124] text-2xl font-semibold">Search Results</CardTitle>
                <CardDescription className="text-[#5f6368] text-base mt-2">
                  Found {searchResult.leads.length} matching leads
                </CardDescription>
              </CardHeader>
            </Card>

            <div className="bg-white border border-[#E8EAED] rounded-lg shadow-sm overflow-hidden">
              <LeadsTable 
                leads={searchResult.leads} 
                criterias={searchResult.criterias || []} 
              />
            </div>
          </div>
        )}

        {searchResult?.state === 'SUCCESS' && (!searchResult.leads || searchResult.leads.length === 0) && (
          <Card className="bg-white border border-[#E8EAED] rounded-lg shadow-sm">
            <CardContent className="text-center py-12">
              <div className="max-w-md mx-auto">
                <div className="text-[#5f6368] mb-4">
                  <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <h3 className="text-lg font-medium text-[#202124] mb-2">No Results Found</h3>
                <p className="text-[#5f6368]">
                  No leads found matching your criteria. Try adjusting your search parameters.
                </p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

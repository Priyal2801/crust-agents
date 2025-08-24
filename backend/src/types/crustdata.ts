// Crustdata API Response Types

export interface CrustdataEmployer {
  company_headcount_latest: number;
  company_headcount_range: string;
  company_headquarters_country: string;
  company_id: number;
  company_industries: string[];
  company_linkedin_id: string;
  company_linkedin_profile_url: string;
  company_type: string;
  company_website: string;
  company_website_domain: string;
  description: string;
  end_date?: string; // ISO date string, optional for current positions
  function_category: string;
  linkedin_id: string;
  location: string;
  name: string;
  position_id: number;
  seniority_level: string;
  start_date: string; // ISO date string
  title: string;
  years_at_company: string;
  years_at_company_raw: number;
}

export interface CrustdataEducation {
  activities_and_societies: string;
  degree_name: string;
  field_of_study: string;
  institute_linkedin_id: string;
  institute_linkedin_url: string;
  institute_logo_url: string;
  institute_name: string;
  start_date?: string; // ISO date string
  end_date?: string; // ISO date string
}

export interface CrustdataCertification {
  name: string;
  url?: string;
  issued_date?: string; // ISO date string
  expiration_date?: string; // ISO date string
}

export interface CrustdataHonor {
  title: string;
  description?: string;
  issued_date?: string; // ISO date string
}

export interface CrustdataProfile {
  // Basic info
  person_id: number;
  first_name: string;
  last_name: string;
  name: string;
  headline: string;
  summary: string;
  
  // LinkedIn & Social
  linkedin_profile_url: string;
  flagship_profile_url: string;
  twitter_handle?: string;
  
  // Profile images
  profile_picture_url: string;
  profile_picture_permalink: string;
  
  // Location & Contact
  region: string;
  emails: string[];
  num_of_connections: number;
  
  // Experience & Skills
  skills: string[];
  languages: string[];
  years_of_experience: string;
  years_of_experience_raw: number;
  recently_changed_jobs: boolean;
  
  // Employment history
  current_employers: CrustdataEmployer[];
  past_employers: CrustdataEmployer[];
  all_employers: CrustdataEmployer[];
  
  // Education & Credentials
  education_background: CrustdataEducation[];
  certifications: CrustdataCertification[];
  honors: CrustdataHonor[];
  
  // Metadata
  last_updated: string; // ISO date string
  updated_at: string; // ISO date string
}

export interface CrustdataSuccessResponse {
  success: true;
  data: {
    next_cursor?: string;
    profiles: CrustdataProfile[];
    [key: string]: any;
  };
  hasResults: boolean;
}

export interface CrustdataErrorResponse {
  success: false;
  error: string;
  hasResults: false;
}

export type CrustdataResponse = CrustdataSuccessResponse | CrustdataErrorResponse;

// Contact Tags based on profile analysis
export interface ContactTags {
  hasLinkedIn: boolean;
  hasEmail: boolean;
  hasTwitter: boolean;
  currentCompany?: string;
  seniority: 'entry' | 'mid' | 'senior' | 'director' | 'cxo' | 'unknown';
  experienceYears: number;
  recentlyChangedJobs: boolean;
  primarySkills: string[]; // Top 5 skills
  industries: string[]; // Current company industries
  regions: string[];
  educationLevel?: 'high_school' | 'bachelors' | 'masters' | 'phd' | 'professional' | 'unknown';
}

// Helper function to extract tags from profile
export function extractContactTags(profile: CrustdataProfile): ContactTags {
  const hasLinkedIn = !!(profile.linkedin_profile_url && profile.linkedin_profile_url.trim() !== '');
  const hasEmail = profile.emails && profile.emails.length > 0;
  const hasTwitter = !!(profile.twitter_handle && profile.twitter_handle.trim() !== '');
  
  // Determine seniority based on current employers
  let seniority: ContactTags['seniority'] = 'unknown';
  if (profile.current_employers && profile.current_employers.length > 0) {
    const seniorityLevels = profile.current_employers.map(emp => emp.seniority_level.toLowerCase());
    if (seniorityLevels.some(level => level.includes('cxo') || level.includes('ceo') || level.includes('cto') || level.includes('cfo'))) {
      seniority = 'cxo';
    } else if (seniorityLevels.some(level => level.includes('director'))) {
      seniority = 'director';
    } else if (seniorityLevels.some(level => level.includes('senior'))) {
      seniority = 'senior';
    } else if (seniorityLevels.some(level => level.includes('mid') || level.includes('manager'))) {
      seniority = 'mid';
    } else if (seniorityLevels.some(level => level.includes('entry') || level.includes('junior'))) {
      seniority = 'entry';
    }
  }
  
  // Get current company
  const currentCompany = profile.current_employers && profile.current_employers.length > 0 
    ? profile.current_employers[0].name 
    : undefined;
  
  // Get primary skills (top 5)
  const primarySkills = profile.skills ? profile.skills.slice(0, 5) : [];
  
  // Get industries from current employers
  const industries = profile.current_employers 
    ? [...new Set(profile.current_employers.flatMap(emp => emp.company_industries))]
    : [];
  
  // Extract regions
  const regions = profile.region ? [profile.region] : [];
  
  // Determine education level
  let educationLevel: ContactTags['educationLevel'] = 'unknown';
  if (profile.education_background && profile.education_background.length > 0) {
    const degrees = profile.education_background.map(edu => edu.degree_name.toLowerCase());
    if (degrees.some(degree => degree.includes('phd') || degree.includes('doctorate'))) {
      educationLevel = 'phd';
    } else if (degrees.some(degree => degree.includes('master') || degree.includes('mba') || degree.includes('ms') || degree.includes('ma'))) {
      educationLevel = 'masters';
    } else if (degrees.some(degree => degree.includes('bachelor') || degree.includes('bs') || degree.includes('ba') || degree.includes('btech'))) {
      educationLevel = 'bachelors';
    } else if (degrees.some(degree => degree.includes('high school') || degree.includes('secondary'))) {
      educationLevel = 'high_school';
    } else {
      educationLevel = 'professional';
    }
  }
  
  return {
    hasLinkedIn,
    hasEmail,
    hasTwitter,
    currentCompany,
    seniority,
    experienceYears: profile.years_of_experience_raw,
    recentlyChangedJobs: profile.recently_changed_jobs,
    primarySkills,
    industries,
    regions,
    educationLevel
  };
}

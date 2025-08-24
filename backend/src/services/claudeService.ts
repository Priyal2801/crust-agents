import Anthropic from '@anthropic-ai/sdk';
import { config } from '../config/env';

// Initialize Claude client
const anthropic = new Anthropic({
  apiKey: process.env.CLAUDE_API_KEY,
});

export interface ClaudeResponse {
  success: boolean;
  content?: string;
  error?: string;
}

export class ClaudeService {
  /**
   * Send a text prompt to Claude and get a response
   * @param prompt - The user's text prompt
   * @param model - The Claude model to use (defaults to claude-3-5-sonnet-20241022)
   * @param maxTokens - Maximum tokens for the response (defaults to 1024)
   * @returns Promise<ClaudeResponse>
   */
  static async generateResponse(
    prompt: string,
    model: string = 'claude-3-5-sonnet-20241022',
    maxTokens: number = 1024
  ): Promise<ClaudeResponse> {
    try {
      if (!process.env.CLAUDE_API_KEY) {
        throw new Error('CLAUDE_API_KEY is not configured');
      }

      if (!prompt || prompt.trim().length === 0) {
        throw new Error('Prompt cannot be empty');
      }

      const message = await anthropic.messages.create({
        model,
        max_tokens: maxTokens,
        messages: [
          {
            role: 'user',
            content: prompt,
          },
        ],
      });

      // Extract content from response
      const content = message.content[0];
      if (content.type === 'text') {
        return {
          success: true,
          content: content.text,
        };
      } else {
        throw new Error('Unexpected response format from Claude');
      }
    } catch (error) {
      console.error('Claude API error:', error);
      
      if (error instanceof Error) {
        return {
          success: false,
          error: error.message,
        };
      }
      
      return {
        success: false,
        error: 'An unexpected error occurred while communicating with Claude',
      };
    }
  }

  /**
   * Get available Claude models
   * @returns Promise<string[]>
   */
  static async getAvailableModels(): Promise<string[]> {
    try {
      // Note: The models.list() API is not available in the current SDK version
      // Return a list of known Claude models instead
      return [
        'claude-3-5-sonnet-20241022',
        'claude-3-5-haiku-20241022',
        'claude-3-opus-20240229',
        'claude-3-sonnet-20240229',
        'claude-3-haiku-20240307'
      ];
    } catch (error) {
      console.error('Error getting Claude models:', error);
      return [];
    }
  }

  /**
   * Check if Claude service is properly configured
   * @returns boolean
   */
  static isConfigured(): boolean {
    return !!process.env.CLAUDE_API_KEY;
  }
} 
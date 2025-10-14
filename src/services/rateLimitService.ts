import { RateLimitData } from "../types";

export class RateLimitService {
  private readonly DAILY_LIMIT = 80000;
  private usage: Map<string, RateLimitData> = new Map(); // email -> usage

  checkRateLimitAndUpdate(email: string, wordCount: number): boolean {
    const today = new Date().toISOString().split("T")[0];
    const userUsage = this.usage.get(email);

    if (!userUsage || userUsage.date !== today) {
      if (wordCount > this.DAILY_LIMIT) return false; // still reject if over
      this.usage.set(email, { wordCount, date: today });
      return true;
    }

    if (userUsage.wordCount + wordCount > this.DAILY_LIMIT) {
      return false; // only reject if over the limit
    }

    userUsage.wordCount += wordCount;
    return true;
  }

  getRemainingWords(email: string): number {
    const today = new Date().toISOString().split("T")[0];
    const userUsage = this.usage.get(email);

    if (!userUsage || userUsage.date !== today) {
      return this.DAILY_LIMIT;
    }

    return this.DAILY_LIMIT - userUsage.wordCount;
  }
}
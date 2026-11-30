import { demoCalendar, demoMail, demoReviews } from "@/lib/integrations/demo";
import type { CalendarProvider, MailProvider, ReviewProvider } from "@/lib/integrations/types";

/** First run always uses demo providers. Swap these when OAuth is complete. */
export function getMailProvider(): MailProvider {
  return demoMail;
}

export function getCalendarProvider(): CalendarProvider {
  return demoCalendar;
}

export function getReviewProvider(): ReviewProvider {
  return demoReviews;
}

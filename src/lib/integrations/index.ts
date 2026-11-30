import { demoCalendar, demoMail, demoReviews } from "@/lib/integrations/demo";
import { googleCalendar, googleDrive, googleMail, googleReviewsStub } from "@/lib/integrations/google";
import type { CalendarProvider, DriveProvider, MailProvider, ReviewProvider } from "@/lib/integrations/types";
import { isGoogleConnected } from "@/lib/google-oauth";

const demoDrive: DriveProvider = {
  id: "demo",
  label: "Demo Drive",
  async ensureAgentFolders() {
    return {};
  },
};

export async function getMailProvider(): Promise<MailProvider> {
  if (await isGoogleConnected()) return googleMail;
  return demoMail;
}

export async function getCalendarProvider(): Promise<CalendarProvider> {
  if (await isGoogleConnected()) return googleCalendar;
  return demoCalendar;
}

export async function getReviewProvider(): Promise<ReviewProvider> {
  return demoReviews;
}

export async function getDriveProvider(): Promise<DriveProvider> {
  if (await isGoogleConnected()) return googleDrive;
  return demoDrive;
}

export { googleReviewsStub };

// index.ts
import axios from "axios";
import { sendMessage } from "..";
import { createApplicationURL, generateHeaderWithAuthToken } from "../../consts";

interface CreateApplicationPayload {
  jobId: string;
  dspEnabled: boolean;
  scheduleId: string;
  candidateId: string;
  activeApplicationCheckEnabled: boolean;
}

interface JobData {
  jobTitle: string;
  locationName: string;
  jobType: string;
  employmentType: string;
}

export async function createApplication(
  jobId: string,
  scheduleId: string,
  bbCandidateId: string,
  sessionToken: string,
  jobData: JobData,
  cookie: string
): Promise<boolean> {
  // ⬇⬇⬇ MOCK MODE: return success + send Telegram without calling Amazon
  if (process.env.MOCK_MODE === "1") {
    const notification = {
      Title: jobData.jobTitle,
      Location: jobData.locationName,
      Type: jobData.jobType,
      Employment_Type: jobData.employmentType,
    };
    console.log("MOCK: application created", { jobId, scheduleId });
    await sendMessage(notification);
    return true;
  }
  // ⬆⬆⬆ end mock

  const payload: CreateApplicationPayload = {
    jobId,
    dspEnabled: true,
    scheduleId,
    candidateId: bbCandidateId,
    activeApplicationCheckEnabled: true,
  };

  console.log("📤 Request payload:", JSON.stringify(payload, null, 2));
  console.log("🔗 API URL:", createApplicationURL);

  // Generate proper headers with auth token
  const headers = generateHeaderWithAuthToken(sessionToken);
  headers.cookie = cookie;
  headers["referer"] = `https://hiring.amazon.com/application/us/?CS=true&jobId=${jobId}&locale=en-US&scheduleId=${scheduleId}&ssoEnabled=1`;
  headers["accept"] = "application/json, text/plain, */*";
  headers["content-type"] = "application/json;charset=UTF-8";
  headers["bb-ui-version"] = "bb-ui-v2";

  try {
    const response = await axios.post(createApplicationURL, payload, {
      headers,
      withCredentials: true,
    });

    console.log("response--->", response.data);

    if (response.status === 200 || response.status === 201) {
      const notification = {
        Title: jobData.jobTitle,
        Location: jobData.locationName,
        Type: jobData.jobType,
        Employment_Type: jobData.employmentType,
      };
      console.log("✅ Application created:");
      sendMessage(notification);
    }
    return true;
  } catch (error: any) {
    console.log("error", error);
    console.error("❌ Error creating application:");
    return false;
  }
}

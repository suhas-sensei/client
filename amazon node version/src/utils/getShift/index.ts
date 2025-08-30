import axios from "axios";
import { generateHeaderWithAuthToken, url } from "../../consts";

interface ScheduleCard {
  scheduleId: string;
  jobId: string;
  externalJobTitle: string;
  hireStartDate: string;
  hoursPerWeek: number;
  city: string;
  state: string;
  postalCode: string;
  basePayL10N: string;
  signOnBonusL10N: string;
  totalPayRateL10N: string;
  firstDayOnSiteL10N: string;
}

interface SearchScheduleResponse {
  data: {
    searchScheduleCards: {
      nextToken?: string;
      scheduleCards: ScheduleCard[];
    };
  };
}

export async function getSchedulesForJob(jobId: string, sessionToken: string): Promise<ScheduleCard[] | null> {
    if (process.env.MOCK_MODE === "1") {
    return [
      {
        scheduleId: "SCHED-001",
        jobId,
        externalJobTitle: "Warehouse Associate",
        hireStartDate: "2025-09-15",
        hoursPerWeek: 40,
        city: "Brampton",
        state: "ON",
        postalCode: "L6T",
        basePayL10N: "$21/hr",
        signOnBonusL10N: "",
        totalPayRateL10N: "$21/hr",
        firstDayOnSiteL10N: "Sep 15, 2025",
      },
      {
        scheduleId: "SCHED-002",
        jobId,
        externalJobTitle: "Warehouse Associate",
        hireStartDate: "2025-09-22",
        hoursPerWeek: 20,
        city: "Brampton",
        state: "ON",
        postalCode: "L6T",
        basePayL10N: "$19/hr",
        signOnBonusL10N: "",
        totalPayRateL10N: "$19/hr",
        firstDayOnSiteL10N: "Sep 22, 2025",
      },
    ];
  }

  const start = Date.now();

  const graphqlQuery = `
    query searchScheduleCards($searchScheduleRequest: SearchScheduleRequest!) {
      searchScheduleCards(searchScheduleRequest: $searchScheduleRequest) {
        nextToken
        scheduleCards {
          scheduleId
          jobId
          externalJobTitle
          hireStartDate
          hoursPerWeek
          city
          state
          postalCode
          basePayL10N
          signOnBonusL10N
          totalPayRateL10N
          firstDayOnSiteL10N
        }
      }
    }
  `;

  const today = new Date().toISOString().split("T")[0]; // YYYY-MM-DD

  const variables = {
    searchScheduleRequest: {
      locale: "en-US",
      country: "United States",
      keyWords: "",
      equalFilters: [],
      containFilters: [{ key: "isPrivateSchedule", val: ["false"] }],
      rangeFilters: [{ key: "hoursPerWeek", range: { minimum: 0, maximum: 80 } }],
      orFilters: [],
      dateFilters: [{ key: "firstDayOnSite", range: { startDate: today } }],
      sorters: [{ fieldName: "totalPayRateMax", ascending: "false" }],
      pageSize: 1000,
      jobId: jobId,
      consolidateSchedule: true,
    },
  };

  try {
    const headers = generateHeaderWithAuthToken(sessionToken);
    
    const response = await axios.post<SearchScheduleResponse>(
      url,
      { query: graphqlQuery, variables },
      { headers }
    );

    const end = Date.now();
    console.log("get the shift in", (end - start) / 1000, "seconds");

    if (response.status === 200) {
      return response.data?.data?.searchScheduleCards?.scheduleCards || [];
    } else {
      console.error("Request failed:", response.status);
      return null;
    }
  } catch (err: any) {
    console.error("Error fetching schedules:", err.message);
    return null;
  }
}

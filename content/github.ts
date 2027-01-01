// Settings for the GitHub data shown on the site.

export const GITHUB_USERNAME = "shivprasad08";

/** First year offered in the contribution year selector. */
export const FIRST_YEAR = 2023;

/** Contributions are grouped into days and months in this time zone. */
export const TIME_ZONE = { name: "Asia/Kolkata", offset: "+05:30" };

/** Repositories (owner/name) left out of the external pull requests, e.g. team projects that aren't open source work. */
export const excludedExternalRepos = ["RamanRed/Mental-Health"];

/** External pull requests are listed in this repository order, then newest first. Others follow. */
export const prominentExternalRepos = ["kubernetes/kubernetes", "tensorflow/tensorflow", "sugarlabs/speak-ai"];

/**
 * Repositories left out of the monthly activity.
 * Names are matched without regard to case; `*` matches any characters.
 */
export const IGNORED_REPOS = [
  "MyFirstRepo",
  "myrepo",
  "git2",
  "7xGit_Task1",
  "7xGit_Task2",
  "7xGit_Task3",
  "7xGit_Task4",
  "7xGit_Task5",
  "7xGit_Task6",
  "5.1xGit_Task1",
  "Temp",
  "brainwave",
  "react-firebase-chat",
  "Story",
  "SmallNumberApp",
  "CodeClauseInternship_*",
  "Prodigy_Infotech",
  "CODSOFT",
  "DMW_clg",
  "DMW_mini-project",
  "DEVL-Mini-Project",
  "Job_Salary_Predictor",
  "CNS",
  "Machine_Learning_clg",
  "GenAi",
  "FSDL",
  "FSDL_P",
  "DevOps_Demo1",
  "Rails_one",
  "Todo-List",
  "html-resume",
  "html-portfolio",
  "Blog-Post",
  "Digital-Notes",
  "NotThereYet",
  "SudokuGame",
  "Weather-Dashboard",
];

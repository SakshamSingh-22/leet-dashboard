const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

const PORT = 5000;

const LEETCODE_QUERY = `
  query getUserData($username: String!, $year: Int!) {
    matchedUser(username: $username) {
      username

      profile {
        ranking
        reputation
      }

      submitStats: submitStatsGlobal {
        acSubmissionNum {
          difficulty
          count
          submissions
        }
      }

      badges {
        id
        name
        shortName
        displayName
        icon
        creationDate
      }

      userCalendar(year: $year) {
        activeYears
        streak
        totalActiveDays
        submissionCalendar
      }
    }

    allQuestionsCount {
      difficulty
      count
    }
  }
`;

app.get("/api/leetcode/:username", async (req, res) => {
  try {
    const { username } = req.params;

    const currentYear = new Date().getFullYear();

    const response = await fetch("https://leetcode.com/graphql", {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
        "Referer": "https://leetcode.com/",
        "Origin": "https://leetcode.com",
      },

      body: JSON.stringify({
        query: LEETCODE_QUERY,

        variables: {
          username,
          year: currentYear,
        },
      }),
    });

    const result = await response.json();

    if (result.errors) {
      console.log(result.errors);

      return res.status(400).json({
        error: result.errors[0]?.message || "LeetCode API error",
      });
    }

    const user = result.data?.matchedUser;

    if (!user) {
      return res.status(404).json({
        error: "LeetCode user not found",
      });
    }

    // -----------------------------
    // SOLVED PROBLEMS
    // -----------------------------

    const solvedStats = user.submitStats.acSubmissionNum;

    const getSolved = (difficulty) => {
      const item = solvedStats.find(
        (stat) => stat.difficulty === difficulty
      );

      return item ? item.count : 0;
    };

    // -----------------------------
    // TOTAL QUESTIONS
    // -----------------------------

    const questionStats = result.data.allQuestionsCount;

    const getTotalQuestions = (difficulty) => {
      const item = questionStats.find(
        (stat) => stat.difficulty === difficulty
      );

      return item ? item.count : 0;
    };

    // -----------------------------
    // CALENDAR
    // -----------------------------

    const calendar = user.userCalendar;

    let submissionCalendar = {};

    if (calendar?.submissionCalendar) {
      try {
        submissionCalendar =
          JSON.parse(calendar.submissionCalendar);
      } catch (error) {
        console.log("Could not parse submission calendar");
      }
    }

    // -----------------------------
    // RESPONSE
    // -----------------------------

    res.json({
      username: user.username,

      ranking: user.profile?.ranking ?? null,

      reputation: user.profile?.reputation ?? null,

      solved: {
        total: getSolved("All"),
        easy: getSolved("Easy"),
        medium: getSolved("Medium"),
        hard: getSolved("Hard"),
      },

      questions: {
        total: getTotalQuestions("All"),
        easy: getTotalQuestions("Easy"),
        medium: getTotalQuestions("Medium"),
        hard: getTotalQuestions("Hard"),
      },

      calendar: {
        streak: calendar?.streak ?? 0,
        totalActiveDays:
          calendar?.totalActiveDays ?? 0,
        activeYears:
          calendar?.activeYears ?? [],
        submissionCalendar,
      },

      badges: user.badges ?? [],
    });
  } catch (error) {
    console.error("Server error:", error);

    res.status(500).json({
      error: "Failed to fetch LeetCode data",
    });
  }
});

app.listen(PORT, () => {
  console.log(
    `Server running on http://localhost:${PORT}`
  );
});
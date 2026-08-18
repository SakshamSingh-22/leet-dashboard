import { useState } from "react";
import "./App.css";

function App() {
  const [username, setUsername] = useState("");
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [darkMode, setDarkMode] = useState(false);

  async function fetchStats() {
    if (!username.trim()) {
      setError("Please enter a LeetCode username");
      return;
    }

    setLoading(true);
    setError("");
    setStats(null);

    try {
      const response = await fetch(
        `http://localhost:5000/api/leetcode/${username.trim()}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to fetch stats");
      }

      setStats(data);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }

  function getPercentage(solved, total) {
    if (!total) return 0;

    return Math.min((solved / total) * 100, 100);
  }

  function getRoundedPercentage(solved, total) {
    return Math.round(getPercentage(solved, total));
  }

  return (
    <div className={`app ${darkMode ? "dark" : "light"}`}>

      <div className="container">

        {/* HEADER */}

        <div className="top-bar">

          <div className="header">
            <h1 className="title">
              LeetCode Stats Dashboard
            </h1>

            <p className="subtitle">
              Track your coding progress
            </p>
          </div>

          {/* THEME BUTTON */}

          <button
            className="theme-button"
            onClick={() => setDarkMode(!darkMode)}
            aria-label="Toggle theme"
          >
            {darkMode ? "☀️" : "🌙"}
          </button>

        </div>

        {/* SEARCH */}

        <div className="search-box">

          <input
            type="text"
            placeholder="Enter LeetCode username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                fetchStats();
              }
            }}
          />

          <button
            onClick={fetchStats}
            disabled={loading}
          >
            {loading ? "Fetching..." : "Search"}
          </button>

        </div>

        {/* ERROR */}

        {error && (
          <div className="error">
            {error}
          </div>
        )}

        {/* DASHBOARD */}

        {stats && (
          <div className="dashboard">

            {/* PROFILE */}

            <div className="profile card">

              <div className="profile-header">

                <h2>
                  {stats.username}
                </h2>

                <p>
                  Global Ranking: #
                  {stats.ranking?.toLocaleString()}
                </p>

                <p>
                  Reputation: {stats.reputation}
                </p>

              </div>

              {/* TOTAL SOLVED */}

              <div className="total-solved">

                <div className="total-number">

                  <span>
                    {stats.solved.total}
                  </span>

                  <small>
                    / {stats.questions.total}
                  </small>

                </div>

                <p>
                  Problems Solved
                </p>

              </div>

              {/* DIFFICULTY */}

              <div className="stats-grid">

                {/* EASY */}

                <div className="stat-card easy">

                  <h3>Easy</h3>

                  <div
                    className="progress-circle"
                    style={{
                      "--progress": `${getPercentage(
                        stats.solved.easy,
                        stats.questions.easy
                      )}%`,
                    }}
                  >
                    <div className="circle-content">
                      <strong>
                        {getRoundedPercentage(
                          stats.solved.easy,
                          stats.questions.easy
                        )}
                        %
                      </strong>
                    </div>
                  </div>

                  <p className="solved-count">
                    {stats.solved.easy}
                    <span>
                      {" "}
                      / {stats.questions.easy}
                    </span>
                  </p>

                  <p className="difficulty-label">
                    Problems Solved
                  </p>

                </div>

                {/* MEDIUM */}

                <div className="stat-card medium">

                  <h3>Medium</h3>

                  <div
                    className="progress-circle"
                    style={{
                      "--progress": `${getPercentage(
                        stats.solved.medium,
                        stats.questions.medium
                      )}%`,
                    }}
                  >
                    <div className="circle-content">
                      <strong>
                        {getRoundedPercentage(
                          stats.solved.medium,
                          stats.questions.medium
                        )}
                        %
                      </strong>
                    </div>
                  </div>

                  <p className="solved-count">
                    {stats.solved.medium}
                    <span>
                      {" "}
                      / {stats.questions.medium}
                    </span>
                  </p>

                  <p className="difficulty-label">
                    Problems Solved
                  </p>

                </div>

                {/* HARD */}

                <div className="stat-card hard">

                  <h3>Hard</h3>

                  <div
                    className="progress-circle"
                    style={{
                      "--progress": `${getPercentage(
                        stats.solved.hard,
                        stats.questions.hard
                      )}%`,
                    }}
                  >
                    <div className="circle-content">
                      <strong>
                        {getRoundedPercentage(
                          stats.solved.hard,
                          stats.questions.hard
                        )}
                        %
                      </strong>
                    </div>
                  </div>

                  <p className="solved-count">
                    {stats.solved.hard}
                    <span>
                      {" "}
                      / {stats.questions.hard}
                    </span>
                  </p>

                  <p className="difficulty-label">
                    Problems Solved
                  </p>

                </div>

              </div>
            </div>

            {/* BADGES */}

            <div className="badges-card card">

              <div className="section-header">

                <div>
                  <h2>Badges</h2>

                  <p>
                    Achievements earned on LeetCode
                  </p>
                </div>

              </div>

              {stats.badges.length > 0 ? (

                <div className="badges">

                  {stats.badges.map((badge) => (

                    <div
                      className="badge"
                      key={badge.id}
                    >

                      <div className="badge-image">

                        <img
                          src={badge.icon}
                          alt={badge.displayName}
                        />

                      </div>

                      <p>
                        {badge.displayName}
                      </p>

                      {badge.creationDate && (
                        <small>
                          {new Date(
                            badge.creationDate
                          ).toLocaleDateString()}
                        </small>
                      )}

                    </div>

                  ))}

                </div>

              ) : (

                <p className="no-badges">
                  No badges found.
                </p>

              )}

            </div>

          </div>
        )}

      </div>
    </div>
  );
}

export default App;
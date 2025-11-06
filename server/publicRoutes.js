// File: publicRoutes.js (Corrected)

const express = require('express');
const router = express.Router();
// Assume dbPool is passed from index.js

// Middleware to pass dbPool (using a placeholder function name)
const setDbPool = (dbPool) => (req, res, next) => {
    req.dbPool = dbPool;
    next();
};

// --- CORE HOMEPAGE SNIPPETS ---

// API: Get latest videos (Hero Slider & Scroller)
router.get("/videos/latest", async (req, res) => {
    try {
        const [results] = await req.dbPool.query("SELECT video_id, title, description, embed_url, thumbnail_url, category, published_at FROM videos ORDER BY published_at DESC LIMIT 5");
        res.json(results);
    } catch (err) { console.error("Error fetching latest videos:", err); res.status(500).json({ error: "Database query error", details: err.message }); }
});

// API: Get latest results (Results Snippet)
router.get("/matches/latest-results", async (req, res) => {
  try { 
    // THIS QUERY IS NOW FIXED: (awt.away_team_id was changed to awt.team_id)
    const sqlQuery = `
      SELECT 
        m.match_id, m.status, m.home_team_score, m.away_team_score, 
        ht.short_name AS home_team_short_name, ht.logo_url AS home_logo, 
        awt.short_name AS away_team_short_name, awt.logo_url AS away_logo 
      FROM Matches m 
      JOIN Teams ht ON m.home_team_id = ht.team_id 
      JOIN Teams awt ON m.away_team_id = awt.team_id 
      WHERE m.status = 'Full-Time' 
      ORDER BY m.match_datetime DESC 
      LIMIT 5;
    `;
    const [results] = await req.dbPool.query(sqlQuery); 
    res.json(results); 
  } catch (err) { console.error("Error fetching latest results:", err); res.status(500).json({ error: "Database query error", details: err.message }); }
});

// API: Get latest news (News Snippet)
router.get("/news/latest", async (req, res) => {
  try { 
    const [results] = await req.dbPool.query(`SELECT article_id, title, slug, featured_image_url, category, published_at FROM NewsArticles ORDER BY published_at DESC LIMIT 4;`); 
    res.json(results); 
  } catch (err) { console.error("Error fetching latest news:", err); res.status(500).json({ error: "Database query failed", details: err.message || "Unknown error" }); }
});

// API: Get Top Performers (Homepage Snippet)
router.get("/stats/top-performers", async (req, res) => {
  try {
    const [topScorerRows] = await req.dbPool.query(`SELECT p.player_id, p.name, p.photo_url, t.short_name AS team_short_name, COUNT(me.event_id) AS total_goals FROM MatchEvents me JOIN Players p ON me.player_id = p.player_id JOIN Teams t ON p.team_id = t.team_id WHERE me.event_type = 'Goal' GROUP BY p.player_id ORDER BY total_goals DESC LIMIT 1;`);
    const [topPlaymakerRows] = await req.dbPool.query(`SELECT p.player_id, p.name, p.photo_url, t.short_name AS team_short_name, COUNT(me.event_id) AS total_assists FROM MatchEvents me JOIN Players p ON me.assisted_by_player_id = p.player_id JOIN Teams t ON p.team_id = t.team_id WHERE me.event_type = 'Goal' AND me.assisted_by_player_id IS NOT NULL GROUP BY p.player_id ORDER BY total_assists DESC LIMIT 1;`);
    res.json({ goldenBoot: topScorerRows[0] || null, topPlaymaker: topPlaymakerRows[0] || null });
  } catch (err) { console.error("Error fetching top performers:", err); res.status(500).json({ error: "Database query error", details: err.message }); }
});

// API: Get Season Summary (Homepage Numbers)
router.get("/stats/season-summary", async (req, res) => {
  const seasonId = 1; 
  try { 
    const [goalsResult] = await req.dbPool.query(`SELECT COALESCE(SUM(home_team_score + away_team_score), 0) AS total_goals FROM Matches WHERE season_id = ? AND status = 'Full-Time'`, [seasonId]); 
    const [winnerResult] = await req.dbPool.query(`SELECT t.name, t.logo_url FROM Matches m JOIN Teams t ON m.winner_team_id = t.team_id WHERE m.season_id = ? AND m.status = 'Full-Time' ORDER BY m.match_datetime DESC LIMIT 1`, [seasonId]); 
    res.json({ 
      totalGoals: goalsResult[0]?.total_goals || 0, 
      totalSixesEquivalent: 150, 
      totalFoursEquivalent: 400, 
      seasonWinner: winnerResult[0] || { name: 'TBD', logo_url: 'https://placehold.co/100x100/cccccc/ffffff?text=?' } 
    }); 
  } catch (err) { console.error("Error fetching season summary:", err); res.status(500).json({ error: "Database query error", details: err.message }); }
});

// --- CORE PAGES (Teams, Matches, Standings, Details) ---

// API to get all teams (Public)
router.get("/teams", async (req, res) => {
    try {
        const [results] = await req.dbPool.query("SELECT team_id, name, short_name, logo_url FROM teams ORDER BY name ASC");
        res.json(results);
    } catch (err) { console.error("Error fetching teams:", err); res.status(500).json({ error: "Database query error", details: err.message }); }
});

// API for calculating standings (Points Table)
router.get("/standings", async (req, res) => {
  try {
    const sqlQuery = `
      SELECT t.team_id, t.name AS team_name, t.short_name, t.logo_url, COALESCE(COUNT(m.match_id), 0) AS played, COALESCE(SUM(CASE WHEN m.winner_team_id = t.team_id THEN 1 ELSE 0 END), 0) AS wins, COALESCE(SUM(CASE WHEN m.winner_team_id IS NULL AND m.status = 'Full-Time' THEN 1 ELSE 0 END), 0) AS draws, COALESCE(SUM(CASE WHEN m.winner_team_id IS NOT NULL AND m.winner_team_id != t.team_id THEN 1 ELSE 0 END), 0) AS losses, COALESCE(SUM(CASE WHEN m.home_team_id = t.team_id THEN m.home_team_score WHEN m.away_team_id = t.team_id THEN m.away_team_score END), 0) AS goals_for, COALESCE(SUM(CASE WHEN m.home_team_id = t.team_id THEN m.away_team_score WHEN m.away_team_id = t.team_id THEN m.home_team_score END), 0) AS goals_against, COALESCE(SUM(CASE WHEN m.home_team_id = t.team_id THEN m.home_team_score - m.away_team_score WHEN m.away_team_id = t.team_id THEN m.away_team_score - m.home_team_score END), 0) AS goal_difference, COALESCE(((SUM(CASE WHEN m.winner_team_id = t.team_id THEN 1 ELSE 0 END) * 3) + (SUM(CASE WHEN m.winner_team_id IS NULL AND m.status = 'Full-Time' THEN 1 ELSE 0 END) * 1)), 0) AS points
      FROM Teams t LEFT JOIN Matches m ON (t.team_id = m.home_team_id OR t.team_id = m.away_team_id) AND m.status = 'Full-Time'
      GROUP BY t.team_id ORDER BY points DESC, goal_difference DESC, goals_for DESC;
    `;
    const [results] = await req.dbPool.query(sqlQuery);
    res.json(results);
  } catch (err) { console.error("Error fetching standings:", err); res.status(500).json({ error: "Database query error", details: err.message }); }
});

// API to get ALL matches for a season (Public Fixtures & Results Page)
router.get("/matches", async (req, res) => {
  const seasonId = 1; 
  try { 
    const sqlQuery = `
      SELECT m.match_id, m.match_datetime, m.status, m.home_team_score, m.away_team_score, 
             ht.team_id AS home_team_id, ht.name AS home_team_name, ht.short_name AS home_team_short_name, ht.logo_url AS home_logo, 
             awt.team_id AS away_team_id, awt.name AS away_team_name, awt.short_name AS away_team_short_name, awt.logo_url AS away_logo, 
             v.name AS venue_name, v.city AS venue_city 
      FROM Matches m 
      JOIN Teams ht ON m.home_team_id = ht.team_id 
      JOIN Teams awt ON m.away_team_id = awt.team_id 
      LEFT JOIN Venues v ON m.venue_id = v.venue_id 
      WHERE m.season_id = ? 
      ORDER BY m.match_datetime ASC;
    `; 
    const [results] = await req.dbPool.query(sqlQuery, [seasonId]); 
    res.json(results); 
  } catch (err) { console.error("Error fetching all public matches:", err); res.status(500).json({ error: "Database query error", details: err.message }); }
});

// API: Get single team details + players (Public Team Detail Page)
router.get("/teams/:id/details", async (req, res) => {
  const teamId = req.params.id; if (!teamId || isNaN(parseInt(teamId))) return res.status(400).json({ error: "Invalid team ID provided." });
  try {
    const [teamRows] = await req.dbPool.query(`SELECT t.team_id, t.name, t.short_name, t.logo_url, v.name as venue_name, v.city as venue_city FROM Teams t LEFT JOIN Venues v ON t.home_venue_id = v.venue_id WHERE t.team_id = ?`, [teamId]);
    if (teamRows.length === 0) return res.status(404).json({ message: "Team not found" });
    const teamData = teamRows[0];
    const [playerRows] = await req.dbPool.query(`SELECT player_id, name, position, jersey_number, photo_url FROM Players WHERE team_id = ? ORDER BY position, jersey_number`, [teamId]);
    res.json({ ...teamData, players: playerRows });
  } catch (err) { console.error("Error fetching team details:", err); res.status(500).json({ error: "Database query error", details: err.message }); }
});

// API for single match details + events (Public Match Centre Page)
router.get("/matches/:id/details", async (req, res) => {
  const matchId = req.params.id; if (!matchId || isNaN(parseInt(matchId))) return res.status(400).json({ error: "Invalid match ID provided." }); try { const [matchRows] = await req.dbPool.query(`SELECT m.match_id, m.match_datetime, m.status, m.home_team_score, m.away_team_score, ht.team_id AS home_team_id, ht.name AS home_team_name, ht.short_name AS home_team_short_name, ht.logo_url AS home_logo, awt.team_id AS away_team_id, awt.name AS away_team_name, awt.short_name AS away_team_short_name, awt.logo_url AS away_logo, v.name AS venue_name, v.city AS venue_city FROM Matches m JOIN Teams ht ON m.home_team_id = ht.team_id JOIN Teams awt ON m.away_team_id = awt.team_id LEFT JOIN Venues v ON m.venue_id = v.venue_id WHERE m.match_id = ?`, [matchId]); if (matchRows.length === 0) return res.status(440).json({ message: "Match not found" }); const matchData = matchRows[0]; const [eventRows] = await req.dbPool.query(`SELECT me.event_id, me.event_type, me.minute_of_match, p.name AS player_name, p_assist.name AS assisted_by_player_name, t.short_name AS team_short_name FROM MatchEvents me JOIN Players p ON me.player_id = p.player_id JOIN Teams t ON me.team_id = t.team_id LEFT JOIN Players p_assist ON me.assisted_by_player_id = p_assist.player_id WHERE me.match_id = ? ORDER BY me.minute_of_match ASC`, [matchId]); res.json({ ...matchData, events: eventRows }); } catch (err) { console.error("Error fetching match details:", err); res.status(500).json({ error: "Database query error", details: err.message }); }
});

// --- REMAINING PUBLIC APIS ---

// API: Get public Venues List
router.get("/public/venues", async (req, res) => {
  try {
    const [venues] = await req.dbPool.query("SELECT venue_id, name, city, capacity FROM Venues ORDER BY name");
    res.json(venues);
  } catch (err) { console.error("Error fetching public venues:", err); res.status(500).json({ error: "Database query error", details: err.message }); }
});

// API for player leaderboards (Stats Page)
router.get("/stats/leaderboards", async (req, res) => {
  try {
    const [scorers] = await req.dbPool.query(`SELECT p.player_id, p.name, t.short_name AS team, COUNT(me.event_id) AS total_goals FROM MatchEvents me JOIN Players p ON me.player_id = p.player_id JOIN Teams t ON p.team_id = t.team_id WHERE me.event_type = 'Goal' GROUP BY p.player_id ORDER BY total_goals DESC LIMIT 10;`);
    const [assisters] = await req.dbPool.query(`SELECT p.player_id, p.name, t.short_name AS team, COUNT(me.event_id) AS total_assists FROM MatchEvents me JOIN Players p ON me.assisted_by_player_id = p.player_id JOIN Teams t ON p.team_id = t.team_id WHERE me.event_type = 'Goal' AND me.assisted_by_player_id IS NOT NULL GROUP BY p.player_id ORDER BY total_assists DESC LIMIT 10;`);
    res.json({ scorers, assisters });
  } catch (err) { console.error("Error fetching leaderboards:", err); res.status(500).json({ error: "Database query error", details: err.message }); }
});

module.exports = {
    setDbPool,
    router
};
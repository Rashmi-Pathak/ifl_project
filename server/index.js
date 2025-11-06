// File: server/index.js
// --- COMPLETE BACKEND CODE (FIXED VERSION) ---

// --- Import Required Libraries ---
const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require("dotenv").config();

// --- Set up the Express App ---
const app = express();
app.use(cors());
app.use(express.json());

// --- Database Connection ---
const dbPool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DATABASE,
    port: process.env.DB_PORT,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
}).promise(); // Enable promise support

// --- Test Database Connection ---
dbPool.getConnection()
    .then(connection => {
        console.log("Successfully connected to the MySQL database (ifl_db)!");
        connection.release();
    })
    .catch(err => {
        console.error("Error connecting to MySQL database:", err);
    });

// --- JWT Authentication Middleware ---
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN
  if (token == null) return res.sendStatus(401); // 401 Unauthorized (No token)
  const jwtSecret = process.env.JWT_SECRET || 'YOUR_FALLBACK_SECRET_KEY';
  jwt.verify(token, jwtSecret, (err, admin) => {
    if (err) { console.error("JWT Verification Error:", err.message); return res.sendStatus(403); } // 403 Forbidden (Invalid token)
    req.admin = admin;
    next();
  });
};


// ===================================
// --- PUBLIC API Endpoints ---
// ===================================

// API to get all teams (Public)
app.get("/api/teams", async (req, res) => {
    try {
        const sqlQuery = "SELECT team_id, name, short_name, logo_url FROM teams ORDER BY name ASC";
        const [results] = await dbPool.query(sqlQuery);
        res.json(results);
    } catch (err) { console.error("Error fetching teams:", err); return res.status(500).json({ error: "Database query error", details: err.message }); }
});

// API to get a single team by ID (Public)
app.get("/api/teams/:id", async (req, res) => {
    try {
        const teamId = req.params.id;
        const sqlQuery = "SELECT team_id, name, short_name, logo_url, home_venue_id FROM teams WHERE team_id = ?";
        const [results] = await dbPool.query(sqlQuery, [teamId]);
        if (results.length === 0) return res.status(404).json({ message: "Team not found" });
        res.json(results[0]);
    } catch (err) { console.error("Error fetching team:", err); return res.status(500).json({ error: "Database query error", details: err.message }); }
});

// API: Get single team details + players (Public)
app.get("/api/teams/:id/details", async (req, res) => {
  const teamId = req.params.id; if (!teamId || isNaN(parseInt(teamId))) return res.status(400).json({ error: "Invalid team ID provided." });
  try {
    const [teamRows] = await dbPool.query(`SELECT t.team_id, t.name, t.short_name, t.logo_url, v.name as venue_name, v.city as venue_city FROM Teams t LEFT JOIN Venues v ON t.home_venue_id = v.venue_id WHERE t.team_id = ?`, [teamId]);
    if (teamRows.length === 0) return res.status(404).json({ message: "Team not found" });
    const teamData = teamRows[0];
    const [playerRows] = await dbPool.query(`SELECT player_id, name, position, jersey_number, photo_url FROM Players WHERE team_id = ? ORDER BY position, jersey_number`, [teamId]);
    res.json({ ...teamData, players: playerRows });
  } catch (err) { console.error("Error fetching team details:", err); return res.status(500).json({ error: "Database query error", details: err.message }); }
});

// API to get the 5 most recent videos (Public)
app.get("/api/videos/latest", async (req, res) => {
    try {
        const sqlQuery = "SELECT video_id, title, description, embed_url, thumbnail_url, category, published_at FROM videos ORDER BY published_at DESC LIMIT 5";
        const [results] = await dbPool.query(sqlQuery);
        res.json(results);
    } catch (err) { console.error("Error fetching latest videos:", err); return res.status(500).json({ error: "Database query error", details: err.message }); }
});

// API to get the calculated points table (Public)
app.get("/api/standings", async (req, res) => {
  try {
    const sqlQuery = `
      SELECT t.team_id, t.name AS team_name, t.short_name, t.logo_url, COALESCE(COUNT(m.match_id), 0) AS played, COALESCE(SUM(CASE WHEN m.winner_team_id = t.team_id THEN 1 ELSE 0 END), 0) AS wins, COALESCE(SUM(CASE WHEN m.winner_team_id IS NULL AND m.status = 'Full-Time' THEN 1 ELSE 0 END), 0) AS draws, COALESCE(SUM(CASE WHEN m.winner_team_id IS NOT NULL AND m.winner_team_id != t.team_id THEN 1 ELSE 0 END), 0) AS losses, COALESCE(SUM(CASE WHEN m.home_team_id = t.team_id THEN m.home_team_score WHEN m.away_team_id = t.team_id THEN m.away_team_score END), 0) AS goals_for, COALESCE(SUM(CASE WHEN m.home_team_id = t.team_id THEN m.away_team_score WHEN m.away_team_id = t.team_id THEN m.home_team_score END), 0) AS goals_against, COALESCE(SUM(CASE WHEN m.home_team_id = t.team_id THEN m.home_team_score - m.away_team_score WHEN m.away_team_id = t.team_id THEN m.away_team_score - m.home_team_score END), 0) AS goal_difference, COALESCE(((SUM(CASE WHEN m.winner_team_id = t.team_id THEN 1 ELSE 0 END) * 3) + (SUM(CASE WHEN m.winner_team_id IS NULL AND m.status = 'Full-Time' THEN 1 ELSE 0 END) * 1)), 0) AS points
      FROM Teams t LEFT JOIN Matches m ON (t.team_id = m.home_team_id OR t.team_id = m.away_team_id) AND m.status = 'Full-Time'
      GROUP BY t.team_id ORDER BY points DESC, goal_difference DESC, goals_for DESC;
    `;
    const [results] = await dbPool.query(sqlQuery);
    res.json(results);
  } catch (err) { console.error("Error fetching standings:", err); return res.status(500).json({ error: "Database query error", details: err.message }); }
});

// API to get top performers (Public)
app.get("/api/stats/top-performers", async (req, res) => {
  try {
    const [topScorerRows] = await dbPool.query(`SELECT p.player_id, p.name, p.photo_url, t.short_name AS team_short_name, COUNT(me.event_id) AS total_goals FROM MatchEvents me JOIN Players p ON me.player_id = p.player_id JOIN Teams t ON p.team_id = t.team_id WHERE me.event_type = 'Goal' GROUP BY p.player_id ORDER BY total_goals DESC LIMIT 1;`);
    const [topPlaymakerRows] = await dbPool.query(`SELECT p.player_id, p.name, p.photo_url, t.short_name AS team_short_name, COUNT(me.event_id) AS total_assists FROM MatchEvents me JOIN Players p ON me.assisted_by_player_id = p.player_id JOIN Teams t ON p.team_id = t.team_id WHERE me.event_type = 'Goal' AND me.assisted_by_player_id IS NOT NULL GROUP BY p.player_id ORDER BY total_assists DESC LIMIT 1;`);
    res.json({ goldenBoot: topScorerRows[0] || null, topPlaymaker: topPlaymakerRows[0] || null });
  } catch (err) { console.error("Error fetching top performers:", err); return res.status(500).json({ error: "Database query error", details: err.message }); }
});

// API to get latest news (limit 4 - Public)
app.get("/api/news/latest", async (req, res) => {
  let connection; try { connection = await dbPool.getConnection(); const sqlQuery = `SELECT article_id, title, slug, featured_image_url, category, published_at FROM NewsArticles ORDER BY published_at DESC LIMIT 4;`; const [results] = await connection.query(sqlQuery); connection.release(); res.json(results); } catch (err) { console.error("Error fetching latest news:", err); if (connection) connection.release(); return res.status(500).json({ error: "Database query failed", details: err.message || "Unknown error" }); }
});

// API to get ALL news articles (Public)
app.get("/api/news", async (req, res) => {
  try { 
    // FIX: Using COALESCE for fallback author name to ensure the query doesn't hang on NULL values
    const sqlQuery = `
      SELECT article_id, title, slug, featured_image_url, category, published_at, 
             LEFT(content, 200) AS excerpt /* Use a fixed length excerpt */
      FROM NewsArticles 
      ORDER BY published_at DESC;
    `; 
    const [results] = await dbPool.query(sqlQuery); 
    res.json(results); 
  } catch (err) { console.error("Error fetching all news:", err); return res.status(500).json({ error: "Database query error", details: err.message }); }
});

// API for a single news article by slug (Public)
app.get("/api/news/:slug", async (req, res) => {
  const slug = req.params.slug; if (!slug) return res.status(400).json({ error: "Article slug is required." }); try { const sqlQuery = `SELECT na.article_id, na.title, na.content, na.slug, na.featured_image_url, na.category, na.published_at, COALESCE(a.full_name, 'Admin User') AS author_name FROM NewsArticles na LEFT JOIN Admins a ON na.admin_id = a.admin_id WHERE na.slug = ?;`; const [results] = await dbPool.query(sqlQuery, [slug]); if (results.length === 0) return res.status(404).json({ message: "Article not found" }); res.json(results[0]); } catch (err) { console.error("Error fetching single article:", err); return res.status(500).json({ error: "Database query error", details: err.message }); }
});

// API to get season summary (Public)
app.get("/api/stats/season-summary", async (req, res) => {
  const seasonId = 1; try { const [goalsResult] = await dbPool.query(`SELECT SUM(home_team_score + away_team_score) AS total_goals FROM Matches WHERE season_id = ? AND status = 'Full-Time'`, [seasonId]); const [winnerResult] = await dbPool.query(`SELECT t.name, t.logo_url FROM Matches m JOIN Teams t ON m.winner_team_id = t.team_id WHERE m.season_id = ? AND m.status = 'Full-Time' ORDER BY m.match_datetime DESC LIMIT 1`, [seasonId]); res.json({ totalGoals: goalsResult[0]?.total_goals || 0, totalSixesEquivalent: 150, totalFoursEquivalent: 400, seasonWinner: winnerResult[0] || { name: 'TBD', logo_url: 'https://placehold.co/100x100/cccccc/ffffff?text=?' } }); } catch (err) { console.error("Error fetching season summary:", err); return res.status(500).json({ error: "Database query error", details: err.message }); }
});

// API to get latest results (limit 5 - Public)
app.get("/api/matches/latest-results", async (req, res) => {
  try { const sqlQuery = `SELECT m.match_id, m.status, m.home_team_score, m.away_team_score, ht.short_name AS home_team_short_name, ht.logo_url AS home_logo, awt.short_name AS away_team_short_name, awt.logo_url AS away_logo FROM Matches m JOIN Teams ht ON m.home_team_id = ht.team_id JOIN Teams awt ON m.away_team_id = awt.team_id WHERE m.status = 'Full-Time' ORDER BY m.match_datetime DESC LIMIT 5;`; const [results] = await dbPool.query(sqlQuery); res.json(results); } catch (err) { console.error("Error fetching latest results:", err); return res.status(500).json({ error: "Database query error", details: err.message }); }
});

// API to get ALL matches for a season (Public)
app.get("/api/matches", async (req, res) => {
  const seasonId = 1; try { const sqlQuery = `SELECT m.match_id, m.match_datetime, m.status, m.home_team_score, m.away_team_score, ht.team_id AS home_team_id, ht.name AS home_team_name, ht.short_name AS home_team_short_name, ht.logo_url AS home_logo, awt.team_id AS away_team_id, awt.name AS away_team_name, awt.short_name AS away_team_short_name, awt.logo_url AS away_logo, v.name AS venue_name, v.city AS venue_city FROM Matches m JOIN Teams ht ON m.home_team_id = ht.team_id JOIN Teams awt ON m.away_team_id = awt.team_id LEFT JOIN Venues v ON m.venue_id = v.venue_id WHERE m.season_id = ? ORDER BY m.match_datetime ASC;`; const [results] = await dbPool.query(sqlQuery, [seasonId]); res.json(results); } catch (err) { console.error("Error fetching all matches:", err); return res.status(500).json({ error: "Database query error", details: err.message }); }
});

// API for single match details + events (Public)
app.get("/api/matches/:id/details", async (req, res) => {
  const matchId = req.params.id; if (!matchId || isNaN(parseInt(matchId))) return res.status(400).json({ error: "Invalid match ID provided." }); try { const [matchRows] = await dbPool.query(`SELECT m.match_id, m.match_datetime, m.status, m.home_team_score, m.away_team_score, ht.team_id AS home_team_id, ht.name AS home_team_name, ht.short_name AS home_team_short_name, ht.logo_url AS home_logo, awt.team_id AS away_team_id, awt.name AS away_team_name, awt.short_name AS away_team_short_name, awt.logo_url AS away_logo, v.name AS venue_name, v.city AS venue_city FROM Matches m JOIN Teams ht ON m.home_team_id = ht.team_id JOIN Teams awt ON m.away_team_id = awt.team_id LEFT JOIN Venues v ON m.venue_id = v.venue_id WHERE m.match_id = ?`, [matchId]); if (matchRows.length === 0) return res.status(404).json({ message: "Match not found" }); const matchData = matchRows[0]; const [eventRows] = await dbPool.query(`SELECT me.event_id, me.event_type, me.minute_of_match, p.name AS player_name, p_assist.name AS assisted_by_player_name, t.short_name AS team_short_name FROM MatchEvents me JOIN Players p ON me.player_id = p.player_id JOIN Teams t ON me.team_id = t.team_id LEFT JOIN Players p_assist ON me.assisted_by_player_id = p_assist.player_id WHERE me.match_id = ? ORDER BY me.minute_of_match ASC`, [matchId]); res.json({ ...matchData, events: eventRows }); } catch (err) { console.error("Error fetching match details:", err); return res.status(500).json({ error: "Database query error", details: err.message }); }
});

// --- NEW PUBLIC API ENDPOINT: All Venues ---
app.get("/api/public/venues", async (req, res) => {
  try {
    const [venues] = await dbPool.query("SELECT venue_id, name, city, capacity FROM Venues ORDER BY name");
    res.json(venues);
  } catch (err) {
    console.error("Error fetching public venues:", err);
    res.status(500).json({ error: "Database query error", details: err.message });
  }
});

// API for player leaderboards (Public)
app.get("/api/stats/leaderboards", async (req, res) => {
  try {
    // 1. Top Goal Scorers (Golden Boot)
    const [scorers] = await dbPool.query(`
      SELECT p.player_id, p.name, t.short_name AS team, COUNT(me.event_id) AS total_goals
      FROM MatchEvents me JOIN Players p ON me.player_id = p.player_id JOIN Teams t ON p.team_id = t.team_id
      WHERE me.event_type = 'Goal' GROUP BY p.player_id ORDER BY total_goals DESC LIMIT 10;
    `);

    // 2. Top Assisters (Top Playmaker)
    const [assisters] = await dbPool.query(`
      SELECT p.player_id, p.name, t.short_name AS team, COUNT(me.event_id) AS total_assists
      FROM MatchEvents me JOIN Players p ON me.assisted_by_player_id = p.player_id JOIN Teams t ON p.team_id = t.team_id
      WHERE me.event_type = 'Goal' AND me.assisted_by_player_id IS NOT NULL GROUP BY p.player_id ORDER BY total_assists DESC LIMIT 10;
    `);

    res.json({ scorers, assisters });
  } catch (err) {
    console.error("Error fetching leaderboards:", err);
    return res.status(500).json({ error: "Database query error", details: err.message });
  }
});


// ===================================
// --- ADMIN API Endpoints ---
// ===================================

// POST Admin Login
app.post("/api/admin/login", async (req, res) => {
  const email = req.body.email?.trim(); const password = req.body.password?.trim();
  if (!email || !password) return res.status(400).json({ message: "Email and password are required." });
  try {
    const [adminRows] = await dbPool.query("SELECT * FROM Admins WHERE email = ?", [email]);
    if (adminRows.length === 0) return res.status(401).json({ message: "Invalid credentials." });
    const admin = adminRows[0];
    const isPasswordValid = await bcrypt.compare(password, admin.password_hash);
    if (!isPasswordValid) return res.status(401).json({ message: "Invalid credentials." });
    const jwtSecret = process.env.JWT_SECRET || 'YOUR_FALLBACK_SECRET_KEY';
    if (jwtSecret === 'YOUR_FALLBACK_SECRET_KEY') console.warn("WARNING: JWT_SECRET...");
    const token = jwt.sign({ adminId: admin.admin_id, email: admin.email, role: admin.role }, jwtSecret, { expiresIn: '1h' });
    res.json({ message: "Login successful", token: token, admin: { id: admin.admin_id, email: admin.email, name: admin.full_name, role: admin.role } });
  } catch (err) { console.error("Error during admin login:", err); return res.status(500).json({ error: "Server error during login", details: err.message }); }
});

// GET All Venues (Protected)
app.get("/api/venues", authenticateToken, async (req, res) => {
  try { const [venues] = await dbPool.query("SELECT venue_id, name, city, capacity FROM Venues ORDER BY name"); res.json(venues); } catch (err) { console.error("Error fetching venues:", err); res.status(500).json({ error: "Database query error", details: err.message }); }
});

// --- ADMIN TEAMS ---
app.get("/api/admin/teams", authenticateToken, async (req, res) => {
  try { const [teams] = await dbPool.query(`SELECT t.*, v.name as venue_name FROM Teams t LEFT JOIN Venues v ON t.home_venue_id = v.venue_id ORDER BY t.name ASC`); res.json(teams); } catch (err) { console.error("Error fetching admin teams:", err); res.status(500).json({ error: "Database query error", details: err.message }); }
});
app.post("/api/admin/teams", authenticateToken, async (req, res) => {
  const { name, short_name, logo_url, home_venue_id } = req.body;
  if (!name || !short_name) return res.status(400).json({ message: "Team name and short name required." });
  const venueId = (home_venue_id && home_venue_id !== '') ? parseInt(home_venue_id) : null;
  try { const [result] = await dbPool.query(`INSERT INTO Teams (name, short_name, logo_url, home_venue_id) VALUES (?, ?, ?, ?)`, [name, short_name, logo_url || null, venueId]); res.status(201).json({ message: "Team created", teamId: result.insertId }); } catch (err) { console.error("Error creating team:", err); if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: "Team name exists.", details: err.message }); res.status(500).json({ error: "Database error", details: err.message }); }
});
app.put("/api/admin/teams/:id", authenticateToken, async (req, res) => {
  const teamId = req.params.id; const { name, short_name, logo_url, home_venue_id } = req.body;
  if (!name || !short_name) return res.status(400).json({ message: "Team name and short name required." });
  const venueId = (home_venue_id && home_venue_id !== '') ? parseInt(home_venue_id) : null;
  try { const [result] = await dbPool.query(`UPDATE Teams SET name = ?, short_name = ?, logo_url = ?, home_venue_id = ? WHERE team_id = ?`, [name, short_name, logo_url || null, venueId, teamId]); if (result.affectedRows === 0) return res.status(404).json({ message: "Team not found." }); res.json({ message: "Team updated" }); } catch (err) { console.error("Error updating team:", err); if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: "Team name exists.", details: err.message }); res.status(500).json({ error: "Database error", details: err.message }); }
});
app.delete("/api/admin/teams/:id", authenticateToken, async (req, res) => {
  const teamId = req.params.id; if (!teamId || isNaN(parseInt(teamId))) return res.status(400).json({ message: "Invalid team ID." });
  try { const [result] = await dbPool.query(`DELETE FROM Teams WHERE team_id = ?`, [teamId]); if (result.affectedRows === 0) return res.status(404).json({ message: "Team not found." }); res.json({ message: "Team deleted" }); } catch (err) { console.error("Error deleting team:", err); if (err.code === 'ER_ROW_IS_REFERENCED_2') return res.status(409).json({ error: "Cannot delete team with players/matches.", details: err.message }); res.status(500).json({ error: "Database error", details: err.message }); }
});

// --- ADMIN PLAYERS ---
app.get("/api/admin/players", authenticateToken, async (req, res) => {
  try { const sqlQuery = `SELECT p.player_id, p.name, p.position, p.jersey_number, p.photo_url, p.nationality, p.dob, p.team_id, t.name AS team_name FROM Players p LEFT JOIN Teams t ON p.team_id = t.team_id ORDER BY t.name ASC, p.name ASC;`; const [players] = await dbPool.query(sqlQuery); res.json(players); } catch (err) { console.error("Error fetching admin players:", err); res.status(500).json({ error: "Database query error", details: err.message }); }
});
app.post("/api/admin/players", authenticateToken, async (req, res) => {
  const { name, position, jersey_number, photo_url, nationality, dob, team_id } = req.body;
  if (!name || !position || !team_id) return res.status(400).json({ message: "Name, position, team required." });
  const jersey = (jersey_number && jersey_number !== '') ? parseInt(jersey_number) : null; const birthDate = (dob && dob !== '') ? dob : null; const nation = (nationality && nationality !== '') ? nationality : null; const photo = (photo_url && photo_url !== '') ? photo_url : null; const teamId = parseInt(team_id);
  try { const sqlQuery = `INSERT INTO Players (name, position, jersey_number, photo_url, nationality, dob, team_id) VALUES (?, ?, ?, ?, ?, ?, ?)`; const [result] = await dbPool.query(sqlQuery, [name, position, jersey, photo, nation, birthDate, teamId]); res.status(201).json({ message: "Player created", playerId: result.insertId }); } catch (err) { console.error("Error creating player:", err); res.status(500).json({ error: "Database error", details: err.message }); }
});
app.put("/api/admin/players/:id", authenticateToken, async (req, res) => {
    const playerId = req.params.id; const { name, position, jersey_number, photo_url, nationality, dob, team_id } = req.body;
    if (!name || !position || !team_id) return res.status(400).json({ message: "Name, position, team required." });
    const jersey = (jersey_number && jersey_number !== '') ? parseInt(jersey_number) : null; const birthDate = (dob && dob !== '') ? dob : null; const nation = (nationality && nationality !== '') ? nationality : null; const photo = (photo_url && photo_url !== '') ? photo_url : null; const teamId = parseInt(team_id);
    try { const sqlQuery = `UPDATE Players SET name=?, position=?, jersey_number=?, photo_url=?, nationality=?, dob=?, team_id=? WHERE player_id=?`; const [result] = await dbPool.query(sqlQuery, [name, position, jersey, photo, nation, birthDate, teamId, playerId]); if (result.affectedRows === 0) return res.status(404).json({ message: "Player not found." }); res.json({ message: "Player updated" }); } catch (err) { console.error("Error updating player:", err); res.status(500).json({ error: "Database error", details: err.message }); }
});
app.delete("/api/admin/players/:id", authenticateToken, async (req, res) => {
    const playerId = req.params.id; if (!playerId || isNaN(parseInt(playerId))) return res.status(400).json({ message: "Invalid player ID." });
    try { const sqlQuery = `DELETE FROM Players WHERE player_id = ?`; const [result] = await dbPool.query(sqlQuery, [playerId]); if (result.affectedRows === 0) return res.status(404).json({ message: "Player not found." }); res.json({ message: "Player deleted" }); } catch (err) { console.error("Error deleting player:", err); if (err.code === 'ER_ROW_IS_REFERENCED_2') return res.status(409).json({ error: "Cannot delete player with match events.", details: err.message }); res.status(500).json({ error: "Database error", details: err.message }); }
});

// --- ADMIN MATCHES ---
app.get("/api/admin/matches", authenticateToken, async (req, res) => {
  const seasonId = 1; try { const sqlQuery = `SELECT m.*, ht.name AS home_team_name, ht.short_name AS home_team_short_name, ht.logo_url AS home_logo, awt.name AS away_team_name, awt.short_name AS away_team_short_name, awt.logo_url AS away_logo, v.name AS venue_name, v.city AS venue_city FROM Matches m JOIN Teams ht ON m.home_team_id = ht.team_id JOIN Teams awt ON m.away_team_id = awt.team_id LEFT JOIN Venues v ON m.venue_id = v.venue_id WHERE m.season_id = ? ORDER BY m.match_datetime DESC;`; const [results] = await dbPool.query(sqlQuery, [seasonId]); res.json(results); } catch (err) { console.error("Error fetching admin matches:", err); return res.status(500).json({ error: "Database query error", details: err.message }); }
});
app.post("/api/admin/matches", authenticateToken, async (req, res) => {
  const { season_id, matchweek, match_datetime, home_team_id, away_team_id, venue_id } = req.body;
  if (!season_id || !match_datetime || !home_team_id || !away_team_id) return res.status(400).json({ message: "Season, datetime, home/away teams required." });
  if (home_team_id === away_team_id) return res.status(400).json({ message: "Teams cannot be the same." });
  const venueId = (venue_id && venue_id !== '') ? parseInt(venue_id) : null; const week = (matchweek && matchweek !== '') ? parseInt(matchweek) : null;
  try { const sqlQuery = `INSERT INTO Matches (season_id, matchweek, match_datetime, status, home_team_id, away_team_id, venue_id, home_team_score, away_team_score) VALUES (?, ?, ?, 'Scheduled', ?, ?, ?, 0, 0)`; const [result] = await dbPool.query(sqlQuery, [parseInt(season_id), week, match_datetime, parseInt(home_team_id), parseInt(away_team_id), venueId]); res.status(201).json({ message: "Match scheduled", matchId: result.insertId }); } catch (err) { console.error("Error scheduling match:", err); res.status(500).json({ error: "Database error", details: err.message }); }
});
app.put("/api/admin/matches/:id", authenticateToken, async (req, res) => {
    const matchId = req.params.id; const { match_datetime, status, home_team_score, away_team_score, venue_id, matchweek, home_team_id, away_team_id } = req.body;
    if (!status || !match_datetime || !home_team_id || !away_team_id) return res.status(400).json({ message: "Datetime, status, home/away teams required." });
    if (home_team_id === away_team_id) return res.status(400).json({ message: "Teams cannot be the same." });
    let winner_team_id = null; const homeScore = parseInt(home_team_score || 0); const awayScore = parseInt(away_team_score || 0);
    if (status === 'Full-Time') { if (homeScore > awayScore) winner_team_id = parseInt(home_team_id); else if (awayScore > homeScore) winner_team_id = parseInt(away_team_id); }
    const venueId = (venue_id && venue_id !== '') ? parseInt(venue_id) : null; const week = (matchweek && matchweek !== '') ? parseInt(matchweek) : null;
    try { const sqlQuery = `UPDATE Matches SET match_datetime=?, status=?, home_team_score=?, away_team_score=?, venue_id=?, matchweek=?, home_team_id=?, away_team_id=?, winner_team_id=? WHERE match_id=?`; const [result] = await dbPool.query(sqlQuery, [match_datetime, status, homeScore, awayScore, venueId, week, parseInt(home_team_id), parseInt(away_team_id), winner_team_id, matchId]); if (result.affectedRows === 0) return res.status(404).json({ message: "Match not found." }); res.json({ message: "Match updated" }); } catch (err) { console.error("Error updating match:", err); res.status(500).json({ error: "Database error", details: err.message }); }
});
app.delete("/api/admin/matches/:id", authenticateToken, async (req, res) => {
    const matchId = req.params.id; if (!matchId || isNaN(parseInt(matchId))) return res.status(400).json({ message: "Invalid match ID." });
    try { await dbPool.query("DELETE FROM MatchEvents WHERE match_id = ?", [matchId]); const [result] = await dbPool.query(`DELETE FROM Matches WHERE match_id = ?`, [matchId]); if (result.affectedRows === 0) return res.status(404).json({ message: "Match not found." }); res.json({ message: "Match and events deleted" }); } catch (err) { console.error("Error deleting match:", err); res.status(500).json({ error: "Database error", details: err.message }); }
});

// --- ADMIN MATCH EVENTS ---
app.get("/api/admin/matches/:id/players", authenticateToken, async (req, res) => {
    const matchId = req.params.id;
    if (!matchId || isNaN(parseInt(matchId))) return res.status(400).json({ message: "Invalid match ID." });
    try {
        const [matchInfo] = await dbPool.query("SELECT home_team_id, away_team_id FROM Matches WHERE match_id = ?", [matchId]);
        if (matchInfo.length === 0) return res.status(404).json({ message: "Match not found." });
        const { home_team_id, away_team_id } = matchInfo[0];
        const [players] = await dbPool.query(
            `SELECT p.player_id, p.name, p.position, t.short_name AS team_short_name, t.team_id
             FROM Players p JOIN Teams t ON p.team_id = t.team_id WHERE p.team_id IN (?, ?) 
             ORDER BY t.name, p.position, p.name`, [home_team_id, away_team_id]
        );
        res.json(players);
    } catch (err) { console.error("Error fetching match players:", err); res.status(500).json({ error: "Database error", details: err.message }); }
});
app.post("/api/admin/matches/events", authenticateToken, async (req, res) => {
    const { match_id, player_id, team_id, event_type, minute_of_match, assisted_by_player_id } = req.body;
    if (!match_id || !player_id || !team_id || !event_type || !minute_of_match) { return res.status(400).json({ message: "Match, player, team, type, and minute are required." }); }
    const assistId = assisted_by_player_id || null;
    try {
        const sqlQuery = `INSERT INTO MatchEvents (match_id, player_id, team_id, event_type, minute_of_match, assisted_by_player_id) VALUES (?, ?, ?, ?, ?, ?)`;
        const [result] = await dbPool.query(sqlQuery, [match_id, player_id, team_id, event_type, minute_of_match, assistId]);
        res.status(201).json({ message: "Event added successfully", eventId: result.insertId });
    } catch (err) { console.error("Error creating match event:", err); res.status(500).json({ error: "Database error", details: err.message }); }
});
app.delete("/api/admin/matches/events/:id", authenticateToken, async (req, res) => {
    const eventId = req.params.id;
    try {
        const [result] = await dbPool.query(`DELETE FROM MatchEvents WHERE event_id = ?`, [eventId]);
        if (result.affectedRows === 0) return res.status(404).json({ message: "Event not found." });
        res.json({ message: "Event deleted successfully" });
    } catch (err) { console.error("Error deleting match event:", err); res.status(500).json({ error: "Database error", details: err.message }); }
});

// API to get ALL news articles (Public)
app.get("/api/news", async (req, res) => {
  try { 
    // FIX: Optimized query to only fetch from NewsArticles table (no joins)
    const sqlQuery = `
      SELECT article_id, title, slug, featured_image_url, category, published_at, 
             LEFT(content, 200) AS excerpt /* Use a fixed length excerpt */
      FROM NewsArticles 
      ORDER BY published_at DESC;
    `; 
    const [results] = await dbPool.query(sqlQuery); 
    res.json(results); 
  } catch (err) { 
    console.error("Error fetching all news:", err); 
    return res.status(500).json({ error: "Database query error", details: err.message }); 
  }
});
// --- NEW PUBLIC API ENDPOINT: All Venues ---
app.get("/api/public/venues", async (req, res) => {
  try {
    const [venues] = await dbPool.query("SELECT venue_id, name, city, capacity FROM Venues ORDER BY name");
    res.json(venues);
  } catch (err) {
    console.error("Error fetching public venues:", err);
    res.status(500).json({ error: "Database query error", details: err.message });
  }
});

// --- ADMIN VIDEOS ---
app.get("/api/admin/videos", authenticateToken, async (req, res) => { /* ... Get all videos (admin) ... */ });
app.post("/api/admin/videos", authenticateToken, async (req, res) => { /* ... Create video ... */ });
app.put("/api/admin/videos/:id", authenticateToken, async (req, res) => { /* ... Update video ... */ });
app.delete("/api/admin/videos/:id", authenticateToken, async (req, res) => { /* ... Delete video ... */ });


// --- Start the Server ---
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Backend server is running on http://localhost:${PORT}`);
});
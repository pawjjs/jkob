CREATE TABLE IF NOT EXISTS players (
    id INTEGER PRIMARY KEY,
    nick TEXT NOT NULL,
    team TEXT NOT NULL
) STRICT;

CREATE TABLE IF NOT EXISTS games (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
    status TEXT NOT NULL DEFAULT 'waiting',
    winner_id INTEGER REFERENCES players(id)
) STRICT;

CREATE TABLE IF NOT EXISTS game_players (
    game_id INTEGER NOT NULL REFERENCES games(id),
    player_id INTEGER NOT NULL REFERENCES players(id),
    position INTEGER NOT NULL,
    PRIMARY KEY (game_id, position)
) STRICT;

CREATE UNIQUE INDEX IF NOT EXISTS idx_game_players_unique
ON game_players (game_id, player_id);

CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY,
    username TEXT NOT NULL UNIQUE,
    password TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    role TEXT NOT NULL DEFAULT 'USER'
) STRICT;

ALTER TABLE users ADD COLUMN role TEXT NOT NULL DEFAULT 'USER';


-- Ratings and feedback (functions/api/feedback.js). No name, address, device or time of day. Rows go after a year.
CREATE TABLE feedback (id TEXT PRIMARY KEY, day TEXT NOT NULL, app TEXT NOT NULL, score INTEGER NOT NULL CHECK (score BETWEEN 1 AND 5), pick TEXT NOT NULL DEFAULT '', note TEXT NOT NULL DEFAULT '');
CREATE INDEX feedback_day ON feedback (day);

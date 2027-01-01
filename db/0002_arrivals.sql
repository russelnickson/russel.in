-- How many visits came from a tagged link, per day (functions/api/from.js). Totals only: nothing about a visitor. Rows go after a year.
CREATE TABLE arrivals (day TEXT NOT NULL, page TEXT NOT NULL, source TEXT NOT NULL, medium TEXT NOT NULL DEFAULT '', campaign TEXT NOT NULL DEFAULT '', n INTEGER NOT NULL DEFAULT 1, PRIMARY KEY (day, page, source, medium, campaign));

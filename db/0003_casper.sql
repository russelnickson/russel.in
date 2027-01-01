-- What Casper knows, his tests, and the way in to the console (functions/api/console.js).
-- notes: state is live (visitors get it), draft (only the console sees it) or off. was: the version before, for one step back.
CREATE TABLE notes (id INTEGER PRIMARY KEY, kind TEXT NOT NULL, title TEXT NOT NULL, text TEXT NOT NULL, also TEXT NOT NULL DEFAULT '', source TEXT NOT NULL DEFAULT '', url TEXT NOT NULL DEFAULT '', state TEXT NOT NULL DEFAULT 'draft', checked TEXT NOT NULL DEFAULT '', was TEXT);
CREATE TABLE tests (id INTEGER PRIMARY KEY, q TEXT NOT NULL, must TEXT NOT NULL DEFAULT '', never TEXT NOT NULL DEFAULT '');
CREATE TABLE results (run INTEGER NOT NULL, test INTEGER NOT NULL, ok INTEGER NOT NULL, kind INTEGER, fact INTEGER, why TEXT NOT NULL, answer TEXT NOT NULL, PRIMARY KEY (run, test));
-- keys: the owner's address, sign-in tickets and sessions, all scrambled. code goes with a ticket. Times are in seconds.
CREATE TABLE keys (hash TEXT PRIMARY KEY, kind TEXT NOT NULL, code TEXT NOT NULL DEFAULT '', until INTEGER NOT NULL DEFAULT 0, tries INTEGER NOT NULL DEFAULT 0);

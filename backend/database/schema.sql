-- Fresh development database schema. Do not apply over a populated production DB.
CREATE DATABASE IF NOT EXISTS beatcode;
USE beatcode;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  auth0_id VARCHAR(255) NOT NULL UNIQUE,
  username VARCHAR(100) NOT NULL UNIQUE,
  email VARCHAR(255) NULL UNIQUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE units (
  unit_id INT AUTO_INCREMENT PRIMARY KEY,
  slug VARCHAR(100) NOT NULL UNIQUE,
  title VARCHAR(255) NOT NULL,
  description TEXT
);

CREATE TABLE lessons (
  lesson_id INT AUTO_INCREMENT PRIMARY KEY,
  unit_id INT NOT NULL,
  slug VARCHAR(100) NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  time_estimate INT NOT NULL DEFAULT 0,
  planned_questions INT NOT NULL DEFAULT 0,
  UNIQUE (unit_id, slug),
  FOREIGN KEY (unit_id) REFERENCES units(unit_id) ON DELETE CASCADE,
  CHECK (time_estimate >= 0),
  CHECK (planned_questions >= 0)
);

CREATE TABLE lesson_videos (
  lesson_id INT PRIMARY KEY,
  video_id VARCHAR(50) NOT NULL,
  title VARCHAR(255) NOT NULL,
  FOREIGN KEY (lesson_id) REFERENCES lessons(lesson_id) ON DELETE CASCADE
);

-- Learning-path map is distinct from curriculum units (e.g. the mock map
-- counts 3 lessons for "arrays" while the Arrays unit lists 10 lessons).
CREATE TABLE learning_topics (
  slug VARCHAR(100) PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  lessons_total INT NOT NULL DEFAULT 0,
  CHECK (lessons_total >= 0)
);

CREATE TABLE prerequisites (
  topic_slug VARCHAR(100) NOT NULL,
  prerequisite_slug VARCHAR(100) NOT NULL,
  PRIMARY KEY (topic_slug, prerequisite_slug),
  FOREIGN KEY (topic_slug) REFERENCES learning_topics(slug) ON DELETE CASCADE,
  FOREIGN KEY (prerequisite_slug) REFERENCES learning_topics(slug) ON DELETE CASCADE,
  CHECK (topic_slug <> prerequisite_slug)
);

CREATE TABLE exercises (
  exercise_id INT AUTO_INCREMENT PRIMARY KEY,
  lesson_id INT NOT NULL,
  slug VARCHAR(100) NOT NULL,
  number INT NULL,
  title VARCHAR(255) NOT NULL,
  difficulty ENUM('Easy','Medium','Hard') NULL,
  tags JSON NULL,
  description TEXT NULL,
  examples JSON NULL,
  constraints_json JSON NULL,

  UNIQUE KEY unique_lesson_exercise (lesson_id, slug),
  FOREIGN KEY (lesson_id) REFERENCES lessons(lesson_id) ON DELETE CASCADE
);

CREATE TABLE exercise_test_cases (
  exercise_id INT NOT NULL,
  id VARCHAR(100) NOT NULL,
  input_data JSON NOT NULL,
  expected TEXT NOT NULL,

  PRIMARY KEY (exercise_id, id),
  FOREIGN KEY (exercise_id) REFERENCES exercises(exercise_id) ON DELETE CASCADE
);

CREATE TABLE lesson_progress (
  user_id INT NOT NULL,
  lesson_id INT NOT NULL,
  lesson_watched BOOLEAN NOT NULL DEFAULT FALSE,
  example_completed BOOLEAN NOT NULL DEFAULT FALSE,
  questions_completed INT NOT NULL DEFAULT 0,
  completed_at DATETIME NULL,
  PRIMARY KEY (user_id, lesson_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (lesson_id) REFERENCES lessons(lesson_id) ON DELETE CASCADE,
  CHECK (questions_completed >= 0)
);

CREATE TABLE learning_topic_progress (
  user_id INT NOT NULL,
  topic_slug VARCHAR(100) NOT NULL,
  lessons_done INT NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, topic_slug),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (topic_slug) REFERENCES learning_topics(slug) ON DELETE CASCADE,
  CHECK (lessons_done >= 0)
);
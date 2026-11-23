
CREATE DATABASE IF NOT EXISTS beatcode;
USE beatcode;

-- Units contain lessons.
CREATE TABLE units (
    unit_id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT
);

-- Each lesson belongs to one unit.
CREATE TABLE lessons (
    lesson_id INT AUTO_INCREMENT PRIMARY KEY,
    unit_id INT NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    time_estimate INT NOT NULL DEFAULT 0,
    FOREIGN KEY (unit_id)
        REFERENCES units(unit_id)
        ON DELETE CASCADE,
    CHECK (time_estimate >= 0)
);

-- One optional YouTube video per lesson.
CREATE TABLE lesson_videos (
    lesson_id INT PRIMARY KEY,
    video_id VARCHAR(50) NOT NULL,
    FOREIGN KEY (lesson_id)
        REFERENCES lessons(lesson_id)
        ON DELETE CASCADE
);

-- Unit-to-unit prerequisites.
CREATE TABLE prerequisites (
    unit_id INT NOT NULL,
    prerequisite_unit_id INT NOT NULL,
    PRIMARY KEY (unit_id, prerequisite_unit_id),
    FOREIGN KEY (unit_id)
        REFERENCES units(unit_id)
        ON DELETE CASCADE,
    FOREIGN KEY (prerequisite_unit_id)
        REFERENCES units(unit_id)
        ON DELETE CASCADE,
    CHECK (unit_id <> prerequisite_unit_id)
);

-- Exercises belonging to lessons.
CREATE TABLE exercises (
    exercise_id INT AUTO_INCREMENT PRIMARY KEY,
    lesson_id INT NOT NULL,
    title VARCHAR(255) NOT NULL,
    FOREIGN KEY (lesson_id)
        REFERENCES lessons(lesson_id)
        ON DELETE CASCADE
);

-- Student accounts.
CREATE TABLE users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(100) NOT NULL UNIQUE,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    auth0_id VARCHAR(255) UNIQUE NOT NULL
);

-- Individual student lesson completion.
CREATE TABLE lesson_progress (
    user_id INT NOT NULL,
    lesson_id INT NOT NULL,
    completed_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, lesson_id),
    FOREIGN KEY (user_id)
        REFERENCES users(user_id)
        ON DELETE CASCADE,
    FOREIGN KEY (lesson_id)
        REFERENCES lessons(lesson_id)
        ON DELETE CASCADE
);

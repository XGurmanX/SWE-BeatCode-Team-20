
USE beatcode;

INSERT INTO units (unit_id, title, description)
VALUES
(1, 'Introduction to Python', 'Learn Python fundamentals.'),
(2, 'Control Flow', 'Learn conditions and loops.'),
(3, 'Functions', 'Learn how to write reusable functions.');

INSERT INTO lessons
(lesson_id, unit_id, title, description, time_estimate)
VALUES
(1, 1, 'Variables', 'Introduction to variables.', 15),
(2, 1, 'Data Types', 'Strings, integers, and booleans.', 20),
(3, 2, 'If Statements', 'Conditional execution.', 25),
(4, 2, 'Loops', 'For and while loops.', 30),
(5, 3, 'Defining Functions', 'Creating functions.', 30);

INSERT INTO lesson_videos (lesson_id, video_id)
VALUES
(1, 'aqz-KE-bpKQ');

INSERT INTO prerequisites (unit_id, prerequisite_unit_id)
VALUES
(2, 1),
(3, 2);

INSERT INTO exercises (lesson_id, title)
VALUES
(1, 'Create a Variable'),
(1, 'Assign a Value'),
(2, 'Identify Data Types'),
(3, 'Write an If Statement'),
(4, 'Create a For Loop');

-- Development-only test account.
-- Replace this with an account created through the
-- backend's password-hashing implementation.
INSERT INTO users (user_id, username, email, password_hash, auth0_id)
VALUES
(1, 'teststudent', 'teststudent@example.com', 'NOT_A_REAL_PASSWORD_HASH', 'testauth0id');

INSERT INTO lesson_progress (user_id, lesson_id)
VALUES
(1, 1),
(1, 2);

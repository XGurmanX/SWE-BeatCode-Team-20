
USE beatcode;

-- Seed curriculum data only.
-- Existing user accounts and progress are preserved.

INSERT INTO units (unit_id, slug, title, description) VALUES
  (1, 'arrays', 'Arrays', 'Master the most fundamental data structure in programming. Learn how arrays are stored in memory, how to traverse and manipulate them efficiently, and the core patterns that unlock hundreds of interview problems.')
ON DUPLICATE KEY UPDATE
  title = VALUES(title),
  description = VALUES(description);


INSERT INTO lessons (lesson_id, unit_id, slug, title, description, time_estimate, planned_questions) VALUES
  (1, 1, 'array-basics', 'Array Fundamentals', 'Understand how arrays work under the hood: contiguous memory, indexing, and the time complexity of common operations like access, insertion, and deletion.', 20, 3),
  (2, 1, 'array-traversal', 'Traversal & Iteration', 'Practice iterating forwards, backwards, and in steps. Learn to track running values like sums, maximums, and counts in a single pass.', 25, 3),
  (3, 1, 'array-two-pointers', 'Two Pointers', 'Use two indices moving toward each other or in the same direction to solve problems like pair sums, reversing, and removing duplicates in O(n) time.', 40, 3),
  (4, 1, 'array-sliding-window', 'Sliding Window', 'Efficiently process contiguous subarrays with fixed and variable-size windows. Tackle problems like maximum subarray sum and longest substring constraints.', 45, 3),
  (5, 1, 'array-prefix-sums', 'Prefix Sums', 'Precompute cumulative sums to answer range queries in constant time, and combine prefix sums with hash maps to count subarrays matching a target.', 35, 3),
  (6, 1, 'array-hashing', 'Arrays & Hash Maps', 'Pair arrays with hash maps and sets to detect duplicates, count frequencies, and solve classics like Two Sum and Group Anagrams.', 40, 3),
  (7, 1, 'array-sorting', 'Sorting-Based Techniques', 'Learn when sorting first simplifies a problem. Cover built-in sorts, custom comparators, merging intervals, and the trade-offs of O(n log n) preprocessing.', 35, 3),
  (8, 1, 'array-in-place', 'In-Place Manipulation', 'Modify arrays without extra space: rotating, partitioning, moving zeroes, and the Dutch National Flag algorithm.', 30, 3),
  (9, 1, 'array-2d', '2D Arrays & Matrices', 'Navigate grids row by row and column by column. Solve spiral traversal, matrix rotation, and set-matrix-zeroes problems.', 45, 3),
  (10, 1, 'array-review', 'Unit Review: Mixed Practice', 'Put it all together with a mixed set of problems that require choosing the right array technique on your own.', 60, 3)
ON DUPLICATE KEY UPDATE
  title = VALUES(title),
  description = VALUES(description),
  time_estimate = VALUES(time_estimate),
  planned_questions = VALUES(planned_questions);


INSERT INTO lesson_videos (lesson_id, video_id, title) VALUES
  (1, 'O9v10jQkm5c', 'Array Fundamentals - Video')
ON DUPLICATE KEY UPDATE
  video_id = VALUES(video_id),
  title = VALUES(title);


INSERT INTO learning_topics (slug, title, lessons_total) VALUES
  ('arrays', 'Arrays & Hashing', 3),
  ('two-pointer', 'Two Pointer', 3),
  ('stack', 'Stack', 3),
  ('sliding-window', 'Sliding Window', 3),
  ('binary-search', 'Binary Search', 4),
  ('linked-list', 'Linked List', 4),
  ('trees', 'Trees', 5),
  ('tries', 'Tries', 2),
  ('heap', 'Heap / Priority Queue', 3),
  ('backtracking', 'Backtracking', 4),
  ('graphs', 'Graphs', 5),
  ('1d-dp', '1-D Dynamic Programming', 4),
  ('intervals', 'Intervals', 2),
  ('greedy', 'Greedy', 3),
  ('advanced-graphs', 'Advanced Graphs', 4),
  ('2d-dp', '2-D Dynamic Programming', 4),
  ('bit-manipulation', 'Bit Manipulation', 2),
  ('math', 'Math & Geometry', 3)
ON DUPLICATE KEY UPDATE
  title = VALUES(title),
  lessons_total = VALUES(lessons_total);


INSERT INTO prerequisites (prerequisite_slug, topic_slug) VALUES
  ('arrays', 'two-pointer'),
  ('arrays', 'stack'),
  ('two-pointer', 'binary-search'),
  ('two-pointer', 'sliding-window'),
  ('two-pointer', 'linked-list'),
  ('binary-search', 'trees'),
  ('linked-list', 'trees'),
  ('trees', 'tries'),
  ('trees', 'heap'),
  ('trees', 'backtracking'),
  ('backtracking', 'graphs'),
  ('backtracking', '1d-dp'),
  ('heap', 'intervals'),
  ('heap', 'greedy'),
  ('heap', 'advanced-graphs'),
  ('graphs', 'advanced-graphs'),
  ('graphs', '2d-dp'),
  ('1d-dp', '2d-dp'),
  ('1d-dp', 'bit-manipulation'),
  ('bit-manipulation', 'math')
ON DUPLICATE KEY UPDATE
  prerequisite_slug = VALUES(prerequisite_slug);

-- Two Sum exercise.
-- Find the parent lesson using unit and lesson slugs.

INSERT INTO exercises (
  lesson_id,
  slug,
  number,
  title,
  difficulty,
  tags,
  description,
  examples,
  constraints_json
)
SELECT
  l.lesson_id,
  'two-sum',
  1,
  'Two Sum',
  'Easy',
  '["Array", "Hash Table"]',
  'Given an array of integers `nums` and an integer `target`, return the indices of the two numbers that add up to `target`.

SET @array_basics_lesson_id = (
  SELECT l.lesson_id
  FROM lessons l
  JOIN units u ON u.unit_id = l.unit_id
  WHERE u.slug = 'arrays' AND l.slug = 'array-basics'
);

The answer can be returned in any order.',
  '[{"input": "nums = [2,7,11,15], target = 9", "output": "[0,1]", "explanation": "nums[0] + nums[1] = 2 + 7 = 9, so we return [0, 1]."}, {"input": "nums = [3,2,4], target = 6", "output": "[1,2]"}]',
  '["`2 <= nums.length <= 10^4`", "`-10^9 <= nums[i] <= 10^9`", "`-10^9 <= target <= 10^9`", "Only one valid answer exists."]'
FROM lessons AS l
JOIN units AS u ON u.unit_id = l.unit_id
WHERE u.slug = 'arrays'
  AND l.slug = 'array-basics'
ON DUPLICATE KEY UPDATE
  number = VALUES(number),
  title = VALUES(title),
  difficulty = VALUES(difficulty),
  tags = VALUES(tags),
  description = VALUES(description),
  examples = VALUES(examples),
  constraints_json = VALUES(constraints_json);


-- Retrieve the exercise ID whether newly inserted or already existing.

SET @two_sum_exercise_id = (
  SELECT e.exercise_id
  FROM exercises AS e
  JOIN lessons AS l ON e.lesson_id = l.lesson_id
  JOIN units AS u ON l.unit_id = u.unit_id
  WHERE u.slug = 'arrays'
    AND l.slug = 'array-basics'
    AND e.slug = 'two-sum'
);


INSERT INTO exercise_test_cases (id, exercise_id, input_data, expected) VALUES
  ('tc1', @two_sum_exercise_id, '{"nums": "[2,7,11,15]", "target": "9"}', '[0,1]'),
  ('tc2', @two_sum_exercise_id, '{"nums": "[3,2,4]", "target": "6"}', '[1,2]'),
  ('tc3', @two_sum_exercise_id, '{"nums": "[3,3]", "target": "6"}', '[0,1]')
ON DUPLICATE KEY UPDATE
  input_data = VALUES(input_data),
  expected = VALUES(expected);

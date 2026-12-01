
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

-- ---------------------------------------------------------------------------
-- Array Basics exercises: Best Time to Buy and Sell Stock, Product of Array
-- Except Self, Trapping Rain Water. Must come after the 'arrays' unit and
-- 'array-basics' lesson are inserted above.
-- ---------------------------------------------------------------------------

SET @array_basics_lesson_id = (
  SELECT l.lesson_id
  FROM lessons l
  JOIN units u ON u.unit_id = l.unit_id
  WHERE u.slug = 'arrays' AND l.slug = 'array-basics'
);

-- 1. Best Time to Buy and Sell Stock (Easy)
INSERT INTO exercises
  (lesson_id, slug, number, title, difficulty, tags, description, examples, constraints_json)
VALUES (
  @array_basics_lesson_id,
  'best-time-to-buy-and-sell-stock',
  1,
  'Best Time to Buy and Sell Stock',
  'Easy',
  '["Array"]',
  'You\'re given an array `prices`, where `prices[i]` is the price of a stock on day `i`.

You may buy the stock on one day and sell it on a later day. Return the largest profit you can make from a single buy and sell.

If no trade makes a profit, return `0`.

Your program receives the input as a stringified JSON object in its first positional command-line argument: `sys.argv[1]` in Python, `process.argv[2]` in JavaScript and `argv[1]` in C. For the first example, that\'s `{"prices":[7,1,5,3,6,4]}`. Check the argument count before reading it, parse the JSON, and read the `prices` array from it.

Print the answer to stdout as a string, such as `5`.',
  '[{"input":"prices = [7,1,5,3,6,4]","output":"5","explanation":"Buy on day 1 (price 1) and sell on day 4 (price 6) for a profit of 6 - 1 = 5."},{"input":"prices = [7,6,4,3,1]","output":"0","explanation":"The price falls every day, so no trade makes a profit."}]',
  '["`1 <= prices.length <= 10^5`","`0 <= prices[i] <= 10^4`"]'
);
SET @array_basics_exercise_id = LAST_INSERT_ID();

INSERT INTO exercise_test_cases (exercise_id, id, input_data, expected) VALUES
  (@array_basics_exercise_id, 'tc1', '{"prices":[7,1,5,3,6,4]}', '5'),
  (@array_basics_exercise_id, 'tc2', '{"prices":[7,6,4,3,1]}', '0'),
  (@array_basics_exercise_id, 'tc3', '{"prices":[2,4,1]}', '2'),
  (@array_basics_exercise_id, 'tc4', '{"prices":[3,2,6,5,0,3]}', '4');

-- 2. Product of Array Except Self (Medium)
INSERT INTO exercises
  (lesson_id, slug, number, title, difficulty, tags, description, examples, constraints_json)
VALUES (
  @array_basics_lesson_id,
  'product-of-array-except-self',
  2,
  'Product of Array Except Self',
  'Medium',
  '["Array","Prefix Sum"]',
  'Given an integer array `nums`, return an array `answer` where `answer[i]` is the product of every element of `nums` except `nums[i]`.

Your solution must run in O(n) time and must not use division.

The product of any prefix or suffix of `nums` fits in a 32-bit integer.

Your program receives the input as a stringified JSON object in its first positional command-line argument: `sys.argv[1]` in Python, `process.argv[2]` in JavaScript and `argv[1]` in C. For the first example, that\'s `{"nums":[1,2,3,4]}`. Check the argument count before reading it, parse the JSON, and read the `nums` array from it.

Print the answer to stdout as a string, such as `[24,12,8,6]` (no spaces).',
  '[{"input":"nums = [1,2,3,4]","output":"[24,12,8,6]","explanation":"answer[0] = 2 * 3 * 4 = 24, answer[1] = 1 * 3 * 4 = 12, and so on."},{"input":"nums = [-1,1,0,-3,3]","output":"[0,0,9,0,0]"}]',
  '["`2 <= nums.length <= 10^5`","`-30 <= nums[i] <= 30`","The product of any prefix or suffix of `nums` fits in a 32-bit integer."]'
);
SET @array_basics_exercise_id = LAST_INSERT_ID();

INSERT INTO exercise_test_cases (exercise_id, id, input_data, expected) VALUES
  (@array_basics_exercise_id, 'tc1', '{"nums":[1,2,3,4]}', '[24,12,8,6]'),
  (@array_basics_exercise_id, 'tc2', '{"nums":[-1,1,0,-3,3]}', '[0,0,9,0,0]'),
  (@array_basics_exercise_id, 'tc3', '{"nums":[2,3]}', '[3,2]'),
  (@array_basics_exercise_id, 'tc4', '{"nums":[0,0]}', '[0,0]');

-- 3. Trapping Rain Water (Hard)
INSERT INTO exercises
  (lesson_id, slug, number, title, difficulty, tags, description, examples, constraints_json)
VALUES (
  @array_basics_lesson_id,
  'trapping-rain-water',
  3,
  'Trapping Rain Water',
  'Hard',
  '["Array","Two Pointers"]',
  'You\'re given `n` non-negative integers in `height`, describing an elevation map where each bar has width `1`.

Return how many units of water the map can hold after it rains.

Your program receives the input as a stringified JSON object in its first positional command-line argument: `sys.argv[1]` in Python, `process.argv[2]` in JavaScript and `argv[1]` in C. For the first example, that\'s `{"height":[0,1,0,2,1,0,1,3,2,1,2,1]}`. Check the argument count before reading it, parse the JSON, and read the `height` array from it.

Print the answer to stdout as a string, such as `6`.',
  '[{"input":"height = [0,1,0,2,1,0,1,3,2,1,2,1]","output":"6","explanation":"Water collects in the dips between the taller bars, adding up to 6 units."},{"input":"height = [4,2,0,3,2,5]","output":"9"}]',
  '["`1 <= height.length <= 2 * 10^4`","`0 <= height[i] <= 10^5`"]'
);
SET @array_basics_exercise_id = LAST_INSERT_ID();

INSERT INTO exercise_test_cases (exercise_id, id, input_data, expected) VALUES
  (@array_basics_exercise_id, 'tc1', '{"height":[0,1,0,2,1,0,1,3,2,1,2,1]}', '6'),
  (@array_basics_exercise_id, 'tc2', '{"height":[4,2,0,3,2,5]}', '9'),
  (@array_basics_exercise_id, 'tc3', '{"height":[1,2,3]}', '0'),
  (@array_basics_exercise_id, 'tc4', '{"height":[5,0,5]}', '5');

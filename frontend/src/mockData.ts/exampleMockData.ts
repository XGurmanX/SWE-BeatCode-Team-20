import type { ExampleExplanation } from "../types/pages/examplePageTypes";

export const twoSumData: ExampleExplanation = {
  problem: {
    number: 1,
    title: "Two Sum",
    difficulty: "Easy",
    tags: [
      "Array",
      "Hash Table"
    ],
    description: "Given an array of integers `nums` and an integer `target`, return the indices of the two numbers that add up to `target`.\n\nEach input has exactly one solution, and you can't use the same element twice.\n\nThe answer can be returned in any order.",
    explanation: "Checking every pair works but takes O(n^2) time. Once you pick `nums[i]`, the number it needs is fixed: `target - nums[i]`. So the real question is whether you've already seen that value, which a hash map answers in O(1) on average.\n\nWalk through the array once, keeping a map from each value to its index. At each index `i`, compute `complement = target - nums[i]`. If `complement` is already in the map, return `[map[complement], i]`. Otherwise, store `nums[i]` with index `i` and keep going.\n\nChecking before inserting stops an element from pairing with itself. Duplicates like `[3,3]` still work, because the first 3 is stored before the second one looks it up.\n\nThis runs in O(n) time and uses O(n) extra space for the map.",
    examples: [
      {
        input: "nums = [2,7,11,15], target = 9",
        output: "[0,1]",
        explanation: "nums[0] + nums[1] = 2 + 7 = 9, so we return [0, 1]."
      },
      {
        input: "nums = [3,2,4], target = 6",
        output: "[1,2]"
      }
    ],
    constraints: [
      "`2 <= nums.length <= 10^4`",
      "`-10^9 <= nums[i] <= 10^9`",
      "`-10^9 <= target <= 10^9`",
      "Only one valid answer exists."
    ]
  },
  testCases: [
    {
      id: "tc1",
      input: {
        nums: "[2,7,11,15]",
        target: "9"
      },
      expected: "[0,1]"
    },
    {
      id: "tc2",
      input: {
        nums: "[3,2,4]",
        target: "6"
      },
      expected: "[1,2]"
    },
    {
      id: "tc3",
      input: {
        nums: "[3,3]",
        target: "6"
      },
      expected: "[0,1]"
    }
  ],
  submissions: {
    javascript: "function twoSum(nums, target) {\n  const seen = new Map();\n  for (let i = 0; i < nums.length; i++) {\n    const complement = target - nums[i];\n    if (seen.has(complement)) {\n      return [seen.get(complement), i];\n    }\n    seen.set(nums[i], i);\n  }\n  return [];\n}\n\nconst nums = JSON.parse(process.argv[2]);\nconst target = Number(process.argv[3]);\nconst [i, j] = twoSum(nums, target);\nconsole.log(`[${i},${j}]`);\n",
    python: "import sys\nimport json\n\n\ndef two_sum(nums, target):\n    seen = {}\n    for i, num in enumerate(nums):\n        complement = target - num\n        if complement in seen:\n            return [seen[complement], i]\n        seen[num] = i\n    return []\n\n\nnums = json.loads(sys.argv[1])\ntarget = int(sys.argv[2])\ni, j = two_sum(nums, target)\nprint(f\"[{i},{j}]\")\n",
    c: "#include <stdio.h>\n#include <stdlib.h>\n\nstatic int slot(long long key, int size) {\n    unsigned long long h = (unsigned long long)key * 0x9E3779B97F4A7C15ULL;\n    return (int)((h >> 32) & (unsigned long long)(size - 1));\n}\n\nint main(int argc, char *argv[]) {\n    if (argc < 3) {\n        fprintf(stderr, \"usage: %s \\\"[nums]\\\" target\\n\", argv[0]);\n        return 1;\n    }\n\n    int cap = 16, n = 0;\n    long long *nums = malloc(cap * sizeof *nums);\n    char *p = argv[1];\n    while (*p) {\n        if (*p == '-' || (*p >= '0' && *p <= '9')) {\n            char *end;\n            long long v = strtoll(p, &end, 10);\n            if (end == p) { p++; continue; }\n            if (n == cap) {\n                cap *= 2;\n                nums = realloc(nums, cap * sizeof *nums);\n            }\n            nums[n++] = v;\n            p = end;\n        } else {\n            p++;\n        }\n    }\n    long long target = strtoll(argv[2], NULL, 10);\n\n    int size = 1;\n    while (size < 2 * n) size <<= 1;\n    long long *keys = malloc(size * sizeof *keys);\n    int *idx = malloc(size * sizeof *idx);\n    for (int k = 0; k < size; k++) idx[k] = -1;\n\n    for (int i = 0; i < n; i++) {\n        long long complement = target - nums[i];\n        for (int s = slot(complement, size); idx[s] != -1; s = (s + 1) & (size - 1)) {\n            if (keys[s] == complement) {\n                printf(\"[%d,%d]\\n\", idx[s], i);\n                return 0;\n            }\n        }\n        int s = slot(nums[i], size);\n        while (idx[s] != -1) s = (s + 1) & (size - 1);\n        keys[s] = nums[i];\n        idx[s] = i;\n    }\n\n    printf(\"[]\\n\");\n    return 0;\n}\n"
  }
};
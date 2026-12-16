import { prisma } from './index';

const languages = [
  {
    name: 'JavaScript',
    version: '18.x',
    dockerImage: 'node:18-alpine',
    defaultTimeLimitMs: 5000,
    defaultMemoryLimitMb: 256,
    defaultOutputLimitBytes: 1048576,
  },
  {
    name: 'TypeScript',
    version: '5.x',
    dockerImage: 'syntaxia/typescript-runner',
    defaultTimeLimitMs: 5000,
    defaultMemoryLimitMb: 256,
    defaultOutputLimitBytes: 1048576,
  },
  {
    name: 'Python',
    version: '3.11',
    dockerImage: 'python:3.11-slim',
    defaultTimeLimitMs: 5000,
    defaultMemoryLimitMb: 256,
    defaultOutputLimitBytes: 1048576,
  },
  {
    name: 'C++',
    version: '11',
    dockerImage: 'gcc:11',
    defaultTimeLimitMs: 5000,
    defaultMemoryLimitMb: 256,
    defaultOutputLimitBytes: 1048576,
  },
  {
    name: 'Java',
    version: '21',
    dockerImage: 'eclipse-temurin:21-jdk',
    defaultTimeLimitMs: 5000,
    defaultMemoryLimitMb: 512,
    defaultOutputLimitBytes: 1048576,
  },
  {
    name: 'Go',
    version: '1.22',
    dockerImage: 'golang:1.22-alpine',
    defaultTimeLimitMs: 5000,
    defaultMemoryLimitMb: 256,
    defaultOutputLimitBytes: 1048576,
  },
];

const challenges = [
  {
    title: 'Two Sum',
    description: `Given an array of integers \`nums\` and an integer \`target\`, return indices of the two numbers such that they add up to \`target\`.

You may assume that each input would have exactly one solution, and you may not use the same element twice.

You can return the answer in any order.

**Example 1:**
\`\`\`
Input: nums = [2,7,11,15], target = 9
Output: [0,1]
Explanation: Because nums[0] + nums[1] == 9, we return [0, 1].
\`\`\`

**Example 2:**
\`\`\`
Input: nums = [3,2,4], target = 6
Output: [1,2]
\`\`\`

**Example 3:**
\`\`\`
Input: nums = [3,3], target = 6
Output: [0,1]
\`\`\`

**Constraints:**
- \`2 <= nums.length <= 10^4\`
- \`-10^9 <= nums[i] <= 10^9\`
- \`-10^9 <= target <= 10^9\`
- Only one valid answer exists.`,
    difficulty: 'EASY',
    order: 1,
    hint: 'Store seen values in a Map: for each number, check whether target minus current was already seen.',
    languageName: 'JavaScript',
    timeLimitMs: 5000,
    memoryLimitMb: 256,
    outputLimitBytes: 1048576,
    starterCodeMap: {
      JavaScript: `function twoSum(nums, target) {
  // Your code here
}

const input = JSON.parse(require('fs').readFileSync('/tmp/input.txt', 'utf-8'));
const nums = input.nums;
const target = input.target;
const result = twoSum(nums, target);
console.log(JSON.stringify(result));`,
    },
    testCases: [
      {
        input: '{"nums":[2,7,11,15],"target":9}',
        expectedOutput: '[0,1]',
        isPublic: true,
      },
      {
        input: '{"nums":[3,2,4],"target":6}',
        expectedOutput: '[1,2]',
        isPublic: true,
      },
      {
        input: '{"nums":[3,3],"target":6}',
        expectedOutput: '[0,1]',
        isPublic: true,
      },
      {
        input: '{"nums":[-1,-2,-3,-4,-5],"target":-8}',
        expectedOutput: '[2,4]',
        isPublic: false,
      },
      {
        input: '{"nums":[1,2,3,4,5],"target":9}',
        expectedOutput: '[3,4]',
        isPublic: false,
      },
      {
        input: '{"nums":[0,4,3,0],"target":0}',
        expectedOutput: '[0,3]',
        isPublic: false,
      },
      {
        input: '{"nums":[-3,4,3,90],"target":0}',
        expectedOutput: '[0,2]',
        isPublic: false,
      },
    ],
  },
  {
    title: 'Hello World',
    description: `Write a program that prints "Hello, World!" to standard output.

This is the classic first program for beginners. Your program should output exactly:
\`\`\`
Hello, World!
\`\`\`

**Constraints:**
- No input
- Output must match exactly (including capitalization and punctuation)`,
    difficulty: 'VERY_EASY',
    order: 1,
    hint: 'Print the exact string with console.log, punctuation included.',
    languageName: 'JavaScript',
    timeLimitMs: 2000,
    memoryLimitMb: 128,
    outputLimitBytes: 1048576,
    starterCodeMap: {
      JavaScript: `// Your code here
console.log("Hello, World!");`,
    },
    testCases: [
      { input: '{}', expectedOutput: 'Hello, World!', isPublic: true },
      { input: '{}', expectedOutput: 'Hello, World!', isPublic: false },
    ],
  },
  {
    title: 'Hello World',
    description: `Write a program that prints "Hello, World!" to standard output.

This is the classic first program for beginners. Your program should output exactly:
\`\`\`
Hello, World!
\`\`\`

**Constraints:**
- No input
- Output must match exactly (including capitalization and punctuation)`,
    difficulty: 'VERY_EASY',
    order: 1,
    hint: 'Print the exact string with console.log, punctuation included.',
    languageName: 'TypeScript',
    timeLimitMs: 2000,
    memoryLimitMb: 128,
    outputLimitBytes: 1048576,
    starterCodeMap: {
      TypeScript: `// Imprime "Hello, World!" en la consola
// TODO: tu codigo aqui
`,
    },
    testCases: [
      { input: '{}', expectedOutput: 'Hello, World!', isPublic: true },
      { input: '{}', expectedOutput: 'Hello, World!', isPublic: false },
    ],
  },
  {
    title: 'Reverse String',
    description: `Write a function that reverses a string. The input string is given as an array of characters \`s\`.

You must do this by modifying the input array in-place with \`O(1)\` extra memory.

**Example 1:**
\`\`\`
Input: s = ["h","e","l","l","o"]
Output: ["o","l","l","e","h"]
\`\`\`

**Example 2:**
\`\`\`
Input: s = ["H","a","n","n","a","h"]
Output: ["h","a","n","n","a","H"]
\`\`\`

**Constraints:**
- \`1 <= s.length <= 10^5\`
- \`s[i]\` is a printable ASCII character.`,
    difficulty: 'EASY',
    order: 2,
    hint: 'Swap symmetric positions with two pointers moving inward.',
    languageName: 'JavaScript',
    timeLimitMs: 5000,
    memoryLimitMb: 256,
    outputLimitBytes: 1048576,
    starterCodeMap: {
      JavaScript: `function reverseString(s) {
  // Your code here
}

const input = JSON.parse(require('fs').readFileSync('/tmp/input.txt', 'utf-8'));
const s = input.s;
reverseString(s);
console.log(JSON.stringify(s));`,
    },
    testCases: [
      {
        input: '{"s":["h","e","l","l","o"]}',
        expectedOutput: '["o","l","l","e","h"]',
        isPublic: true,
      },
      {
        input: '{"s":["H","a","n","n","a","h"]}',
        expectedOutput: '["h","a","n","n","a","H"]',
        isPublic: true,
      },
      { input: '{"s":["a"]}', expectedOutput: '["a"]', isPublic: false },
      {
        input: '{"s":["a","b"]}',
        expectedOutput: '["b","a"]',
        isPublic: false,
      },
    ],
  },
  {
    title: 'Valid Parentheses',
    description: `Given a string \`s\` containing just the characters \`'('\`, \`')'\`, \`'{'\`, \`'}'\`, \`'['\` and \`']'\`, determine if the input string is valid.

An input string is valid if:
1. Open brackets must be closed by the same type of brackets.
2. Open brackets must be closed in the correct order.
3. Every close bracket has a corresponding open bracket of the same type.

**Example 1:**
\`\`\`
Input: s = "()"
Output: true
\`\`\`

**Example 2:**
\`\`\`
Input: s = "()[]{}"
Output: true
\`\`\`

**Example 3:**
\`\`\`
Input: s = "(]"
Output: false
\`\`\`

**Example 4:**
\`\`\`
Input: s = "([])"
Output: true
\`\`\`

**Constraints:**
- \`1 <= s.length <= 10^4\`
- \`s\` consists of parentheses only \`'()[]{}'\`.`,
    difficulty: 'EASY',
    order: 3,
    hint: 'Push opening brackets on a stack; each closing bracket must match the top.',
    languageName: 'JavaScript',
    timeLimitMs: 5000,
    memoryLimitMb: 256,
    outputLimitBytes: 1048576,
    starterCodeMap: {
      JavaScript: `function isValid(s) {
  // Your code here
}

const input = JSON.parse(require('fs').readFileSync('/tmp/input.txt', 'utf-8'));
const s = input.s;
const result = isValid(s);
console.log(JSON.stringify(result));`,
    },
    testCases: [
      { input: '{"s":"()"}', expectedOutput: 'true', isPublic: true },
      { input: '{"s":"()[]{}"}', expectedOutput: 'true', isPublic: true },
      { input: '{"s":"(]"}', expectedOutput: 'false', isPublic: true },
      { input: '{"s":"([])"}', expectedOutput: 'true', isPublic: false },
      { input: '{"s":"([)]"}', expectedOutput: 'false', isPublic: false },
      { input: '{"s":"{[]}"}', expectedOutput: 'true', isPublic: false },
      { input: '{"s":"("}', expectedOutput: 'false', isPublic: false },
      { input: '{"s":")"}', expectedOutput: 'false', isPublic: false },
    ],
  },
  {
    title: 'Binary Search',
    description: `Given an array of integers \`nums\` which is sorted in ascending order, and an integer \`target\`, write a function to search \`target\` in \`nums\`. If \`target\` exists, then return its index. Otherwise, return \`-1\`.

You must write an algorithm with \`O(log n)\` runtime complexity.

**Example 1:**
\`\`\`
Input: nums = [-1,0,3,5,9,12], target = 9
Output: 4
Explanation: 9 exists in nums and its index is 4
\`\`\`

**Example 2:**
\`\`\`
Input: nums = [-1,0,3,5,9,12], target = 2
Output: -1
Explanation: 2 does not exist in nums so return -1
\`\`\`

**Constraints:**
- \`1 <= nums.length <= 10^4\`
- \`-10^4 < nums[i], target < 10^4\`
- All the integers in \`nums\` are unique.
- \`nums\` is sorted in ascending order.`,
    difficulty: 'EASY',
    order: 4,
    hint: 'Keep lo/hi bounds and halve the range each step until lo passes hi.',
    languageName: 'JavaScript',
    timeLimitMs: 5000,
    memoryLimitMb: 256,
    outputLimitBytes: 1048576,
    starterCodeMap: {
      JavaScript: `function search(nums, target) {
  // Your code here
}

const input = JSON.parse(require('fs').readFileSync('/tmp/input.txt', 'utf-8'));
const nums = input.nums;
const target = input.target;
const result = search(nums, target);
console.log(JSON.stringify(result));`,
    },
    testCases: [
      {
        input: '{"nums":[-1,0,3,5,9,12],"target":9}',
        expectedOutput: '4',
        isPublic: true,
      },
      {
        input: '{"nums":[-1,0,3,5,9,12],"target":2}',
        expectedOutput: '-1',
        isPublic: true,
      },
      {
        input: '{"nums":[5],"target":5}',
        expectedOutput: '0',
        isPublic: false,
      },
      {
        input: '{"nums":[5],"target":-5}',
        expectedOutput: '-1',
        isPublic: false,
      },
      {
        input: '{"nums":[-1,0,3,5,9,12],"target":12}',
        expectedOutput: '5',
        isPublic: false,
      },
      {
        input: '{"nums":[-1,0,3,5,9,12],"target":-1}',
        expectedOutput: '0',
        isPublic: false,
      },
    ],
  },
  {
    title: 'Hello World',
    description: `Write a program that prints "Hola, World!" to standard output.

Your program should output exactly:
\`\`\`
Hola, World!
\`\`\`

**Constraints:**
- No input
- Output must match exactly (including capitalization and punctuation)`,
    difficulty: 'VERY_EASY',
    order: 1,
    hint: 'Print the exact string with print(), punctuation included.',
    languageName: 'Python',
    timeLimitMs: 2000,
    memoryLimitMb: 128,
    outputLimitBytes: 1048576,
    starterCodeMap: {
      Python: `# Imprime "Hola, World!" en la consola
# TODO: tu codigo aqui
`,
    },
    testCases: [
      { input: '{}', expectedOutput: 'Hola, World!', isPublic: true },
      { input: '{}', expectedOutput: 'Hola, World!', isPublic: false },
    ],
  },
  {
    title: 'Even or Odd',
    description: `Given an integer \`n\`, return \`true\` if it is even and \`false\` otherwise.

**Example:**
\`\`\`
Input: {"n": 7}
Output: false
\`\`\`

**Constraints:**
- \`-10^9 <= n <= 10^9\``,
    difficulty: 'EASY',
    order: 1,
    hint: 'A number is even when n % 2 == 0.',
    languageName: 'Python',
    timeLimitMs: 5000,
    memoryLimitMb: 256,
    outputLimitBytes: 1048576,
    starterCodeMap: {
      Python: `def is_even(n: int) -> bool:
    # TODO: decide si n es par
    return False


import json
import sys

data = json.load(sys.stdin)
print(json.dumps(is_even(data["n"]), separators=(",", ":")))
`,
    },
    testCases: [
      { input: '{"n":7}', expectedOutput: 'false', isPublic: true },
      { input: '{"n":10}', expectedOutput: 'true', isPublic: true },
      { input: '{"n":0}', expectedOutput: 'true', isPublic: true },
      { input: '{"n":-3}', expectedOutput: 'false', isPublic: false },
      { input: '{"n":-4}', expectedOutput: 'true', isPublic: false },
      { input: '{"n":1}', expectedOutput: 'false', isPublic: false },
      { input: '{"n":1000000000}', expectedOutput: 'true', isPublic: false },
    ],
  },
  {
    title: 'Filter by Target',
    description: `Given a list of integers \`nums\` and an integer \`target\`, return the values of \`nums\` that are greater than \`target\`, preserving their original order.

**Example:**
\`\`\`
Input: {"nums":[1,5,3,9],"target":4}
Output: [5,9]
\`\`\`

**Constraints:**
- \`0 <= nums.length <= 10^4\`
- Values greater than \`target\` only (strictly greater)`,
    difficulty: 'MEDIUM',
    order: 1,
    hint: 'A list comprehension with a condition keeps matching values in order.',
    languageName: 'Python',
    timeLimitMs: 5000,
    memoryLimitMb: 256,
    outputLimitBytes: 1048576,
    starterCodeMap: {
      Python: `def filter_above(nums: list[int], target: int) -> list[int]:
    # TODO: conserva solo los valores > target
    return []


import json
import sys

data = json.load(sys.stdin)
result = filter_above(data["nums"], data["target"])
print(json.dumps(result, separators=(",", ":")))
`,
    },
    testCases: [
      {
        input: '{"nums":[1,5,3,9],"target":4}',
        expectedOutput: '[5,9]',
        isPublic: true,
      },
      { input: '{"nums":[],"target":0}', expectedOutput: '[]', isPublic: true },
      {
        input: '{"nums":[4,4,5],"target":4}',
        expectedOutput: '[5]',
        isPublic: true,
      },
      {
        input: '{"nums":[-1,-5,0],"target":-3}',
        expectedOutput: '[-1,0]',
        isPublic: false,
      },
      {
        input: '{"nums":[10,2,8],"target":2}',
        expectedOutput: '[10,8]',
        isPublic: false,
      },
      {
        input: '{"nums":[1,2,3],"target":3}',
        expectedOutput: '[]',
        isPublic: false,
      },
      {
        input: '{"nums":[7],"target":6}',
        expectedOutput: '[7]',
        isPublic: false,
      },
    ],
  },
  {
    title: 'Two Sum',
    description: `Given an array of integers \`nums\` and an integer \`target\`, return the indices of the two numbers that add up to \`target\`. Return them in ascending order.

You may assume exactly one solution exists and you may not use the same element twice.

**Example:**
\`\`\`
Input: {"nums":[2,7,11,15],"target":9}
Output: [0,1]
\`\`\`

**Constraints:**
- \`2 <= nums.length <= 10^4\`
- Exactly one valid answer exists`,
    difficulty: 'ADVANCED',
    order: 1,
    hint: 'Keep seen[value] = index and look for target - x before storing.',
    languageName: 'Python',
    timeLimitMs: 5000,
    memoryLimitMb: 256,
    outputLimitBytes: 1048576,
    starterCodeMap: {
      Python: `def two_sum(nums: list[int], target: int) -> list[int]:
    # TODO: usa un dict valor -> indice ya visto
    return []


import json
import sys

data = json.load(sys.stdin)
result = two_sum(data["nums"], data["target"])
print(json.dumps(result, separators=(",", ":")))
`,
    },
    testCases: [
      {
        input: '{"nums":[2,7,11,15],"target":9}',
        expectedOutput: '[0,1]',
        isPublic: true,
      },
      {
        input: '{"nums":[3,2,4],"target":6}',
        expectedOutput: '[1,2]',
        isPublic: true,
      },
      {
        input: '{"nums":[3,3],"target":6}',
        expectedOutput: '[0,1]',
        isPublic: true,
      },
      {
        input: '{"nums":[-1,-2,-3,-4,-5],"target":-8}',
        expectedOutput: '[2,4]',
        isPublic: false,
      },
      {
        input: '{"nums":[1,2,3,4,5],"target":9}',
        expectedOutput: '[3,4]',
        isPublic: false,
      },
      {
        input: '{"nums":[0,4,3,0],"target":0}',
        expectedOutput: '[0,3]',
        isPublic: false,
      },
      {
        input: '{"nums":[-3,4,3,90],"target":0}',
        expectedOutput: '[0,2]',
        isPublic: false,
      },
    ],
  },
  {
    title: 'Merge Intervals',
    description: `Given a list of intervals \`intervals\`, where each element is \`[start, end]\`, merge all overlapping intervals and return the list of non-overlapping intervals sorted by start.

**Example:**
\`\`\`
Input: {"intervals":[[1,3],[2,6],[8,10]]}
Output: [[1,6],[8,10]]
\`\`\`

**Constraints:**
- \`0 <= intervals.length <= 10^4\`
- \`0 <= start <= end <= 10^4\``,
    difficulty: 'HARD',
    order: 1,
    hint: 'Sort by start, then extend the last interval while the next one overlaps.',
    languageName: 'Python',
    timeLimitMs: 5000,
    memoryLimitMb: 256,
    outputLimitBytes: 1048576,
    starterCodeMap: {
      Python: `def merge_intervals(intervals: list[list[int]]) -> list[list[int]]:
    # TODO: ordena por inicio y funde los que se solapan
    return []


import json
import sys

data = json.load(sys.stdin)
result = merge_intervals(data["intervals"])
print(json.dumps(result, separators=(",", ":")))
`,
    },
    testCases: [
      {
        input: '{"intervals":[[1,3],[2,6],[8,10]]}',
        expectedOutput: '[[1,6],[8,10]]',
        isPublic: true,
      },
      {
        input: '{"intervals":[[1,4],[4,5]]}',
        expectedOutput: '[[1,5]]',
        isPublic: true,
      },
      { input: '{"intervals":[]}', expectedOutput: '[]', isPublic: true },
      {
        input: '{"intervals":[[5,7],[1,3],[2,4]]}',
        expectedOutput: '[[1,4],[5,7]]',
        isPublic: false,
      },
      {
        input: '{"intervals":[[1,10],[2,3],[4,5]]}',
        expectedOutput: '[[1,10]]',
        isPublic: false,
      },
      {
        input: '{"intervals":[[3,3],[1,2]]}',
        expectedOutput: '[[1,2],[3,3]]',
        isPublic: false,
      },
      {
        input: '{"intervals":[[1,2],[3,4],[5,6]]}',
        expectedOutput: '[[1,2],[3,4],[5,6]]',
        isPublic: false,
      },
    ],
  },
  {
    title: 'Shortest Paths',
    description: `Given a weighted undirected graph as \`nodes\` and \`edges\` (each edge is \`[u, v, weight]\`), compute the shortest distance from \`source\` to every node with Dijkstra's algorithm.

Return a list of \`[node, distance]\` pairs sorted by node name. Unreachable nodes get distance \`-1\`.

**Example:**
\`\`\`
Input: {"nodes":["A","B"],"edges":[["A","B",4]],"source":"A"}
Output: [["A",0],["B",4]]
\`\`\`

**Constraints:**
- \`1 <= nodes.length <= 10^3\`
- \`0 <= edges.length <= 10^4\`, weights >= 1
- \`source\` is one of the nodes`,
    difficulty: 'EXPERT',
    order: 1,
    hint: 'Use heapq ordered by distance; skip entries that no longer match the best known distance.',
    languageName: 'Python',
    timeLimitMs: 5000,
    memoryLimitMb: 256,
    outputLimitBytes: 1048576,
    starterCodeMap: {
      Python: `def shortest_paths(nodes, edges, source):
    # TODO: Dijkstra con heapq
    return []


import json
import sys

data = json.load(sys.stdin)
result = shortest_paths(data["nodes"], data["edges"], data["source"])
print(json.dumps(result, separators=(",", ":")))
`,
    },
    testCases: [
      {
        input: '{"nodes":["A","B"],"edges":[["A","B",4]],"source":"A"}',
        expectedOutput: '[["A",0],["B",4]]',
        isPublic: true,
      },
      {
        input: '{"nodes":["A"],"edges":[],"source":"A"}',
        expectedOutput: '[["A",0]]',
        isPublic: true,
      },
      {
        input: '{"nodes":["A","B"],"edges":[],"source":"A"}',
        expectedOutput: '[["A",0],["B",-1]]',
        isPublic: true,
      },
      {
        input:
          '{"nodes":["A","B","C"],"edges":[["A","B",1],["B","C",2],["A","C",5]],"source":"A"}',
        expectedOutput: '[["A",0],["B",1],["C",3]]',
        isPublic: false,
      },
      {
        input:
          '{"nodes":["C","A","B"],"edges":[["A","B",2],["B","C",2]],"source":"B"}',
        expectedOutput: '[["A",2],["B",0],["C",2]]',
        isPublic: false,
      },
      {
        input: '{"nodes":["A","B","C","D"],"edges":[["A","B",1]],"source":"A"}',
        expectedOutput: '[["A",0],["B",1],["C",-1],["D",-1]]',
        isPublic: false,
      },
      {
        input:
          '{"nodes":["A","B"],"edges":[["A","B",7],["A","B",3]],"source":"A"}',
        expectedOutput: '[["A",0],["B",3]]',
        isPublic: false,
      },
    ],
  },
  {
    title: 'Even or Odd',
    description: `Given an integer \`n\`, return \`true\` if it is even and \`false\` otherwise.

**Example:**
\`\`\`
Input: {"n": 7}
Output: false
\`\`\`

**Constraints:**
- \`-10^9 <= n <= 10^9\``,
    difficulty: 'EASY',
    order: 1,
    hint: 'A number is even when n % 2 == 0.',
    languageName: 'TypeScript',
    timeLimitMs: 5000,
    memoryLimitMb: 256,
    outputLimitBytes: 1048576,
    starterCodeMap: {
      TypeScript: `function isEven(n: number): boolean {
  // TODO: decide si n es par
  return false;
}

import { readFileSync } from 'node:fs';

const input = JSON.parse(readFileSync('/tmp/input.txt', 'utf-8')) as { n: number };
console.log(JSON.stringify(isEven(input.n)));
`,
    },
    testCases: [
      { input: '{"n":7}', expectedOutput: 'false', isPublic: true },
      { input: '{"n":10}', expectedOutput: 'true', isPublic: true },
      { input: '{"n":0}', expectedOutput: 'true', isPublic: true },
      { input: '{"n":-3}', expectedOutput: 'false', isPublic: false },
      { input: '{"n":-4}', expectedOutput: 'true', isPublic: false },
      { input: '{"n":1}', expectedOutput: 'false', isPublic: false },
      { input: '{"n":1000000000}', expectedOutput: 'true', isPublic: false },
    ],
  },
  {
    title: 'Filter by Target',
    description: `Given a list of integers \`nums\` and an integer \`target\`, return the values of \`nums\` that are greater than \`target\`, preserving their original order.

**Example:**
\`\`\`
Input: {"nums":[1,5,3,9],"target":4}
Output: [5,9]
\`\`\`

**Constraints:**
- \`0 <= nums.length <= 10^4\`
- Values greater than \`target\` only (strictly greater)`,
    difficulty: 'MEDIUM',
    order: 1,
    hint: 'nums.filter((x) => x > target) keeps order and matches the types.',
    languageName: 'TypeScript',
    timeLimitMs: 5000,
    memoryLimitMb: 256,
    outputLimitBytes: 1048576,
    starterCodeMap: {
      TypeScript: `function filterAbove(nums: number[], target: number): number[] {
  // TODO: conserva solo los valores > target
  return [];
}

import { readFileSync } from 'node:fs';

const input = JSON.parse(readFileSync('/tmp/input.txt', 'utf-8')) as { nums: number[]; target: number };
console.log(JSON.stringify(filterAbove(input.nums, input.target)));
`,
    },
    testCases: [
      {
        input: '{"nums":[1,5,3,9],"target":4}',
        expectedOutput: '[5,9]',
        isPublic: true,
      },
      { input: '{"nums":[],"target":0}', expectedOutput: '[]', isPublic: true },
      {
        input: '{"nums":[4,4,5],"target":4}',
        expectedOutput: '[5]',
        isPublic: true,
      },
      {
        input: '{"nums":[-1,-5,0],"target":-3}',
        expectedOutput: '[-1,0]',
        isPublic: false,
      },
      {
        input: '{"nums":[10,2,8],"target":2}',
        expectedOutput: '[10,8]',
        isPublic: false,
      },
      {
        input: '{"nums":[1,2,3],"target":3}',
        expectedOutput: '[]',
        isPublic: false,
      },
      {
        input: '{"nums":[7],"target":6}',
        expectedOutput: '[7]',
        isPublic: false,
      },
    ],
  },
  {
    title: 'Two Sum',
    description: `Given an array of integers \`nums\` and an integer \`target\`, return the indices of the two numbers that add up to \`target\`. Return them in ascending order.

You may assume exactly one solution exists and you may not use the same element twice.

**Example:**
\`\`\`
Input: {"nums":[2,7,11,15],"target":9}
Output: [0,1]
\`\`\`

**Constraints:**
- \`2 <= nums.length <= 10^4\`
- Exactly one valid answer exists`,
    difficulty: 'ADVANCED',
    order: 1,
    hint: 'Use a Map<number, number> from value to index: check target - current first.',
    languageName: 'TypeScript',
    timeLimitMs: 5000,
    memoryLimitMb: 256,
    outputLimitBytes: 1048576,
    starterCodeMap: {
      TypeScript: `function twoSum(nums: number[], target: number): number[] {
  // TODO: usa un Map valor -> indice ya visto
  return [];
}

import { readFileSync } from 'node:fs';

const input = JSON.parse(readFileSync('/tmp/input.txt', 'utf-8')) as { nums: number[]; target: number };
console.log(JSON.stringify(twoSum(input.nums, input.target)));
`,
    },
    testCases: [
      {
        input: '{"nums":[2,7,11,15],"target":9}',
        expectedOutput: '[0,1]',
        isPublic: true,
      },
      {
        input: '{"nums":[3,2,4],"target":6}',
        expectedOutput: '[1,2]',
        isPublic: true,
      },
      {
        input: '{"nums":[3,3],"target":6}',
        expectedOutput: '[0,1]',
        isPublic: true,
      },
      {
        input: '{"nums":[-1,-2,-3,-4,-5],"target":-8}',
        expectedOutput: '[2,4]',
        isPublic: false,
      },
      {
        input: '{"nums":[1,2,3,4,5],"target":9}',
        expectedOutput: '[3,4]',
        isPublic: false,
      },
      {
        input: '{"nums":[0,4,3,0],"target":0}',
        expectedOutput: '[0,3]',
        isPublic: false,
      },
      {
        input: '{"nums":[-3,4,3,90],"target":0}',
        expectedOutput: '[0,2]',
        isPublic: false,
      },
    ],
  },
  {
    title: 'Merge Intervals',
    description: `Given a list of intervals \`intervals\`, where each element is \`[start, end]\`, merge all overlapping intervals and return the list of non-overlapping intervals sorted by start.

**Example:**
\`\`\`
Input: {"intervals":[[1,3],[2,6],[8,10]]}
Output: [[1,6],[8,10]]
\`\`\`

**Constraints:**
- \`0 <= intervals.length <= 10^4\`
- \`0 <= start <= end <= 10^4\``,
    difficulty: 'HARD',
    order: 1,
    hint: 'Sort with (a, b) => a[0] - b[0], then merge into the last interval while overlapping.',
    languageName: 'TypeScript',
    timeLimitMs: 5000,
    memoryLimitMb: 256,
    outputLimitBytes: 1048576,
    starterCodeMap: {
      TypeScript: `function mergeIntervals(intervals: number[][]): number[][] {
  // TODO: ordena por inicio y funde los que se solapan
  return [];
}

import { readFileSync } from 'node:fs';

const input = JSON.parse(readFileSync('/tmp/input.txt', 'utf-8')) as { intervals: number[][] };
console.log(JSON.stringify(mergeIntervals(input.intervals)));
`,
    },
    testCases: [
      {
        input: '{"intervals":[[1,3],[2,6],[8,10]]}',
        expectedOutput: '[[1,6],[8,10]]',
        isPublic: true,
      },
      {
        input: '{"intervals":[[1,4],[4,5]]}',
        expectedOutput: '[[1,5]]',
        isPublic: true,
      },
      { input: '{"intervals":[]}', expectedOutput: '[]', isPublic: true },
      {
        input: '{"intervals":[[5,7],[1,3],[2,4]]}',
        expectedOutput: '[[1,4],[5,7]]',
        isPublic: false,
      },
      {
        input: '{"intervals":[[1,10],[2,3],[4,5]]}',
        expectedOutput: '[[1,10]]',
        isPublic: false,
      },
      {
        input: '{"intervals":[[3,3],[1,2]]}',
        expectedOutput: '[[1,2],[3,3]]',
        isPublic: false,
      },
      {
        input: '{"intervals":[[1,2],[3,4],[5,6]]}',
        expectedOutput: '[[1,2],[3,4],[5,6]]',
        isPublic: false,
      },
    ],
  },
  {
    title: 'Shortest Paths',
    description: `Given a weighted undirected graph as \`nodes\` and \`edges\` (each edge is \`[u, v, weight]\`), compute the shortest distance from \`source\` to every node with Dijkstra's algorithm.

Return a list of \`[node, distance]\` pairs sorted by node name. Unreachable nodes get distance \`-1\`.

**Example:**
\`\`\`
Input: {"nodes":["A","B"],"edges":[["A","B",4]],"source":"A"}
Output: [["A",0],["B",4]]
\`\`\`

**Constraints:**
- \`1 <= nodes.length <= 10^3\`
- \`0 <= edges.length <= 10^4\`, weights >= 1
- \`source\` is one of the nodes`,
    difficulty: 'EXPERT',
    order: 1,
    hint: 'Simple priority queue: keep (distance, node) pairs sorted by distance and extract the minimum.',
    languageName: 'TypeScript',
    timeLimitMs: 5000,
    memoryLimitMb: 256,
    outputLimitBytes: 1048576,
    starterCodeMap: {
      TypeScript: `function shortestPaths(
  nodes: string[],
  edges: [string, string, number][],
  source: string
): [string, number][] {
  // TODO: Dijkstra con una cola de prioridad simple
  return [];
}

import { readFileSync } from 'node:fs';

const input = JSON.parse(readFileSync('/tmp/input.txt', 'utf-8')) as {
  nodes: string[];
  edges: [string, string, number][];
  source: string;
};
console.log(JSON.stringify(shortestPaths(input.nodes, input.edges, input.source)));
`,
    },
    testCases: [
      {
        input: '{"nodes":["A","B"],"edges":[["A","B",4]],"source":"A"}',
        expectedOutput: '[["A",0],["B",4]]',
        isPublic: true,
      },
      {
        input: '{"nodes":["A"],"edges":[],"source":"A"}',
        expectedOutput: '[["A",0]]',
        isPublic: true,
      },
      {
        input: '{"nodes":["A","B"],"edges":[],"source":"A"}',
        expectedOutput: '[["A",0],["B",-1]]',
        isPublic: true,
      },
      {
        input:
          '{"nodes":["A","B","C"],"edges":[["A","B",1],["B","C",2],["A","C",5]],"source":"A"}',
        expectedOutput: '[["A",0],["B",1],["C",3]]',
        isPublic: false,
      },
      {
        input:
          '{"nodes":["C","A","B"],"edges":[["A","B",2],["B","C",2]],"source":"B"}',
        expectedOutput: '[["A",2],["B",0],["C",2]]',
        isPublic: false,
      },
      {
        input: '{"nodes":["A","B","C","D"],"edges":[["A","B",1]],"source":"A"}',
        expectedOutput: '[["A",0],["B",1],["C",-1],["D",-1]]',
        isPublic: false,
      },
      {
        input:
          '{"nodes":["A","B"],"edges":[["A","B",7],["A","B",3]],"source":"A"}',
        expectedOutput: '[["A",0],["B",3]]',
        isPublic: false,
      },
    ],
  },
];

async function upsertLanguage(data) {
  // Find existing language by name + version
  const existing = await prisma.language.findFirst({
    where: { name: data.name, version: data.version },
  });

  if (existing) {
    return prisma.language.update({
      where: { id: existing.id },
      data,
    });
  }

  return prisma.language.create({ data });
}

async function upsertChallenge(data, languageId) {
  const { starterCodeMap, testCases, languageName, ...challengeData } = data;
  const starterCode =
    starterCodeMap[languageName] || starterCodeMap.JavaScript || '';

  // Find existing challenge by title + languageId
  const existing = await prisma.challenge.findFirst({
    where: { title: challengeData.title, languageId },
  });

  let challenge: Awaited<ReturnType<typeof prisma.challenge.create>>;
  if (existing) {
    challenge = await prisma.challenge.update({
      where: { id: existing.id },
      data: {
        ...challengeData,
        languageId,
        starterCode,
      },
    });
  } else {
    challenge = await prisma.challenge.create({
      data: {
        ...challengeData,
        languageId,
        starterCode,
      },
    });
  }

  // Delete existing test cases and create new ones
  await prisma.testCase.deleteMany({ where: { challengeId: challenge.id } });

  await prisma.testCase.createMany({
    data: testCases.map((tc) => ({
      challengeId: challenge.id,
      input: tc.input,
      expectedOutput: tc.expectedOutput,
      isPublic: tc.isPublic,
    })),
  });

  return challenge;
}

async function main() {
  console.log('🌱 Starting database seed...');

  // 1. Seed Languages
  console.log('📦 Seeding languages...');
  const languageMap = new Map();
  for (const lang of languages) {
    const created = await upsertLanguage(lang);
    languageMap.set(`${lang.name}:${lang.version}`, created.id);
    console.log(`  ✓ ${lang.name} ${lang.version}`);
  }

  // 2. Seed Challenges
  console.log('📝 Seeding challenges...');
  for (const challenge of challenges) {
    const languageId = languageMap.get(
      `${challenge.languageName}:${languages.find((l) => l.name === challenge.languageName)?.version}`
    );
    if (!languageId) {
      console.error(`  ✗ Language not found for challenge: ${challenge.title}`);
      continue;
    }
    await upsertChallenge(challenge, languageId);
    console.log(`  ✓ ${challenge.title} (${challenge.languageName})`);
  }

  console.log('✅ Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

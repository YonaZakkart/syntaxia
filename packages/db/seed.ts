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
  {
    title: 'Personal Greeting',
    description: `Guarda el nombre \`"Ana"\` en una variable \`nombre\` e imprime el saludo.

**Example:**
\\\`\\\`\\\`
Input: 
Output: Hola, Ana
\\\`\\\`\\\`

**Constraints:**
- Sin entrada
- La salida debe ser exactamente \`Hola, Ana\``,
    difficulty: 'VERY_EASY',
    order: 2,
    hint: 'Guarda el nombre en una variable y usala en un f-string.',
    languageName: 'Python',
    timeLimitMs: 5000,
    memoryLimitMb: 256,
    outputLimitBytes: 1048576,
    starterCodeMap: {
      Python: `# Guarda "Ana" en una variable llamada nombre
# TODO: imprime el saludo con un f-string
`,
    },
    testCases: [
      { input: '{}', expectedOutput: 'Hola, Ana', isPublic: true },
      { input: '{}', expectedOutput: 'Hola, Ana', isPublic: false },
    ],
  },
  {
    title: 'A Sum on the Console',
    description: `Imprime en consola el resultado de sumar \`7 + 5\`.

**Example:**
\\\`\\\`\\\`
Input: 
Output: 12
\\\`\\\`\\\`

**Constraints:**
- Sin entrada
- Solo el numero, sin texto extra`,
    difficulty: 'VERY_EASY',
    order: 3,
    hint: 'Imprime el resultado de la suma, no la expresion.',
    languageName: 'Python',
    timeLimitMs: 5000,
    memoryLimitMb: 256,
    outputLimitBytes: 1048576,
    starterCodeMap: {
      Python: `# TODO: imprime el resultado de 7 + 5
`,
    },
    testCases: [
      { input: '{}', expectedOutput: '12', isPublic: true },
      { input: '{}', expectedOutput: '12', isPublic: false },
    ],
  },
  {
    title: 'Double a Number',
    description: `Guarda el numero \`21\` en una variable e imprime su doble.

**Example:**
\\\`\\\`\\\`
Input: 
Output: 42
\\\`\\\`\\\`

**Constraints:**
- Sin entrada
- Solo el numero`,
    difficulty: 'VERY_EASY',
    order: 4,
    hint: 'Guarda el numero en una variable y imprime el doble.',
    languageName: 'Python',
    timeLimitMs: 5000,
    memoryLimitMb: 256,
    outputLimitBytes: 1048576,
    starterCodeMap: {
      Python: `# TODO: guarda 21 en una variable e imprime su doble
`,
    },
    testCases: [
      { input: '{}', expectedOutput: '42', isPublic: true },
      { input: '{}', expectedOutput: '42', isPublic: false },
    ],
  },
  {
    title: 'True or False?',
    description: `Imprime el resultado de la comparacion \`5 > 3\`.

**Example:**
\\\`\\\`\\\`
Input: 
Output: True
\\\`\\\`\\\`

**Constraints:**
- Sin entrada
- Debe salir \`True\` de Python, no \`true\``,
    difficulty: 'VERY_EASY',
    order: 5,
    hint: 'En Python los booleanos se escriben True y False, con mayuscula.',
    languageName: 'Python',
    timeLimitMs: 5000,
    memoryLimitMb: 256,
    outputLimitBytes: 1048576,
    starterCodeMap: {
      Python: `# TODO: imprime el resultado de comparar 5 > 3
`,
    },
    testCases: [
      { input: '{}', expectedOutput: 'True', isPublic: true },
      { input: '{}', expectedOutput: 'True', isPublic: false },
    ],
  },
  {
    title: 'Join Two Words',
    description: `Imprime las palabras \`"Hola"\` y \`"Mundo"\` juntas, separadas por un espacio.

**Example:**
\\\`\\\`\\\`
Input: 
Output: Hola Mundo
\\\`\\\`\\\`

**Constraints:**
- Sin entrada
- Exactamente un espacio entre palabras`,
    difficulty: 'VERY_EASY',
    order: 6,
    hint: 'Concatena con + o con un f-string, cuidando el espacio.',
    languageName: 'Python',
    timeLimitMs: 5000,
    memoryLimitMb: 256,
    outputLimitBytes: 1048576,
    starterCodeMap: {
      Python: `# TODO: imprime "Hola Mundo" usando dos palabras
`,
    },
    testCases: [
      { input: '{}', expectedOutput: 'Hola Mundo', isPublic: true },
      { input: '{}', expectedOutput: 'Hola Mundo', isPublic: false },
    ],
  },
  {
    title: 'The Larger of Two',
    description: `Dados dos enteros \`a\` y \`b\`, devuelve el mayor.

**Example:**
\\\`\\\`\\\`
Input: {"a": 3, "b": 7}
Output: 7
\\\`\\\`\\\`

**Constraints:**
- \`-10^9 <= a, b <= 10^9\``,
    difficulty: 'EASY',
    order: 2,
    hint: 'Compara a y b con un if; el mayor es la respuesta (si son iguales, da igual).',
    languageName: 'Python',
    timeLimitMs: 5000,
    memoryLimitMb: 256,
    outputLimitBytes: 1048576,
    starterCodeMap: {
      Python: `def larger(a: int, b: int) -> int:
    # TODO: devuelve el mayor entre a y b
    return 0


import json
import sys

data = json.load(sys.stdin)
result = larger(data["a"], data["b"])
print(json.dumps(result, separators=(",", ":"), sort_keys=True))
`,
    },
    testCases: [
      { input: '{"a":3,"b":7}', expectedOutput: '7', isPublic: true },
      { input: '{"a":9,"b":2}', expectedOutput: '9', isPublic: true },
      { input: '{"a":-5,"b":-1}', expectedOutput: '-1', isPublic: true },
      { input: '{"a":4,"b":4}', expectedOutput: '4', isPublic: false },
      { input: '{"a":0,"b":0}', expectedOutput: '0', isPublic: false },
      { input: '{"a":-10,"b":-20}', expectedOutput: '-10', isPublic: false },
    ],
  },
  {
    title: 'Sum a List',
    description: `Devuelve la suma de todos los numeros de \`nums\`.

**Example:**
\\\`\\\`\\\`
Input: {"nums": [1, 2, 3, 4]}
Output: 10
\\\`\\\`\\\`

**Constraints:**
- \`0 <= nums.length <= 10^4\``,
    difficulty: 'EASY',
    order: 3,
    hint: 'Empieza en 0 y suma cada elemento recorriendo la lista.',
    languageName: 'Python',
    timeLimitMs: 5000,
    memoryLimitMb: 256,
    outputLimitBytes: 1048576,
    starterCodeMap: {
      Python: `def sum_list(nums: list[int]) -> int:
    # TODO: suma todos los elementos
    return 0


import json
import sys

data = json.load(sys.stdin)
result = sum_list(data["nums"])
print(json.dumps(result, separators=(",", ":"), sort_keys=True))
`,
    },
    testCases: [
      { input: '{"nums":[1,2,3,4]}', expectedOutput: '10', isPublic: true },
      { input: '{"nums":[]}', expectedOutput: '0', isPublic: true },
      { input: '{"nums":[-5,5]}', expectedOutput: '0', isPublic: true },
      { input: '{"nums":[100]}', expectedOutput: '100', isPublic: false },
      { input: '{"nums":[-1,-2,-3]}', expectedOutput: '-6', isPublic: false },
    ],
  },
  {
    title: 'Count the Letters',
    description: `Devuelve la cantidad de caracteres de \`s\`.

**Example:**
\\\`\\\`\\\`
Input: {"s": "hola"}
Output: 4
\\\`\\\`\\\`

**Constraints:**
- \`s\` es ASCII, largo <= 10^4`,
    difficulty: 'EASY',
    order: 4,
    hint: 'len(s) cuenta los caracteres, incluidos espacios.',
    languageName: 'Python',
    timeLimitMs: 5000,
    memoryLimitMb: 256,
    outputLimitBytes: 1048576,
    starterCodeMap: {
      Python: `def count_letters(s: str) -> int:
    # TODO: devuelve el largo de s
    return 0


import json
import sys

data = json.load(sys.stdin)
result = count_letters(data["s"])
print(json.dumps(result, separators=(",", ":"), sort_keys=True))
`,
    },
    testCases: [
      { input: '{"s":"hola"}', expectedOutput: '4', isPublic: true },
      { input: '{"s":""}', expectedOutput: '0', isPublic: true },
      { input: '{"s":"a b"}', expectedOutput: '3', isPublic: true },
      { input: '{"s":"Syntaxia"}', expectedOutput: '8', isPublic: false },
      { input: '{"s":"  "}', expectedOutput: '2', isPublic: false },
    ],
  },
  {
    title: 'Shout It',
    description: `Devuelve \`s\` sin espacios en los bordes y en mayusculas.

**Example:**
\\\`\\\`\\\`
Input: {"s": "  hola "}
Output: "HOLA"
\\\`\\\`\\\`

**Constraints:**
- \`s\` es ASCII`,
    difficulty: 'EASY',
    order: 5,
    hint: 'Primero quita los espacios de los bordes con strip() y luego pasa a mayusculas.',
    languageName: 'Python',
    timeLimitMs: 5000,
    memoryLimitMb: 256,
    outputLimitBytes: 1048576,
    starterCodeMap: {
      Python: `def shout(s: str) -> str:
    # TODO: recorta espacios y pasa a mayusculas
    return ""


import json
import sys

data = json.load(sys.stdin)
result = shout(data["s"])
print(json.dumps(result, separators=(",", ":"), sort_keys=True))
`,
    },
    testCases: [
      { input: '{"s":"  hola "}', expectedOutput: '"HOLA"', isPublic: true },
      { input: '{"s":"ya"}', expectedOutput: '"YA"', isPublic: true },
      { input: '{"s":""}', expectedOutput: '""', isPublic: true },
      { input: '{"s":"  aB c "}', expectedOutput: '"AB C"', isPublic: false },
      { input: '{"s":"fin"}', expectedOutput: '"FIN"', isPublic: false },
    ],
  },
  {
    title: 'First and Last',
    description: `Devuelve una lista con el primer y el ultimo elemento de \`xs\`.

**Example:**
\\\`\\\`\\\`
Input: {"xs": [10, 20, 30]}
Output: [10,30]
\\\`\\\`\\\`

**Constraints:**
- \`xs.length >= 2\``,
    difficulty: 'EASY',
    order: 6,
    hint: 'En Python el ultimo elemento es xs[-1].',
    languageName: 'Python',
    timeLimitMs: 5000,
    memoryLimitMb: 256,
    outputLimitBytes: 1048576,
    starterCodeMap: {
      Python: `def first_last(xs: list[int]) -> list[int]:
    # TODO: devuelve [primero, ultimo]
    return []


import json
import sys

data = json.load(sys.stdin)
result = first_last(data["xs"])
print(json.dumps(result, separators=(",", ":"), sort_keys=True))
`,
    },
    testCases: [
      { input: '{"xs":[10,20,30]}', expectedOutput: '[10,30]', isPublic: true },
      { input: '{"xs":[1,2]}', expectedOutput: '[1,2]', isPublic: true },
      { input: '{"xs":[-5,0,5]}', expectedOutput: '[-5,5]', isPublic: true },
      { input: '{"xs":[7,7,7,7]}', expectedOutput: '[7,7]', isPublic: false },
    ],
  },
  {
    title: 'Count Positives',
    description: `Devuelve cuantos numeros de \`nums\` son mayores que cero.

**Example:**
\\\`\\\`\\\`
Input: {"nums": [-1, 2, 0, 5]}
Output: 2
\\\`\\\`\\\`

**Constraints:**
- \`0 <= nums.length <= 10^4\``,
    difficulty: 'EASY',
    order: 7,
    hint: 'Cuenta solo los elementos mayores que cero.',
    languageName: 'Python',
    timeLimitMs: 5000,
    memoryLimitMb: 256,
    outputLimitBytes: 1048576,
    starterCodeMap: {
      Python: `def count_positives(nums: list[int]) -> int:
    # TODO: cuenta los > 0
    return 0


import json
import sys

data = json.load(sys.stdin)
result = count_positives(data["nums"])
print(json.dumps(result, separators=(",", ":"), sort_keys=True))
`,
    },
    testCases: [
      { input: '{"nums":[-1,2,0,5]}', expectedOutput: '2', isPublic: true },
      { input: '{"nums":[]}', expectedOutput: '0', isPublic: true },
      { input: '{"nums":[0,0]}', expectedOutput: '0', isPublic: true },
      { input: '{"nums":[1,2,3]}', expectedOutput: '3', isPublic: false },
      { input: '{"nums":[-3,-2]}', expectedOutput: '0', isPublic: false },
    ],
  },
  {
    title: 'Multiplication Table',
    description: `Imprime la tabla de multiplicar del \`n\` dado, una linea por factor del 1 al n, con formato \`nxi=resultado\`.

**Example:**
\\\`\\\`\\\`
Input: {"n": 3}
Output: 3x1=3
3x2=6
3x3=9
\\\`\\\`\\\`

**Constraints:**
- \`1 <= n <= 12\``,
    difficulty: 'EASY',
    order: 8,
    hint: 'Un bucle de 1 a n imprimiendo cada linea con f-string.',
    languageName: 'Python',
    timeLimitMs: 5000,
    memoryLimitMb: 256,
    outputLimitBytes: 1048576,
    starterCodeMap: {
      Python: `import json
import sys

data = json.load(sys.stdin)
n = data["n"]
# TODO: imprime la tabla de n del 1 a n
`,
    },
    testCases: [
      {
        input: '{"n":3}',
        expectedOutput: '3x1=3\n3x2=6\n3x3=9',
        isPublic: true,
      },
      { input: '{"n":1}', expectedOutput: '1x1=1', isPublic: true },
      { input: '{"n":2}', expectedOutput: '2x1=2\n2x2=4', isPublic: true },
      {
        input: '{"n":5}',
        expectedOutput: '5x1=5\n5x2=10\n5x3=15\n5x4=20\n5x5=25',
        isPublic: false,
      },
      {
        input: '{"n":12}',
        expectedOutput:
          '12x1=12\n12x2=24\n12x3=36\n12x4=48\n12x5=60\n12x6=72\n12x7=84\n12x8=96\n12x9=108\n12x10=120\n12x11=132\n12x12=144',
        isPublic: false,
      },
    ],
  },
  {
    title: 'Double Every Number',
    description: `Devuelve cada numero de \`nums\` multiplicado por 2, en el mismo orden.

**Example:**
\\\`\\\`\\\`
Input: {"nums": [1, -2, 3]}
Output: [2,-4,6]
\\\`\\\`\\\`

**Constraints:**
- \`0 <= nums.length <= 10^4\``,
    difficulty: 'MEDIUM',
    order: 2,
    hint: 'Una comprehension transforma cada elemento sin bucle explicito.',
    languageName: 'Python',
    timeLimitMs: 5000,
    memoryLimitMb: 256,
    outputLimitBytes: 1048576,
    starterCodeMap: {
      Python: `def double_every(nums: list[int]) -> list[int]:
    # TODO: devuelve el doble de cada numero
    return []


import json
import sys

data = json.load(sys.stdin)
result = double_every(data["nums"])
print(json.dumps(result, separators=(",", ":"), sort_keys=True))
`,
    },
    testCases: [
      {
        input: '{"nums":[1,-2,3]}',
        expectedOutput: '[2,-4,6]',
        isPublic: true,
      },
      { input: '{"nums":[]}', expectedOutput: '[]', isPublic: true },
      { input: '{"nums":[0]}', expectedOutput: '[0]', isPublic: true },
      {
        input: '{"nums":[10,100]}',
        expectedOutput: '[20,200]',
        isPublic: false,
      },
      { input: '{"nums":[-7]}', expectedOutput: '[-14]', isPublic: false },
    ],
  },
  {
    title: 'First Above the Threshold',
    description: `Devuelve el primer valor de \`nums\` mayor que \`threshold\`, o \`-1\` si no existe ninguno.

**Example:**
\\\`\\\`\\\`
Input: {"nums": [1, 9, 3], "threshold": 5}
Output: 9
\\\`\\\`\\\`

**Constraints:**
- \`0 <= nums.length <= 10^4\``,
    difficulty: 'MEDIUM',
    order: 3,
    hint: 'Recorre en orden y devuelve el primero que supere el umbral; si ninguno, -1.',
    languageName: 'Python',
    timeLimitMs: 5000,
    memoryLimitMb: 256,
    outputLimitBytes: 1048576,
    starterCodeMap: {
      Python: `def first_above(nums: list[int], threshold: int) -> int:
    # TODO: primer valor > threshold o -1
    return -1


import json
import sys

data = json.load(sys.stdin)
result = first_above(data["nums"], data["threshold"])
print(json.dumps(result, separators=(",", ":"), sort_keys=True))
`,
    },
    testCases: [
      {
        input: '{"nums":[1,9,3],"threshold":5}',
        expectedOutput: '9',
        isPublic: true,
      },
      {
        input: '{"nums":[1,2],"threshold":5}',
        expectedOutput: '-1',
        isPublic: true,
      },
      {
        input: '{"nums":[],"threshold":0}',
        expectedOutput: '-1',
        isPublic: true,
      },
      {
        input: '{"nums":[5,6],"threshold":5}',
        expectedOutput: '6',
        isPublic: false,
      },
      {
        input: '{"nums":[7],"threshold":7}',
        expectedOutput: '-1',
        isPublic: false,
      },
    ],
  },
  {
    title: 'Count by Category',
    description: `Cuenta cuantas veces aparece cada palabra de \`words\` y devuelve el objeto de conteos.

**Example:**
\\\`\\\`\\\`
Input: {"words": ["a", "b", "a"]}
Output: {"a":2,"b":1}
\\\`\\\`\\\`

**Constraints:**
- \`0 <= words.length <= 10^4\`, palabras ASCII`,
    difficulty: 'MEDIUM',
    order: 4,
    hint: 'Usa un dict vacío y suma 1 por cada palabra vista.',
    languageName: 'Python',
    timeLimitMs: 5000,
    memoryLimitMb: 256,
    outputLimitBytes: 1048576,
    starterCodeMap: {
      Python: `def count_by_category(words: list[str]) -> dict:
    # TODO: conteo por palabra
    return {}


import json
import sys

data = json.load(sys.stdin)
result = count_by_category(data["words"])
print(json.dumps(result, separators=(",", ":"), sort_keys=True))
`,
    },
    testCases: [
      {
        input: '{"words":["a","b","a"]}',
        expectedOutput: '{"a":2,"b":1}',
        isPublic: true,
      },
      { input: '{"words":[]}', expectedOutput: '{}', isPublic: true },
      { input: '{"words":["x"]}', expectedOutput: '{"x":1}', isPublic: true },
      {
        input: '{"words":["b","a","b"]}',
        expectedOutput: '{"a":1,"b":2}',
        isPublic: false,
      },
      {
        input: '{"words":["a","a","a"]}',
        expectedOutput: '{"a":3}',
        isPublic: false,
      },
    ],
  },
  {
    title: 'Exact Average',
    description: `Devuelve el promedio de \`nums\` como entero. Por restriccion, la suma siempre es divisible por el largo.

**Example:**
\\\`\\\`\\\`
Input: {"nums": [2, 4, 6]}
Output: 4
\\\`\\\`\\\`

**Constraints:**
- \`1 <= nums.length <= 10^4\`
- La suma es divisible por el largo`,
    difficulty: 'MEDIUM',
    order: 5,
    hint: 'suma todo con sum() y divide por el largo con // (la restriccion garantiza division exacta).',
    languageName: 'Python',
    timeLimitMs: 5000,
    memoryLimitMb: 256,
    outputLimitBytes: 1048576,
    starterCodeMap: {
      Python: `def exact_average(nums: list[int]) -> int:
    # TODO: devuelve el promedio exacto
    return 0


import json
import sys

data = json.load(sys.stdin)
result = exact_average(data["nums"])
print(json.dumps(result, separators=(",", ":"), sort_keys=True))
`,
    },
    testCases: [
      { input: '{"nums":[2,4,6]}', expectedOutput: '4', isPublic: true },
      { input: '{"nums":[5]}', expectedOutput: '5', isPublic: true },
      { input: '{"nums":[-2,2]}', expectedOutput: '0', isPublic: true },
      {
        input: '{"nums":[10,20,30,40]}',
        expectedOutput: '25',
        isPublic: false,
      },
      { input: '{"nums":[7,7,7]}', expectedOutput: '7', isPublic: false },
    ],
  },
  {
    title: 'Reverse a List',
    description: `Devuelve una copia de \`nums\` en orden inverso, sin modificar la lista original.

**Example:**
\\\`\\\`\\\`
Input: {"nums": [1, 2, 3]}
Output: [3,2,1]
\\\`\\\`\\\`

**Constraints:**
- \`0 <= nums.length <= 10^4\``,
    difficulty: 'MEDIUM',
    order: 6,
    hint: 'El slice [::-1] crea una copia invertida sin mutar la entrada.',
    languageName: 'Python',
    timeLimitMs: 5000,
    memoryLimitMb: 256,
    outputLimitBytes: 1048576,
    starterCodeMap: {
      Python: `def reverse_list(nums: list[int]) -> list[int]:
    # TODO: devuelve la copia invertida
    return []


import json
import sys

data = json.load(sys.stdin)
result = reverse_list(data["nums"])
print(json.dumps(result, separators=(",", ":"), sort_keys=True))
`,
    },
    testCases: [
      { input: '{"nums":[1,2,3]}', expectedOutput: '[3,2,1]', isPublic: true },
      { input: '{"nums":[]}', expectedOutput: '[]', isPublic: true },
      { input: '{"nums":[9]}', expectedOutput: '[9]', isPublic: true },
      {
        input: '{"nums":[-1,0,5]}',
        expectedOutput: '[5,0,-1]',
        isPublic: false,
      },
      { input: '{"nums":[1,1,2]}', expectedOutput: '[2,1,1]', isPublic: false },
    ],
  },
  {
    title: 'Sort Ascending',
    description: `Devuelve \`nums\` ordenado de menor a mayor.

**Example:**
\\\`\\\`\\\`
Input: {"nums": [3, 1, 2]}
Output: [1,2,3]
\\\`\\\`\\\`

**Constraints:**
- \`0 <= nums.length <= 10^4\``,
    difficulty: 'MEDIUM',
    order: 7,
    hint: 'sorted(nums) devuelve una lista nueva ordenada de menor a mayor.',
    languageName: 'Python',
    timeLimitMs: 5000,
    memoryLimitMb: 256,
    outputLimitBytes: 1048576,
    starterCodeMap: {
      Python: `def sort_ascending(nums: list[int]) -> list[int]:
    # TODO: devuelve la lista ordenada
    return []


import json
import sys

data = json.load(sys.stdin)
result = sort_ascending(data["nums"])
print(json.dumps(result, separators=(",", ":"), sort_keys=True))
`,
    },
    testCases: [
      { input: '{"nums":[3,1,2]}', expectedOutput: '[1,2,3]', isPublic: true },
      { input: '{"nums":[]}', expectedOutput: '[]', isPublic: true },
      { input: '{"nums":[5,5,1]}', expectedOutput: '[1,5,5]', isPublic: true },
      {
        input: '{"nums":[-1,-5,0]}',
        expectedOutput: '[-5,-1,0]',
        isPublic: false,
      },
      {
        input: '{"nums":[10,9,100]}',
        expectedOutput: '[9,10,100]',
        isPublic: false,
      },
    ],
  },
  {
    title: 'Product Card',
    description: `Dado un producto con \`name\` y \`price_cents\`, devuelve \`[name, price_cents]\`.

**Example:**
\\\`\\\`\\\`
Input: {"product": {"name": "Pen", "price_cents": 150}}
Output: ["Pen",150]
\\\`\\\`\\\`

**Constraints:**
- \`price_cents >= 0\``,
    difficulty: 'MEDIUM',
    order: 8,
    hint: 'El producto llega como dict: extrae name y price_cents por clave.',
    languageName: 'Python',
    timeLimitMs: 5000,
    memoryLimitMb: 256,
    outputLimitBytes: 1048576,
    starterCodeMap: {
      Python: `def product_card(product: dict) -> list:
    # TODO: devuelve [name, price_cents]
    return []


import json
import sys

data = json.load(sys.stdin)
result = product_card(data["product"])
print(json.dumps(result, separators=(",", ":"), sort_keys=True))
`,
    },
    testCases: [
      {
        input: '{"product":{"name":"Pen","price_cents":150}}',
        expectedOutput: '["Pen",150]',
        isPublic: true,
      },
      {
        input: '{"product":{"name":"Book","price_cents":0}}',
        expectedOutput: '["Book",0]',
        isPublic: true,
      },
      {
        input: '{"product":{"name":"A","price_cents":99}}',
        expectedOutput: '["A",99]',
        isPublic: false,
      },
      {
        input: '{"product":{"name":"Long Name","price_cents":12345}}',
        expectedOutput: '["Long Name",12345]',
        isPublic: false,
      },
    ],
  },
  {
    title: 'Valid Parentheses',
    description: `Devuelve \`true\` si la secuencia de parentesis \`s\` es valida: cada apertura se cierra con su pareja en el orden correcto.

**Example:**
\\\`\\\`\\\`
Input: {"s": "()[]{}"}
Output: true
\\\`\\\`\\\`

**Constraints:**
- \`1 <= s.length <= 10^4\`, solo \`()[]{}\``,
    difficulty: 'ADVANCED',
    order: 2,
    hint: 'Usa una lista como pila: abre con append y cierra comparando con el tope.',
    languageName: 'Python',
    timeLimitMs: 5000,
    memoryLimitMb: 256,
    outputLimitBytes: 1048576,
    starterCodeMap: {
      Python: `def is_valid(s: str) -> bool:
    # TODO: valida los parentesis con una pila
    return False


import json
import sys

data = json.load(sys.stdin)
result = is_valid(data["s"])
print(json.dumps(result, separators=(",", ":"), sort_keys=True))
`,
    },
    testCases: [
      { input: '{"s":"()[]{}"}', expectedOutput: 'true', isPublic: true },
      { input: '{"s":"(]"}', expectedOutput: 'false', isPublic: true },
      { input: '{"s":"()"}', expectedOutput: 'true', isPublic: true },
      { input: '{"s":"([)]"}', expectedOutput: 'false', isPublic: false },
      { input: '{"s":"{"}', expectedOutput: 'false', isPublic: false },
      { input: '{"s":"{[]}"}', expectedOutput: 'true', isPublic: false },
    ],
  },
  {
    title: 'First Repeated',
    description: `Devuelve el primer valor de \`xs\` que aparece por segunda vez, o \`-1\` si no hay repetidos.

**Example:**
\\\`\\\`\\\`
Input: {"xs": [1, 2, 3, 2]}
Output: 2
\\\`\\\`\\\`

**Constraints:**
- \`0 <= xs.length <= 10^4\``,
    difficulty: 'ADVANCED',
    order: 3,
    hint: 'Guarda los vistos en un set; el primero que ya este en el set es la respuesta.',
    languageName: 'Python',
    timeLimitMs: 5000,
    memoryLimitMb: 256,
    outputLimitBytes: 1048576,
    starterCodeMap: {
      Python: `def first_repeated(xs: list[int]) -> int:
    # TODO: primer elemento que se repite o -1
    return -1


import json
import sys

data = json.load(sys.stdin)
result = first_repeated(data["xs"])
print(json.dumps(result, separators=(",", ":"), sort_keys=True))
`,
    },
    testCases: [
      { input: '{"xs":[1,2,3,2]}', expectedOutput: '2', isPublic: true },
      { input: '{"xs":[1,2,3]}', expectedOutput: '-1', isPublic: true },
      { input: '{"xs":[]}', expectedOutput: '-1', isPublic: true },
      { input: '{"xs":[5,5]}', expectedOutput: '5', isPublic: false },
      { input: '{"xs":[1,2,1,2]}', expectedOutput: '1', isPublic: false },
      { input: '{"xs":[8,9,8]}', expectedOutput: '8', isPublic: false },
    ],
  },
  {
    title: 'Most Frequent',
    description: `Devuelve la palabra mas frecuente de \`words\`. En empate gana la que primero alcanzo el conteo maximo.

**Example:**
\\\`\\\`\\\`
Input: {"words": ["a", "b", "b", "a"]}
Output: "b"
\\\`\\\`\\\`

**Constraints:**
- \`1 <= words.length <= 10^4\``,
    difficulty: 'ADVANCED',
    order: 4,
    hint: 'Cuenta con un dict y quedate con el maximo solo si el conteo supera estrictamente al actual.',
    languageName: 'Python',
    timeLimitMs: 5000,
    memoryLimitMb: 256,
    outputLimitBytes: 1048576,
    starterCodeMap: {
      Python: `def most_frequent(words: list[str]) -> str:
    # TODO: palabra mas frecuente (desempate por llegada)
    return ""


import json
import sys

data = json.load(sys.stdin)
result = most_frequent(data["words"])
print(json.dumps(result, separators=(",", ":"), sort_keys=True))
`,
    },
    testCases: [
      {
        input: '{"words":["a","b","b","a"]}',
        expectedOutput: '"b"',
        isPublic: true,
      },
      { input: '{"words":["x"]}', expectedOutput: '"x"', isPublic: true },
      {
        input: '{"words":["a","b","a"]}',
        expectedOutput: '"a"',
        isPublic: true,
      },
      {
        input: '{"words":["b","a","a","b"]}',
        expectedOutput: '"a"',
        isPublic: false,
      },
      {
        input: '{"words":["c","c","b","b","c"]}',
        expectedOutput: '"c"',
        isPublic: false,
      },
    ],
  },
  {
    title: 'Recursive Fibonacci',
    description: `Devuelve el n-esimo numero de Fibonacci (fib(0)=0, fib(1)=1) calculado con recursion.

**Example:**
\\\`\\\`\\\`
Input: {"n": 10}
Output: 55
\\\`\\\`\\\`

**Constraints:**
- \`0 <= n <= 25\``,
    difficulty: 'ADVANCED',
    order: 5,
    hint: 'Caso base n<=1 devuelve n; el resto suma fib(n-1) + fib(n-2).',
    languageName: 'Python',
    timeLimitMs: 5000,
    memoryLimitMb: 256,
    outputLimitBytes: 1048576,
    starterCodeMap: {
      Python: `def fibonacci(n: int) -> int:
    # TODO: fibonacci recursivo
    return 0


import json
import sys

data = json.load(sys.stdin)
result = fibonacci(data["n"])
print(json.dumps(result, separators=(",", ":"), sort_keys=True))
`,
    },
    testCases: [
      { input: '{"n":10}', expectedOutput: '55', isPublic: true },
      { input: '{"n":0}', expectedOutput: '0', isPublic: true },
      { input: '{"n":1}', expectedOutput: '1', isPublic: true },
      { input: '{"n":6}', expectedOutput: '8', isPublic: false },
      { input: '{"n":15}', expectedOutput: '610', isPublic: false },
      { input: '{"n":20}', expectedOutput: '6765', isPublic: false },
    ],
  },
  {
    title: 'Unique in Order',
    description: `Devuelve \`xs\` sin duplicados, conservando el orden de primera aparicion.

**Example:**
\\\`\\\`\\\`
Input: {"xs": [1, 2, 1, 3, 2]}
Output: [1,2,3]
\\\`\\\`\\\`

**Constraints:**
- \`0 <= xs.length <= 10^4\``,
    difficulty: 'ADVANCED',
    order: 6,
    hint: 'dict.fromkeys conserva el orden de primera aparicion y elimina duplicados.',
    languageName: 'Python',
    timeLimitMs: 5000,
    memoryLimitMb: 256,
    outputLimitBytes: 1048576,
    starterCodeMap: {
      Python: `def unique_in_order(xs: list[int]) -> list[int]:
    # TODO: sin duplicados conservando orden
    return []


import json
import sys

data = json.load(sys.stdin)
result = unique_in_order(data["xs"])
print(json.dumps(result, separators=(",", ":"), sort_keys=True))
`,
    },
    testCases: [
      {
        input: '{"xs":[1,2,1,3,2]}',
        expectedOutput: '[1,2,3]',
        isPublic: true,
      },
      { input: '{"xs":[]}', expectedOutput: '[]', isPublic: true },
      { input: '{"xs":[5,5,5]}', expectedOutput: '[5]', isPublic: true },
      { input: '{"xs":[3,1,3,1]}', expectedOutput: '[3,1]', isPublic: false },
      { input: '{"xs":[-1,0,-1]}', expectedOutput: '[-1,0]', isPublic: false },
    ],
  },
  {
    title: 'Shortest Grid Path',
    description: `Dada una grilla donde \`0\` es libre y \`1\` es pared, devuelve la cantidad de movimientos desde la esquina superior izquierda hasta la inferior derecha, o \`-1\` si no hay camino. Empiezas en la primera celda.

**Example:**
\\\`\\\`\\\`
Input: {"grid": [[0,0],[1,0]]}
Output: 2
\\\`\\\`\\\`

**Constraints:**
- Grilla rectangular, \`1 <= filas, columnas <= 50\`
- La salida y la llegada son libres`,
    difficulty: 'HARD',
    order: 2,
    hint: 'BFS con deque: la primera vez que llegas a una celda es por el camino mas corto.',
    languageName: 'Python',
    timeLimitMs: 5000,
    memoryLimitMb: 256,
    outputLimitBytes: 1048576,
    starterCodeMap: {
      Python: `def shortest_grid_path(grid: list[list[int]]) -> int:
    # TODO: BFS hasta la esquina inferior derecha
    return -1


import json
import sys

data = json.load(sys.stdin)
result = shortest_grid_path(data["grid"])
print(json.dumps(result, separators=(",", ":"), sort_keys=True))
`,
    },
    testCases: [
      { input: '{"grid":[[0,0],[1,0]]}', expectedOutput: '2', isPublic: true },
      { input: '{"grid":[[0]]}', expectedOutput: '0', isPublic: true },
      { input: '{"grid":[[0,1],[1,0]]}', expectedOutput: '-1', isPublic: true },
      {
        input: '{"grid":[[0,0,0],[1,1,0],[0,0,0]]}',
        expectedOutput: '4',
        isPublic: false,
      },
      { input: '{"grid":[[0,0],[0,0]]}', expectedOutput: '2', isPublic: false },
      {
        input: '{"grid":[[0,1,0],[0,1,0],[0,0,0]]}',
        expectedOutput: '4',
        isPublic: false,
      },
    ],
  },
  {
    title: 'Lower Bound',
    description: `Dado \`nums\` ordenado ascendente, devuelve el primer indice cuyo valor es >= \`target\`, o el largo de la lista si no existe.

**Example:**
\\\`\\\`\\\`
Input: {"nums": [1, 3, 5, 5, 7], "target": 5}
Output: 2
\\\`\\\`\\\`

**Constraints:**
- \`0 <= nums.length <= 10^4\`, ordenado ascendente`,
    difficulty: 'HARD',
    order: 3,
    hint: 'bisect_left de bisect devuelve justo el primer indice >= target (o el largo).',
    languageName: 'Python',
    timeLimitMs: 5000,
    memoryLimitMb: 256,
    outputLimitBytes: 1048576,
    starterCodeMap: {
      Python: `def lower_bound(nums: list[int], target: int) -> int:
    # TODO: primer indice con valor >= target
    return 0


import json
import sys

data = json.load(sys.stdin)
result = lower_bound(data["nums"], data["target"])
print(json.dumps(result, separators=(",", ":"), sort_keys=True))
`,
    },
    testCases: [
      {
        input: '{"nums":[1,3,5,5,7],"target":5}',
        expectedOutput: '2',
        isPublic: true,
      },
      { input: '{"nums":[],"target":1}', expectedOutput: '0', isPublic: true },
      {
        input: '{"nums":[1,2],"target":9}',
        expectedOutput: '2',
        isPublic: true,
      },
      {
        input: '{"nums":[1,2],"target":0}',
        expectedOutput: '0',
        isPublic: false,
      },
      {
        input: '{"nums":[4,4,4],"target":4}',
        expectedOutput: '0',
        isPublic: false,
      },
      {
        input: '{"nums":[1,3],"target":2}',
        expectedOutput: '1',
        isPublic: false,
      },
    ],
  },
  {
    title: 'Category Report',
    description: `Dado un item por venta con \`category\` y \`cents\`, devuelve pares \`[categoria, total]\` ordenados por total descendente y, en empate, por categoria ascendente.

**Example:**
\\\`\\\`\\\`
Input: {"items": [{"category": "food", "cents": 100}, {"category": "books", "cents": 50}, {"category": "food", "cents": 25}]}
Output: [["food",125],["books",50]]
\\\`\\\`\\\`

**Constraints:**
- \`0 <= items.length <= 10^4\`, \`cents >= 0\``,
    difficulty: 'HARD',
    order: 4,
    hint: 'Suma centavos por categoria y ordena por total descendente y categoria ascendente.',
    languageName: 'Python',
    timeLimitMs: 5000,
    memoryLimitMb: 256,
    outputLimitBytes: 1048576,
    starterCodeMap: {
      Python: `def category_report(items: list[dict]) -> list[list]:
    # TODO: totales por categoria ordenados
    return []


import json
import sys

data = json.load(sys.stdin)
result = category_report(data["items"])
print(json.dumps(result, separators=(",", ":"), sort_keys=True))
`,
    },
    testCases: [
      {
        input:
          '{"items":[{"category":"food","cents":100},{"category":"books","cents":50},{"category":"food","cents":25}]}',
        expectedOutput: '[["food",125],["books",50]]',
        isPublic: true,
      },
      { input: '{"items":[]}', expectedOutput: '[]', isPublic: true },
      {
        input:
          '{"items":[{"category":"b","cents":10},{"category":"a","cents":10}]}',
        expectedOutput: '[["a",10],["b",10]]',
        isPublic: true,
      },
      {
        input:
          '{"items":[{"category":"x","cents":5},{"category":"x","cents":5},{"category":"y","cents":20}]}',
        expectedOutput: '[["y",20],["x",10]]',
        isPublic: false,
      },
      {
        input: '{"items":[{"category":"a","cents":0}]}',
        expectedOutput: '[["a",0]]',
        isPublic: false,
      },
    ],
  },
  {
    title: 'Bounded Cache',
    description: `Simula una cache LRU de \`capacity\` con comandos \`put clave valor\` y \`get clave\`. Devuelve la lista de resultados de los \`get\` (valor, o \`-1\` si no esta). Al superar la capacidad se expulsa la menos usada recientemente.

**Example:**
\\\`\\\`\\\`
Input: {"capacity": 2, "commands": ["put a 1", "get a", "put b 2", "put c 3", "get a", "get c"]}
Output: [1,-1,3]
\\\`\\\`\\\`

**Constraints:**
- \`1 <= capacity <= 1000\`
- Claves y valores son tokens sin espacios`,
    difficulty: 'HARD',
    order: 5,
    hint: 'OrderedDict mueve la clave al final al usarla; al pasar el limite, expulsa la primera con popitem(last=False).',
    languageName: 'Python',
    timeLimitMs: 5000,
    memoryLimitMb: 256,
    outputLimitBytes: 1048576,
    starterCodeMap: {
      Python: `def bounded_cache(capacity: int, commands: list[str]) -> list[int]:
    # TODO: simula la LRU y devuelve los get
    return []


import json
import sys

data = json.load(sys.stdin)
result = bounded_cache(data["capacity"], data["commands"])
print(json.dumps(result, separators=(",", ":"), sort_keys=True))
`,
    },
    testCases: [
      {
        input:
          '{"capacity":2,"commands":["put a 1","get a","put b 2","put c 3","get a","get c"]}',
        expectedOutput: '[1,-1,3]',
        isPublic: true,
      },
      {
        input: '{"capacity":2,"commands":["get x"]}',
        expectedOutput: '[-1]',
        isPublic: true,
      },
      {
        input:
          '{"capacity":3,"commands":["put a 1","put b 2","get a","put c 3","put d 4","get b","get a"]}',
        expectedOutput: '[1,-1,1]',
        isPublic: true,
      },
      {
        input: '{"capacity":1,"commands":["put a 1","put a 2","get a"]}',
        expectedOutput: '[2]',
        isPublic: false,
      },
      {
        input:
          '{"capacity":2,"commands":["put a 10","put b 20","get a","get b","put c 30","get a"]}',
        expectedOutput: '[10,20,-1]',
        isPublic: false,
      },
    ],
  },
  {
    title: 'Evaluate Expression',
    description: `Evalua una expresion aritmetica entera con \`+\`, \`-\`, \`*\`, parentesis y espacios, respetando precedencia y asociatividad izquierda. No uses \`eval\` ni \`ast\`.

**Example:**
\\\`\\\`\\\`
Input: {"expr": "2 + 3 * 4"}
Output: 14
\\\`\\\`\\\`

**Constraints:**
- Largo <= 500, enteros no negativos en la entrada
- Expresion sintacticamente valida; puede haber menos unarios tras \`(\` o al inicio`,
    difficulty: 'EXPERT',
    order: 2,
    hint: 'Tokeniza y aplica precedencia: primero *, despues + y -, con parentesis recursivos. Prohibido eval().',
    languageName: 'Python',
    timeLimitMs: 5000,
    memoryLimitMb: 256,
    outputLimitBytes: 1048576,
    starterCodeMap: {
      Python: `def evaluate(expr: str) -> int:
    # TODO: evalua la expresion sin eval()
    return 0


import json
import sys

data = json.load(sys.stdin)
result = evaluate(data["expr"])
print(json.dumps(result, separators=(",", ":"), sort_keys=True))
`,
    },
    testCases: [
      { input: '{"expr":"2 + 3 * 4"}', expectedOutput: '14', isPublic: true },
      { input: '{"expr":"(2 + 3) * 4"}', expectedOutput: '20', isPublic: true },
      { input: '{"expr":"10 - 2 - 3"}', expectedOutput: '5', isPublic: true },
      { input: '{"expr":"-5 + 3"}', expectedOutput: '-2', isPublic: false },
      {
        input: '{"expr":"2 * (3 + 4) - 5"}',
        expectedOutput: '9',
        isPublic: false,
      },
      { input: '{"expr":"100"}', expectedOutput: '100', isPublic: false },
      { input: '{"expr":"7 - 10"}', expectedOutput: '-3', isPublic: false },
    ],
  },
  {
    title: 'Command Inventory',
    description: `Procesa comandos \`add <item> <qty>\` y \`sell <item> <qty>\` sobre un inventario. Devuelve por comando \`"ok"\` o \`"error"\`: vender mas de lo que hay (o de un item inexistente) es error y no modifica el stock.

**Example:**
\\\`\\\`\\\`
Input: {"commands": ["add pen 3", "sell pen 2", "sell pen 5"]}
Output: ["ok","ok","error"]
\\\`\\\`\\\`

**Constraints:**
- \`0 <= commands.length <= 10^4\`, \`qty >= 0\``,
    difficulty: 'EXPERT',
    order: 3,
    hint: 'Mantiene el stock en un dict; vender sin stock suficiente es error y no cambia nada.',
    languageName: 'Python',
    timeLimitMs: 5000,
    memoryLimitMb: 256,
    outputLimitBytes: 1048576,
    starterCodeMap: {
      Python: `def command_inventory(commands: list[str]) -> list[str]:
    # TODO: procesa add/sell con invariante de stock
    return []


import json
import sys

data = json.load(sys.stdin)
result = command_inventory(data["commands"])
print(json.dumps(result, separators=(",", ":"), sort_keys=True))
`,
    },
    testCases: [
      {
        input: '{"commands":["add pen 3","sell pen 2","sell pen 5"]}',
        expectedOutput: '["ok","ok","error"]',
        isPublic: true,
      },
      { input: '{"commands":[]}', expectedOutput: '[]', isPublic: true },
      {
        input: '{"commands":["sell x 1"]}',
        expectedOutput: '["error"]',
        isPublic: true,
      },
      {
        input: '{"commands":["add a 2","sell a 2","sell a 1"]}',
        expectedOutput: '["ok","ok","error"]',
        isPublic: false,
      },
      {
        input: '{"commands":["add a 0","add b 4","sell b 4"]}',
        expectedOutput: '["ok","ok","ok"]',
        isPublic: false,
      },
      {
        input: '{"commands":["add a 5","add a 5","sell a 10"]}',
        expectedOutput: '["ok","ok","ok"]',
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

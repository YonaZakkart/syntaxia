export const en = {
  common: {
    localBeta: 'Local Beta',
    workspace: 'Workspace',
  },
  landing: {
    navFeatures: 'Features',
    navHowItWorks: 'How it works',
    navGithub: 'GitHub',
    heroBadge: 'Local Beta · Runs on your machine',
    heroTitleA: 'Practice code.',
    heroTitleB: 'Ship confidence.',
    heroSubtitle:
      'Syntaxia is a local-first coding practice app with a real online judge. Write a solution, run it against public tests and submit it to a secure sandbox that grades every case.',
    heroPrimaryCta: 'Open the workspace',
    heroSecondaryCta: 'View the source',
    statLanguages: 'Languages',
    statFeedback: 'Feedback',
    statFeedbackValue: 'Per test',
    statSandbox: 'Sandbox',
    statSandboxValue: 'Isolated',
    featuresEyebrow: 'Features',
    featuresTitle: 'Everything you need to grow as a developer',
    featuresSubtitle:
      'A judge that behaves like the real thing, feedback you can act on and a workflow that keeps you moving.',
    features: [
      {
        title: 'Sandboxed execution',
        description:
          'Every solution runs in a disposable Docker container with no network, capped CPU, memory and output.',
      },
      {
        title: 'Run before you submit',
        description:
          'Try your code against the public tests, get per-test feedback and keep your submission history clean.',
      },
      {
        title: 'Progress you can see',
        description:
          'Submissions are graded per test case, so you always know what passed, what failed and how long it took.',
      },
      {
        title: '100% local',
        description:
          'One command on your machine: your database, your submissions, no account and nothing leaves your computer.',
      },
    ],
    stepsEyebrow: 'How it works',
    stepsTitle: 'From idea to accepted in three steps',
    stepsSubtitle:
      'One command starts everything locally. Open a challenge, write code and let the judge do the rest.',
    steps: [
      {
        title: 'Pick a challenge',
        description:
          'Browse challenges by language and level, from warm-ups to interview classics.',
      },
      {
        title: 'Write and run',
        description:
          'Edit your solution, execute it against public tests and iterate until the feedback is green.',
      },
      {
        title: 'Submit for grading',
        description:
          'Send the final version to the judge and get a detailed report for every test case, including hidden ones.',
      },
    ],
    footer: 'Syntaxia — YonaZakkart',
    languageLabel: 'Language',
  },
};

export type Messages = typeof en;

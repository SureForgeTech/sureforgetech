export const products = [
  {
    name: 'SureForge Agent',
    slug: 'sureforge',
    category: 'Agent development',
    status: 'Public preview',
    description: 'A command-line tool for Apple silicon Macs. Say what you want changed. The Claude Code or Codex you already have writes it, your check runs, and a second AI session reviews it before a pull request opens. You decide what gets merged.',
    platforms: 'macOS 13.5+ (Apple silicon)',
    link: 'https://sureforgetech.com/products/sureforge/',
    faqs: [
      {
        question: 'Does SureForge Agent merge code automatically?',
        answer: 'No. SureForge Agent plans the change, runs your check, asks a second AI session for a review and opens a pull request. A person decides what gets merged.',
      },
      {
        question: 'Does SureForge Agent require a hosted service?',
        answer: 'There is no SureForgeTech service to sign up for. SureForge Agent runs on your Mac and uses your own Claude Code or Codex, which send your request and what they read to their providers.',
      },
      {
        question: 'How do I install SureForge Agent?',
        answer: 'Install the public preview with Homebrew from the SureForgeTech tap. It needs an Apple silicon Mac with macOS 13.5 or later. The package is unsigned and there is no sandbox: the AI tools run as you. There is no public Linux package.',
      },
    ],
  },
  {
    name: 'SureForge Studio',
    slug: 'studio',
    category: 'Agent development',
    status: 'Early development',
    description: 'A standalone workstation for coordinating coding-agent sessions across multiple repositories, with a separate Git working copy for each task, edit approval, execution history, audit trails, stop and resume, and an exportable work record for each task. Sandboxed and Isolated execution are forthcoming. Isolated execution is designed for disconnected environments. Agent-to-agent handoff and optional SureForge Agent integration are also planned.',
    platforms: 'Desktop workstation',
    link: 'https://sureforgetech.com/products/studio/',
    faqs: [
      {
        question: 'How does SureForge Studio isolate tasks across repositories?',
        answer: 'Each task runs in a separate Git working copy with edit approval, execution history, audit trails, stop and resume, and an exportable work record.',
      },
      {
        question: 'Are Sandboxed and Isolated execution available today?',
        answer: 'No. SureForge Studio is in early development, and Sandboxed and Isolated execution modes are forthcoming.',
      },
    ],
  },
  {
    name: 'SureForge Policy',
    slug: 'policyforge',
    category: 'Compliance automation',
    status: 'Proprietary',
    description: 'A security and compliance automation platform for cloud and AWS GovCloud that aggregates evidence from existing security tools, evaluates controls, and prepares findings, system security plans, OSCAL 1.1.3 exports, and RMF assessment packages. It can import SureForge Agent run reports and delivery journals as evidence, recorded as operator diagnostics rather than signed attestations.',
    platforms: 'Web · CLI · Docker · AWS ECS Fargate · Azure Container Apps · Google Cloud Run',
    link: 'https://sureforgetech.com/products/policyforge/',
    sourceRepo: 'https://github.com/SureForgeTech/sureforge-policy-public',
    sourceLabel: 'Public architecture & demo repo',
    faqs: [
      {
        question: 'Where can SureForge Policy run?',
        answer: 'SureForge Policy runs in your own environment, including cloud and AWS GovCloud, on Docker, AWS ECS Fargate, Azure Container Apps, or Google Cloud Run. It is designed to run in disconnected networks with self-hosted models.',
      },
      {
        question: 'How is AI governed inside SureForge Policy?',
        answer: 'AI-drafted SSP narratives, continuous-monitoring narratives and questionnaire answers list their source records. Drafts are not applied until a person chooses to use them, and AI use is recorded in an audit log. AI can be locked to FedRAMP-authorized providers such as AWS Bedrock in GovCloud or to self-hosted models.',
      },
      {
        question: 'What compliance export formats does SureForge Policy support?',
        answer: 'SureForge Policy exports OSCAL 1.1.3, CSV, and eMASS-format files that you import into eMASS yourself. It also prepares findings, system security plans, and RMF assessment packages.',
      },
    ],
  },
  {
    name: 'SureForge Gateway',
    slug: 'gateway',
    category: 'Local AI for government contractors',
    status: 'Forthcoming pilot. Targeting early 2027, subject to change.',
    description: 'SureForge Gateway is a forthcoming pilot for government contractors. Run a local AI model on-site or in a disconnected setting, in an environment you own.',
    platforms: 'Customer-owned environment',
    link: 'https://sureforgetech.com/products/gateway/',
    iconSrc: '/brand/gateway.png',
    pilot: {
      details: [
        'The pilot starts local. Track token use and set limits by user and by contract. A contract is the government contract or task order funding the work.',
        'Each contract can set separate rules for which models are approved, where prompts can go, and where logs, backups, and exports can go.',
        'We plan to offer setup and customization services for connecting to your company’s sign-in system, mapping usage to contracts and contract line items for accounting, and fitting the deployment within your existing security boundaries.',
      ],
      inquiry: 'mailto:alan@sureforgetech.com?subject=SureForge%20Gateway%20pilot',
    },
    faqs: [
      {
        question: 'When is the SureForge Gateway pilot targeted?',
        answer: 'The pilot is targeted for early 2027, subject to change. It is not publicly downloadable yet.',
      },
      {
        question: 'Can different contracts enforce different AI routing rules?',
        answer: 'Yes. Each government contract or task order can set separate rules for approved models, prompt destinations, token limits, and where logs, backups, and exports are stored.',
      },
    ],
  },
  {
    name: 'SureForge Trellis',
    slug: 'trellisforge',
    category: 'Planning and workflow',
    status: 'Product information in development',
    description: 'An Atlassian Forge app for Jira Cloud that organizes work as an editable hierarchy, with saved views, inline editing, planning timelines, charts, imports and exports, personal work views, and optional time and planning modules. It works through each person\'s own Jira permissions, with a few documented exceptions for time approval and scheduled jobs.',
    platforms: 'Jira Cloud',
    link: 'https://sureforgetech.com/products/trellisforge/',
    faqs: [
      {
        question: 'How does SureForge Trellis handle Jira permissions?',
        answer: 'SureForge Trellis works through each user\'s own Jira permissions, with a small set of documented exceptions for time approval and scheduled jobs.',
      },
      {
        question: 'What platform does SureForge Trellis run on?',
        answer: 'SureForge Trellis is an Atlassian Forge app built for Jira Cloud.',
      },
    ],
  },
  {
    name: 'SureForge Capture (BugNarrator)',
    slug: 'bugnarrator',
    category: 'Testing and feedback',
    status: 'Apache-2.0 · Free',
    description: 'A local-first macOS menu bar app for narrated software testing. It creates searchable transcripts with screenshot timeline markers, helps extract multiple bugs from a recording session, supports optional local transcription and bring-your-own AI providers, and exports results.',
    platforms: 'macOS 14+ (Apple silicon)',
    link: 'https://sureforgetech.com/products/bugnarrator/',
    sourceRepo: 'https://github.com/SureForgeTech/sureforge-capture',
    sourceLabel: 'Source on GitHub',
    faqs: [
      {
        question: 'Is SureForge Capture free and open source?',
        answer: 'Yes. SureForge Capture (BugNarrator) is free and licensed under Apache-2.0, with source code and releases published on GitHub.',
      },
      {
        question: 'Can SureForge Capture run transcription locally?',
        answer: 'Yes. It is local-first, runs on Apple silicon Macs with macOS 14 or later, and supports optional local transcription as well as bring-your-own AI providers.',
      },
    ],
  },
  {
    name: 'SureForge Terminal',
    slug: 'terminal-workspace',
    category: 'Developer productivity',
    status: 'Apache-2.0 · Free',
    description: 'A native macOS SSH client with host management, SFTP transfers, SSH keys, known-host trust checks, command snippets, and port forwarding. It is signed and notarized and keeps your data in a local-first vault on your Mac.',
    platforms: 'macOS 13+ (Apple silicon)',
    link: 'https://sureforgetech.com/products/terminal-workspace/',
    sourceRepo: 'https://github.com/SureForgeTech/sureforge-terminal',
    sourceLabel: 'Source on GitHub',
    faqs: [
      {
        question: 'Where does SureForge Terminal store SSH hosts and workspace data?',
        answer: 'SureForge Terminal keeps your hosts, snippets, and workspace data in a local-first vault on your Mac.',
      },
      {
        question: 'How is SureForge Terminal distributed?',
        answer: 'It is open source under Apache-2.0, signed and notarized for Apple silicon Macs with macOS 13 or later, and available on GitHub and via the SureForgeTech Homebrew tap.',
      },
    ],
  },
  {
    name: 'SureForge FM Data API',
    slug: 'sureforge-fm-data-api',
    category: 'Developer productivity',
    status: 'Apache-2.0 · Free and open source',
    description: 'Put FileMaker forms and records online from VS Code. Connect to FileMaker Server, choose one of twelve templates and publish a web portal to your own server. You can also find, edit and export records, track layout changes and generate TypeScript code.',
    platforms: 'Visual Studio Code',
    link: 'https://sureforgetech.com/products/sureforge-fm-data-api/',
    sourceRepo: 'https://github.com/SureForgeTech/sureforge-fm-data-api',
    sourceLabel: 'Source on GitHub',
    store: { label: 'VS Code Marketplace', href: 'https://marketplace.visualstudio.com/items?itemName=SureForgeTech.filemaker-data-api-tools' },
    faqs: [
      {
        question: 'Where can I install SureForge FM Data API?',
        answer: 'You can install it from the Visual Studio Code Marketplace or inspect the Apache-2.0 source code on GitHub.',
      },
    ],
  },
  {
    name: 'SureForge FM Snippets',
    slug: 'sureforge-fm-alfred',
    category: 'Developer productivity',
    status: 'Apache-2.0 · Free',
    description: 'A collection of FileMaker development productivity snippets for Alfred on macOS, including short triggers such as ;fmlet, ;fmcase, ;fmjsonsetelement, and ;fmsql. Requires Alfred Powerpack. This is an unofficial community tool and is not affiliated with Claris or FileMaker.',
    platforms: 'Alfred · macOS',
    link: 'https://sureforgetech.com/products/sureforge-fm-alfred/',
    sourceRepo: 'https://github.com/ABD-Enterprises/sureforge-fm-snippets',
    sourceLabel: 'Source on GitHub',
    faqs: [
      {
        question: 'What is required to use SureForge FM Snippets?',
        answer: 'It requires Alfred with Powerpack on macOS. It is an unofficial Apache-2.0 community tool and is not affiliated with Claris or FileMaker.',
      },
    ],
  },
  {
    name: 'SureForge Flow',
    slug: 'flowforge',
    category: 'Application platform',
    status: 'In development',
    description: 'A platform for building and running multi-tenant applications, with control and runtime planes, a tenant directory, application metadata, deployment management, and SSO support. AI mode and optional PostgreSQL persistence are part of the design; durable audit logging and attachment storage remain in progress. Templates for HIPAA-sensitive applications apply stricter defaults; this is not a compliance certification.',
    platforms: 'Deployable server software',
    link: 'https://sureforgetech.com/products/flowforge/',
    faqs: [
      {
        question: 'Is SureForge Flow HIPAA certified?',
        answer: 'No. Templates for HIPAA-sensitive applications apply stricter technical defaults, but that is not a compliance certification.',
      },
      {
        question: 'What is the current availability of SureForge Flow?',
        answer: 'SureForge Flow is in development and is not publicly downloadable yet.',
      },
    ],
  },
];

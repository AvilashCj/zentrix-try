import { Product } from '../types/store';

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod-d2c-launch-kit',
    name: 'AI D2C Launch Kit PRO',
    category: 'Marketing & Launch',
    badge: '🔥 Best Seller',
    shortDescription: 'Multi-agent engine transforming simple founder intake forms into a complete market-ready launch asset folder in Google Drive.',
    fullDescription: 'An enterprise-grade, multi-agent coordination system that automates the entire product launch cycle. Utilizing four collaborative AI agents (Market Researcher, Copywriter, Graphic Designer, and Quality Inspector), it takes a simple intake form and produces comprehensive, high-converting launch kits in under 3 minutes.',
    originalPriceINR: 39999,
    salePriceINR: 24999,
    originalPriceUSD: 599,
    salePriceUSD: 349,
    discountPercentage: 38,
    rating: 4.95,
    businessCount: 340,
    features: [
      'Multi-agent collaborative research & content writing engine',
      'Over 60 high-converting launch assets produced in parallel',
      'Branded design elements and custom structured visuals',
      'Automatic folder hierarchy & organization in Google Drive',
      'Automated Quality Assurance validation agent checks',
      'Polished Executive Summary email delivery'
    ],
    problemsSolved: [
      'Weeks spent manually researching competitor messaging strategies',
      'High copywriter costs for product descriptions and email campaigns',
      'Scattered media folders and unorganized digital launch assets',
      'Delayed launches due to friction in cross-team handoffs'
    ],
    benefits: [
      'Save 80+ hours of setup time per launch',
      'Zero manual copywriting and editing bottlenecks',
      'Ensure 100% brand tone and compliance across 60+ assets',
      'Instant cloud deployment with standard n8n and Make frameworks'
    ],
    industries: ['D2C Brands', 'E-commerce', 'Startup Founders', 'Digital Agencies'],
    setupProcess: [
      'Import the provided JSON blueprint into your n8n or Make instance',
      'Connect your Google Drive and Gemini API credentials',
      'Customize the intake form styling if desired',
      'Trigger the workflow and receive your first complete launch kit'
    ],
    faqs: [
      {
        question: 'Which platforms does this workflow run on?',
        answer: 'This system is pre-configured for n8n (Community & Cloud) and can be easily adapted to Make or custom Node.js runtimes.'
      },
      {
        question: 'Can I customize the brand voice of the copywriter agent?',
        answer: 'Yes, the system includes a global system prompt file where you can define your brand archetype, voice, and stylistic rules.'
      }
    ],
    testimonials: [
      {
        name: 'Siddharth Mehta',
        role: 'Founder',
        company: 'VedicGlow D2C',
        content: 'This kit saved us thousands of dollars in agency fees and let us launch our skincare line 3 weeks ahead of schedule. The Google Drive file generation is beautifully organized.',
        rating: 5
      }
    ],
    installationGuide: '1. Download the ZIP file.\n2. Extract and open the "n8n_D2C_Launch_Kit.json" file.\n3. Create a new workflow in n8n and select "Import from File".\n4. Setup Google OAuth credentials in n8n for Drive storage.\n5. Fill out the "variables" block with your Gemini API Key.\n6. Run the trigger to test!',
    supportInfo: 'Includes 12 months of standard email support (support@zentrix.ai). Premium 1-on-1 setup support can be purchased separately.',
    licenseInfo: 'Commercial use license included. You can use this for unlimited brand launches within your company or on behalf of clients.',
    whatsIncluded: [
      'n8n Workflow JSON Blueprint',
      'Google Form / Typeform intake template',
      'Comprehensive system prompt prompt templates',
      'Google Docs template library configuration',
      'Step-by-step video installation tutorial'
    ],
    versionHistory: [
      { version: 'v1.4.0', date: '2026-06-12', changes: ['Added support for Gemini Pro model', 'Optimized file uploading speed by 40%'] },
      { version: 'v1.0.0', date: '2026-01-10', changes: ['Initial system release'] }
    ],
    systemRequirements: ['n8n v1.0+ or Make account', 'Google Drive account', 'Gemini API Key'],
    demoVideoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    workflowSteps: [
      { title: 'Intake Submission', desc: 'Founder submits D2C product specifications through a simple client form.' },
      { title: 'Multi-Agent Research', desc: 'Research agent analyzes competitors, target audience, and positioning angles.' },
      { title: 'Creative Production', desc: 'Copywriter and designer agents generate ads, product copy, and structural media layouts.' },
      { title: 'QA & Sync', desc: 'QA agent verifies quality; documents are neatly saved to Google Drive folders and emailed.' }
    ],
    architectureNodes: [
      { label: 'Intake Hook', type: 'Trigger' },
      { label: 'Agent Coordinator', type: 'Router' },
      { label: 'Market Research AI', type: 'Agent' },
      { label: 'Copywriting AI', type: 'Agent' },
      { label: 'Creative Builder', type: 'Agent' },
      { label: 'QA Validator AI', type: 'Validator' },
      { label: 'Google Drive API', type: 'Storage' }
    ],
    isEnabled: true
  },
  {
    id: 'prod-real-estate',
    name: 'AI Real Estate Marketing Kit',
    category: 'Marketing & Launch',
    badge: '⭐ Popular',
    shortDescription: 'Automatically converts one property listing into a complete marketing campaign including copy, brochures, visuals, and reports.',
    fullDescription: 'Empower real estate teams to generate high-quality marketing materials instantly. This pipeline ingests property details (address, photos, pricing) and automatically produces professional MLS listings, luxury copy, printable flyer PDFs, social media carousel copy, and emails daily status reports to property owners.',
    originalPriceINR: 29999,
    salePriceINR: 19999,
    originalPriceUSD: 449,
    salePriceUSD: 299,
    discountPercentage: 33,
    rating: 4.92,
    businessCount: 185,
    features: [
      'Instant luxury MLS listing copy generator',
      'Social media graphics & carousel content formats',
      'Structured high-resolution flyer PDF generator',
      'Automatic logging and tracking in Google Sheets',
      'Owner report scheduler with premium delivery template'
    ],
    problemsSolved: [
      'Hours wasted writing repetitive property listings',
      'Inconsistent design layouts across printable brochures',
      'Difficulty keeping property owners updated with performance data'
    ],
    benefits: [
      'Turn property listings into active campaigns in 90 seconds',
      'Stand out from competitors with elite property narratives',
      'Improve owner satisfaction with automated beautiful summaries'
    ],
    industries: ['Real Estate Brokerages', 'Property Managers', 'Independent Agents'],
    setupProcess: [
      'Upload the workflow to n8n',
      'Sync your Google Slides/Docs template for PDFs',
      'Connect your CRM or lead sheets'
    ],
    faqs: [
      {
        question: 'Can I connect this to custom CRM software like Salesforce or Hubspot?',
        answer: 'Yes, this system is built modularly with clean endpoints to easily plug into Hubspot, Salesforce, or local CRM tools.'
      }
    ],
    testimonials: [
      {
        name: 'Sarah Collins',
        role: 'Managing Partner',
        company: 'Elite Realty',
        content: 'This has transformed our listings process. Every agent can now prepare high-end brochures and listing sheets in seconds.',
        rating: 5
      }
    ],
    installationGuide: 'Import the JSON file, connect your Google Drive and slides accounts, configure the templates with your brokerage logo, and execute.',
    supportInfo: 'Includes setup guides, video tutorials, and dedicated support desk response within 24 hours.',
    licenseInfo: 'Unlimited internal use per brokerage branch.',
    whatsIncluded: ['Workflow Blueprint', 'Brochure Templates (Google Slides)', 'Social copy prompts', 'Owner reporting templates'],
    versionHistory: [{ version: 'v1.1.0', date: '2026-05-01', changes: ['Optimized brochure layout engine', 'Added Instagram story templates'] }],
    systemRequirements: ['n8n or Make', 'Google Workspace', 'Gemini API Key'],
    workflowSteps: [
      { title: 'Listing Input', desc: 'Input property details via form or database CRM' },
      { title: 'Narrative Generation', desc: 'AI constructs premium marketing headlines, listing stories, and captions' },
      { title: 'Brochure Synthesis', desc: 'Fills brochure slides templates with listing photos and text' },
      { title: 'Delivery & Log', desc: 'Saves files to property folder and logs to master directory sheet' }
    ],
    architectureNodes: [
      { label: 'Property Input', type: 'Trigger' },
      { label: 'Copy Generator AI', type: 'Agent' },
      { label: 'PDF Brochure Builder', type: 'Processor' },
      { label: 'Google Drive Sync', type: 'Storage' },
      { label: 'Email Outbox', type: 'Action' }
    ],
    isEnabled: true
  },
  {
    id: 'prod-client-onboarding',
    name: 'AI Client Onboarding System',
    category: 'Operations & Finance',
    badge: '💼 Business Ready',
    shortDescription: 'Multi-stage client onboarding pipeline that structures projects, schedules milestones, and updates stakeholders.',
    fullDescription: 'A flawless corporate integration. It automatically handles the client journey from closed-won contract to project launch: sets up Slack channels, provisions Client Portal dashboards, generates personalized project plans from company SOPs, drafts initial kickoff emails, and handles automated post-kickoff check-ins.',
    originalPriceINR: 24999,
    salePriceINR: 17999,
    originalPriceUSD: 349,
    salePriceUSD: 249,
    discountPercentage: 28,
    rating: 4.90,
    businessCount: 210,
    features: [
      'Automated Slack/Teams workspace provisioning',
      'Client portal setup & permission structures',
      'Project milestone creator mapped to custom SOPs',
      'Kickoff email suite with personalized business intelligence',
      'Weekly client progress synthesizer and updater'
    ],
    problemsSolved: [
      'Sloppy handoffs between sales and delivery teams',
      'Client anxiety due to slow kickoff and communication gaps',
      'Manual task creation in tools like ClickUp, Asana, or Notion'
    ],
    benefits: [
      'Reduce client churn rate in critical first 30 days',
      'Save onboarding operational costs by 70%',
      'Deliver consistent world-class client experiences automatically'
    ],
    industries: ['SaaS Companies', 'Marketing Agencies', 'Consultancies', 'Professional Services'],
    setupProcess: [
      'Connect contract signer (Stripe, PandaDoc, DocuSign, Hubspot)',
      'Map your ClickUp, Asana, or Notion templates',
      'Activate the welcome automation stream'
    ],
    faqs: [
      {
        question: 'Does this support Notion databases?',
        answer: 'Absolutely. We include standard templates for Notion project boards, client wikis, and roadmap dashboards.'
      }
    ],
    testimonials: [
      {
        name: 'David Vance',
        role: 'COO',
        company: 'Pulse Scale Agency',
        content: 'Onboarding clients now takes 0 minutes of manual labor. Our clients are greeted within 5 minutes of signing with a tailored dashboard.',
        rating: 5
      }
    ],
    installationGuide: 'Follow the ClickUp integration guide included. Simply map client metadata fields to your project board.',
    supportInfo: 'Email support with optional implementation consulting.',
    licenseInfo: 'Single company license with commercial rights.',
    whatsIncluded: ['Workflow blueprints (n8n/Make)', 'Notion Workspace Templates', 'Email Sequence Swipe files', 'Onboarding SOP matrix'],
    versionHistory: [{ version: 'v1.0.0', date: '2026-02-15', changes: ['Initial rollout'] }],
    systemRequirements: ['n8n, Make, or Zapier', 'Notion/ClickUp/Asana', 'Slack/Teams', 'Gemini API Key'],
    workflowSteps: [
      { title: 'Contract Signed', desc: 'Trigger is activated when contract is marked won in CRM or document tool' },
      { title: 'Space Provisioning', desc: 'Creates client-dedicated folders, Notion portals, and Slack channels' },
      { title: 'Project Scoping AI', desc: 'Analyzes contract deliverables and outputs tailored task milestones' },
      { title: 'Stakeholder Welcome', desc: 'Sends kickoff emails, dashboard invites, and calendars kickoff meeting' }
    ],
    architectureNodes: [
      { label: 'Contract Won Hook', type: 'Trigger' },
      { label: 'Notion API Portal', type: 'Action' },
      { label: 'Slack API Channel', type: 'Action' },
      { label: 'AI Project Generator', type: 'Agent' },
      { label: 'Gmail Send Out', type: 'Action' }
    ],
    isEnabled: true
  },
  {
    id: 'prod-lead-gen-machine',
    name: 'AI Lead Gen Machine',
    category: 'Sales & Lead Gen',
    badge: '🔥 Most Popular',
    shortDescription: 'Reply-aware cold outreach machine that personalizes campaigns, manages touchpoints, and pauses instantly on reply.',
    fullDescription: 'The ultimate automated B2B sales development engine. It automatically researches prospect LinkedIn profiles, crafts deep-hyper-personalized cold emails based on company news, queues up multi-channel touchpoints, reads replies, categorizes intent, and stops sequences the moment a reply is detected to ensure authentic, high-quality human takeover.',
    originalPriceINR: 39999,
    salePriceINR: 24999,
    originalPriceUSD: 599,
    salePriceUSD: 349,
    discountPercentage: 41,
    rating: 4.96,
    businessCount: 512,
    features: [
      'Advanced LinkedIn and company web scraping agents',
      'Hyper-personalized B2B cold email generator',
      'Reply-detector and automated follow-up processor',
      'Smart lead categorization (Interested, Referral, No)',
      'CRM logging and Slack alert notifications'
    ],
    problemsSolved: [
      'Low open and click-through rates on generic templates',
      'Hours spent manually writing customized email opening lines',
      'Accidentally following up with prospects who already replied'
    ],
    benefits: [
      'Boost email response rates by 3x to 5x',
      'Maintain premium inbox reputation with spaced AI sending patterns',
      'Book warm meetings on complete autopilot'
    ],
    industries: ['B2B Sales Teams', 'Lead Gen Agencies', 'SaaS startups', 'Consultants'],
    setupProcess: [
      'Import the outreach schema',
      'Connect your sending inboxes (Instantly, Smartlead, Outreach, Gmail)',
      'Add your list of prospect domains'
    ],
    faqs: [
      {
        question: 'Is this compliant with cold emailing regulations?',
        answer: 'Yes, the system enforces safe limits, custom unsubscribe elements, and spaced schedules to respect sending best practices.'
      }
    ],
    testimonials: [
      {
        name: 'James Carter',
        role: 'Director of Growth',
        company: 'Zenith SaaS',
        content: 'Response rate went from 1.8% to 6.4% in the first week. The level of personalization the AI achieves with Google search data is frighteningly good.',
        rating: 5
      }
    ],
    installationGuide: 'Upload to n8n, connect your lead sheet, set up your email provider SMTP credentials, and add your API key.',
    supportInfo: 'Comes with active B2B email sequence templates and setup guidelines.',
    licenseInfo: 'Commercial use permitted. Reselling of the generated output is allowed.',
    whatsIncluded: ['Outreach Workflow ZIP', 'Personalization Prompt Matrix', 'Warmup Guide Documentation', 'Intent Classification Prompts'],
    versionHistory: [{ version: 'v2.1.0', date: '2026-07-02', changes: ['Added company news search API node', 'Optimized context caching'] }],
    systemRequirements: ['n8n or Make', 'Google Search API key (Serper/Tavily)', 'Gemini API Key'],
    workflowSteps: [
      { title: 'Lead Ingestion', desc: 'New lead loaded into system from Google Sheets or CRM database' },
      { title: 'Deep Web Search', desc: 'AI queries the prospect company website to extract latest news and announcements' },
      { title: 'Personalized Writing', desc: 'Tailors a custom email hook based on real company achievements' },
      { title: 'Sequence Queue', desc: 'Sends email through integrated sending platform and monitors inbox' }
    ],
    architectureNodes: [
      { label: 'Lead Trigger', type: 'Trigger' },
      { label: 'Web Scraper Engine', type: 'Data' },
      { label: 'News Search AI', type: 'Agent' },
      { label: 'Email Copy AI', type: 'Agent' },
      { label: 'Smartlead/Instantly API', type: 'Sender' }
    ],
    isEnabled: true
  },
  {
    id: 'prod-influencer-factory',
    name: 'AI Influencer Factory',
    category: 'Marketing & Launch',
    badge: '🚀 Trending',
    shortDescription: 'Generates a 30-day influencer roadmap including creator personas, calendars, scripts, and campaign outreach packages.',
    fullDescription: 'Revolutionize your brand marketing operations. This workflow creates an end-to-end 30-day influencer and content marketing campaign from a single target audience description: drafts ideal creator personas, generates an interactive content calendar, scripts short-form video reels, designs visual carousel mockups, and compiles influencer outreach copy.',
    originalPriceINR: 29999,
    salePriceINR: 19999,
    originalPriceUSD: 449,
    salePriceUSD: 299,
    discountPercentage: 33,
    rating: 4.89,
    businessCount: 167,
    features: [
      'Comprehensive target audience research engine',
      '30-day cross-platform content strategy & calendar',
      'Ready-to-record TikTok / Reels / Shorts video script-writer',
      'Creative carousel structure & imagery concept designer',
      'Automated high-converting influencer brand-pitch suite'
    ],
    problemsSolved: [
      'Creator block and wasted hours conceptualizing video topics',
      'Poor response rates from targeted social influencers',
      'Incoherent brand narratives across disconnected marketing channels'
    ],
    benefits: [
      'Prepare a complete monthly content engine in 5 minutes',
      'Unify visual aesthetic and brand goals across channels',
      'Double influencer outreach response rates with custom benefit hooks'
    ],
    industries: ['E-commerce Brands', 'Social Media Agencies', 'Content Creators'],
    setupProcess: [
      'Import the workflow',
      'Define target brand assets and values',
      'Export the content plan directly to Notion or Excel'
    ],
    faqs: [
      {
        question: 'Does this write actual video scripts?',
        answer: 'Yes, it provides complete scripts with visual suggestions, hook options, timing guidelines, and calls to action.'
      }
    ],
    testimonials: [
      {
        name: 'Elena Rostova',
        role: 'Brand Manager',
        company: 'Vibe Wear',
        content: 'The influencer pitch email scripts generated by this system got us 15 product sponsorships in 2 weeks. The reels scripts are amazingly creative.',
        rating: 5
      }
    ],
    installationGuide: 'Upload the n8n blueprint, sync your social channels or Notion workspace, input your target audience, and generate.',
    supportInfo: 'Includes lifetime blueprint updates and social platform API compliance fixes.',
    licenseInfo: 'Commercial use license for agency-client work.',
    whatsIncluded: ['Social Engine JSON File', 'Short-form Script Templates', 'Influencer Outreach Database Template', 'Prompt Cheat Sheet'],
    versionHistory: [{ version: 'v1.0.0', date: '2026-04-10', changes: ['System premiere'] }],
    systemRequirements: ['n8n or Make', 'Notion workspace (optional)', 'Gemini API Key'],
    workflowSteps: [
      { title: 'Brand Onboarding', desc: 'Enter product parameters, target demographics, and stylistic tones' },
      { title: 'Persona Blueprint', desc: 'AI maps optimal creator profiles, visual aesthetics, and platform trends' },
      { title: 'Scripting & Prompts', desc: 'Writes copy, visual cues, titles, and hooks for 30 distinct reels' },
      { title: 'Outreach Pipeline', desc: 'Drafts customized pitch letters detailing mutual benefits for influencers' }
    ],
    architectureNodes: [
      { label: 'Audience Form', type: 'Trigger' },
      { label: 'Audience Profiler AI', type: 'Agent' },
      { label: 'Scripting Suite AI', type: 'Agent' },
      { label: 'Pitch Composer AI', type: 'Agent' },
      { label: 'Google Sheets Exporter', type: 'Data' }
    ],
    isEnabled: true
  },
  {
    id: 'prod-festival-campaign',
    name: 'AI Festival Campaign Generator PRO',
    category: 'Marketing & Launch',
    badge: '⭐ Premium',
    shortDescription: 'Multi-agent system analyzing upcoming holidays and creating over 50 themed campaigns with brand media synced in Google Drive.',
    fullDescription: 'Maximize holiday and festival sales without the last-minute stress. This system monitors regional/national holidays, conducts themed promotional analysis, designs promotional strategy briefs, writes ad scripts and discount email copy, builds themed social posts, reviews them for brand compliance, and deposits all files into structured Drive archives.',
    originalPriceINR: 39999,
    salePriceINR: 24999,
    originalPriceUSD: 599,
    salePriceUSD: 349,
    discountPercentage: 38,
    rating: 4.94,
    businessCount: 145,
    features: [
      'Holiday calendar monitoring and alert trigger engine',
      'Themed promotion structuring (Buy-1-Get-1, coupon matrices)',
      'Copy suite: emails, ad creatives, social posts, banners',
      'Brand Compliance Guardrails agent verification system',
      'Direct structural folder creation on Google Drive'
    ],
    problemsSolved: [
      'Missing holiday sales opportunities due to late planning',
      'Sloppy compliance check causing typos on holiday promotions',
      'Overwhelming creative workload for marketing teams around peak seasons'
    ],
    benefits: [
      'Plan and generate complete holiday marketing assets 30 days early',
      'Drive massive holiday engagement with culturally relevant narratives',
      'Store high-performing brand copy in automated shared vault folders'
    ],
    industries: ['Retailers', 'E-commerce Brands', 'Advertising Agencies', 'Local Businesses'],
    setupProcess: [
      'Import the blueprint package',
      'Add regional holiday calendar data',
      'Connect Gemini API and email sending channels'
    ],
    faqs: [
      {
        question: 'Does this support local cultural festivals?',
        answer: 'Yes, you can input a custom calendar or holiday name list, and the AI will research the cultural background and write appropriate campaign items.'
      }
    ],
    testimonials: [
      {
        name: 'Amit Sharma',
        role: 'Marketing Director',
        company: 'LuxeCart India',
        content: 'Used this for Diwali and New Year campaigns. Generated 50+ beautiful copy and imagery layout briefs. Sales went up 24% because we started campaigns on time.',
        rating: 5
      }
    ],
    installationGuide: 'Download, import into n8n, connect Google Calendar for automated triggering, and setup Drive sync folders.',
    supportInfo: 'Includes continuous holiday prompt additions and premium email response priority.',
    licenseInfo: 'Commercial license for agency client campaign creation.',
    whatsIncluded: ['n8n Blueprint', 'Holiday Campaign Prompts Bundle', 'Compliance Checklist PDF', 'Campaign Tracker Template'],
    versionHistory: [{ version: 'v1.2.0', date: '2026-05-18', changes: ['Added cultural context research module', 'Enhanced PDF export layouts'] }],
    systemRequirements: ['n8n', 'Google Calendar API', 'Google Drive', 'Gemini API Key'],
    workflowSteps: [
      { title: 'Calendar Sync', desc: 'Workflow checks upcoming holidays and starts the engine 30 days prior' },
      { title: 'Strategic Concepting', desc: 'AI determines target promotion mechanisms, pricing, and campaign tone' },
      { title: 'Asset Generation', desc: 'AI writes promotional emails, SMS alerts, Meta copy, and banner layouts' },
      { title: 'Compliance Check', desc: 'Validates promotional discount amounts, dates, and terms of service' }
    ],
    architectureNodes: [
      { label: 'Calendar Hook', type: 'Trigger' },
      { label: 'Holiday Researcher AI', type: 'Agent' },
      { label: 'Promo Writer AI', type: 'Agent' },
      { label: 'Compliance Auditor AI', type: 'Validator' },
      { label: 'Google Drive Exporter', type: 'Storage' }
    ],
    isEnabled: true
  },
  {
    id: 'prod-invoice-digest',
    name: 'Invoice Digest',
    category: 'Operations & Finance',
    badge: '⚡ Fast Setup',
    shortDescription: 'Automatically extracts invoice details from PDFs, flags anomalies, produces daily finance reports, and syncs summaries.',
    fullDescription: 'The ultimate shield against manual data entry errors. This back-office AI agent monitors your billing inboxes, automatically parses incoming PDF invoices using visual document AI models, extracts line items, validates details against your PO records, flags high-risk anomalies or duplicates, writes structured data to accounting sheets, and sends a beautifully formatted finance summary email.',
    originalPriceINR: 19999,
    salePriceINR: 14999,
    originalPriceUSD: 299,
    salePriceUSD: 199,
    discountPercentage: 33,
    rating: 4.88,
    businessCount: 220,
    features: [
      'Automated Gmail/Outlook attachment scraping engine',
      'OCR-Visual Document parser extracting all invoice fields',
      'Advanced compliance checker identifying fraud/duplicate entries',
      'Structured ledger synchronization in Google Sheets or QuickBooks',
      'Clean PDF digest summaries sent to CFO/Finance lead'
    ],
    problemsSolved: [
      'CFO and accountants wasting hours entering manual ledger items',
      'Overlooking duplicate invoices or overcharging errors',
      'Misplaced email attachments and delayed invoice approvals'
    ],
    benefits: [
      'Cut accounting hours by 90%',
      'Eliminate payment fraud and billing overcharges instantly',
      'Maintain an immaculate, real-time audit trail of all company spend'
    ],
    industries: ['Finance Teams', 'Accounting Firms', 'Construction Businesses', 'SaaS Enterprises'],
    setupProcess: [
      'Import the JSON file',
      'Configure email triggers to read bill attachments',
      'Map the accounting sheet column fields'
    ],
    faqs: [
      {
        question: 'Does this handle handwritten invoices or complex table structures?',
        answer: 'Yes, the underlying model is trained specifically for layout and document vision parsing, handling tabular details, multi-page PDFs, and handwritten notes.'
      }
    ],
    testimonials: [
      {
        name: 'Rebecca Finch',
        role: 'Head of Finance',
        company: 'Apex Logistics',
        content: 'We process over 400 supplier invoices monthly. This workflow has cut down our verification time from 3 days to less than 30 minutes a week.',
        rating: 5
      }
    ],
    installationGuide: 'Import the blueprint into n8n, authenticate Gmail connection, link Google Sheets ledger file, and test with your sample invoices.',
    supportInfo: 'Email support with schema customization checklists.',
    licenseInfo: 'Single business entity usage license.',
    whatsIncluded: ['Financial Blueprint ZIP', 'Pre-configured Google Sheets Ledger Template', 'Invoice Extraction Prompt Guide'],
    versionHistory: [{ version: 'v1.0.0', date: '2026-03-01', changes: ['Initial release'] }],
    systemRequirements: ['n8n or Make', 'Google Sheets / Excel', 'Gmail / Microsoft Office 365', 'Gemini API Key'],
    workflowSteps: [
      { title: 'Email Ingest', desc: 'Checks billing inbox for incoming emails containing invoice attachments' },
      { title: 'Document Vision Parsing', desc: 'AI visualizes and extracts supplier names, line items, dates, taxes, and totals' },
      { title: 'Anomaly Check', desc: 'Checks duplicate histories and flags values above standard thresholds' },
      { title: 'Ledger Update & Digest', desc: 'Saves ledger records and emails daily finance report for executive approval' }
    ],
    architectureNodes: [
      { label: 'Inbox Trigger', type: 'Trigger' },
      { label: 'Attachment Filter', type: 'Processor' },
      { label: 'Document Vision AI', type: 'Agent' },
      { label: 'Ledger Writer', type: 'Action' },
      { label: 'CFO Mail Dispatcher', type: 'Action' }
    ],
    isEnabled: true
  },
  {
    id: 'prod-proposal-autopilot',
    name: 'AI Proposal & Invoice Autopilot',
    category: 'Sales & Lead Gen',
    badge: '💎 Most Popular',
    shortDescription: 'Generates client-ready sales proposals, itemized invoices, CRM records, and follow-ups from a single project form.',
    fullDescription: 'Stop letting slow contract cycles stall your sales. This pipeline processes a project scoping form, designs comprehensive proposal scopes, builds itemized pricing worksheets, auto-drafts contracts with relevant terms, registers deals in your pipeline, creates ready-to-pay invoices, and initiates follow-up reminders to secure customer commitment.',
    originalPriceINR: 34999,
    salePriceINR: 22999,
    originalPriceUSD: 499,
    salePriceUSD: 329,
    discountPercentage: 34,
    rating: 4.93,
    businessCount: 295,
    features: [
      'Instant professional client proposal writing engine',
      'Dynamic automated pricing worksheets and breakdowns',
      'Ready-to-sign PDF contract template generator',
      'CRM pipeline synchronization (Pipedrive, Hubspot, Notion)',
      'Gentle follow-up and contract reminder triggers'
    ],
    problemsSolved: [
      'Deals cooling off due to slow manual proposal drafts',
      'Human arithmetic errors in itemized client pricing sheets',
      'Forgetting to follow up with clients on sent proposals'
    ],
    benefits: [
      'Deliver premium proposals 5 minutes after kickoff calls',
      'Maintain unified brand look on proposals and PDF sheets',
      'Shorten B2B sales cycle duration by up to 50%'
    ],
    industries: ['Design Studios', 'Engineering Consultancies', 'Freelancers', 'SaaS Sales'],
    setupProcess: [
      'Import workflow JSON blueprint',
      'Upload and style your company proposal templates',
      'Connect CRM and invoice sending portal (Stripe, QuickBooks)'
    ],
    faqs: [
      {
        question: 'Does this connect to Stripe for automated invoicing?',
        answer: 'Yes, this system integrates Stripe API nodes to automatically create invoices and generate checkout URLs inserted directly into proposals.'
      }
    ],
    testimonials: [
      {
        name: 'Julian Cole',
        role: 'Founder',
        company: 'Strategy Hub',
        content: 'Our proposal speed went from 2 days to 10 minutes. Client conversion has increased because we follow up while the lead is hot.',
        rating: 5
      }
    ],
    installationGuide: 'Import the blueprint, configure your document template, define tax rates and price rules, and map inputs to your lead form.',
    supportInfo: 'Email helpdesk support and video installation series.',
    licenseInfo: 'Commercial license for agencies and freelancers.',
    whatsIncluded: ['Sales Pipeline Blueprint File', 'HTML/PDF Proposal Templates', 'Pricing Prompts Matrix', 'Outbox email swipe files'],
    versionHistory: [{ version: 'v1.5.0', date: '2026-06-25', changes: ['Added Stripe checkout links integration', 'Optimized client-side styling'] }],
    systemRequirements: ['n8n or Make', 'Stripe or CRM accounts', 'Gemini API Key'],
    workflowSteps: [
      { title: 'Project Form Submitted', desc: 'Form is completed with client details, deliverables, and service scopes' },
      { title: 'AI Proposal Generation', desc: 'AI writes project summaries, milestones, terms, and technical details' },
      { title: 'Pricing & Invoicing', desc: 'Creates checkout link and drafts itemized breakdown sheet' },
      { title: 'CRM Sync & Send', desc: 'Moves CRM deals, saves PDF files to client cards, and dispatches proposal emails' }
    ],
    architectureNodes: [
      { label: 'Form Input', type: 'Trigger' },
      { label: 'CRM Pipeline Updater', type: 'Action' },
      { label: 'AI Copy Composer', type: 'Agent' },
      { label: 'Invoice Generator', type: 'Action' },
      { label: 'Email Outreach', type: 'Action' }
    ],
    isEnabled: true
  },
  {
    id: 'prod-learning-machine',
    name: 'AI Learning Machine',
    category: 'Education & Research',
    badge: '🆕 New',
    shortDescription: 'Builds comprehensive educational roadmaps by scanning YouTube, drafting study guides, and creating structured docs.',
    fullDescription: 'Your ultimate personalized academy builder. This workflow transforms any complex educational topic or study prompt into an structured academic course: queries Google/YouTube API for top resources, generates high-quality chapter outlines, writes comprehensive study sheets, organizes playlists, and delivers PDF learning guides directly to email.',
    originalPriceINR: 17999,
    salePriceINR: 12999,
    originalPriceUSD: 249,
    salePriceUSD: 179,
    discountPercentage: 28,
    rating: 4.91,
    businessCount: 110,
    features: [
      'Smart Google/YouTube learning resources ranking algorithms',
      'Personalized course curriculum and chapter structures builder',
      'Extensive visual study guide and cheat sheet generator',
      'Curated playlists and doc templates generation',
      'Progress calendars emailed directly to the learner'
    ],
    problemsSolved: [
      'Overwhelm from scattered online tutorials and courses',
      'Wasted hours watching low-quality educational videos',
      'Lack of testing resources and structured lesson summaries'
    ],
    benefits: [
      'Master any technical topic or business skill 3x faster',
      'Filter out promotional videos and watch only top educational tutorials',
      'Have beautiful personal learning materials automatically organized'
    ],
    industries: ['Professional Learners', 'Corporate HR Training', 'Students', 'Content Creators'],
    setupProcess: [
      'Download blueprint files',
      'Configure search parameters and target playlist filters',
      'Deliver study files directly to your Kindle or Google Drive'
    ],
    faqs: [
      {
        question: 'Can this generate flashcards or practice test quizzes?',
        answer: 'Yes, the chapter generator module includes a built-in prompt that automatically outputs structured Q&As, quizzes, and practice exam sets.'
      }
    ],
    testimonials: [
      {
        name: 'Nikhil Roy',
        role: 'Full Stack Student',
        company: 'Career Shifter',
        content: 'This tool is incredible. I wanted to learn Next.js in-depth. It built me a 10-chapter curriculum, researched the top 5 videos for each topic, and generated a 50-page Google Doc study guide.',
        rating: 5
      }
    ],
    installationGuide: 'Upload the JSON to your automation canvas, input your target learning topic, authorize Google Docs and YouTube Search APIs, and execute.',
    supportInfo: 'Comes with active educational prompts and curriculum templates.',
    licenseInfo: 'Personal use and school team commercial permissions.',
    whatsIncluded: ['Academy Builder JSON', 'Curriculum Prompt Outline Library', 'Flashcard generation blueprint', 'Sample next-gen courses'],
    versionHistory: [{ version: 'v1.0.0', date: '2026-07-15', changes: ['System debut'] }],
    systemRequirements: ['n8n or Make', 'Google Account', 'Gemini API Key'],
    workflowSteps: [
      { title: 'Topic Input', desc: 'Submit a target study subject, expertise level, and learning goals' },
      { title: 'Curriculum Outliner', desc: 'AI generates educational chapter breakdowns and targets video search terms' },
      { title: 'Resource Scraping', desc: 'YouTube search API queries resources and selects highest rated videos' },
      { title: 'Document Compiler', desc: 'Creates structured Google Doc curriculum containing study sheets and transcripts' }
    ],
    architectureNodes: [
      { label: 'Topic Input', type: 'Trigger' },
      { label: 'YouTube API Query', type: 'Data' },
      { label: 'Curriculum Planner AI', type: 'Agent' },
      { label: 'Google Docs Builder', type: 'Action' },
      { label: 'Email PDF Sender', type: 'Action' }
    ],
    isEnabled: true
  },
  {
    id: 'prod-outreach-sms',
    name: 'AI First Outreach SMS System',
    category: 'Sales & Lead Gen',
    badge: '🔥 Business Growth',
    shortDescription: 'Performs compliant first-contact SMS campaigns with opt-in verification, DNC audits, quiet hours compliance, and CRM logging.',
    fullDescription: 'The B2B outreach compliance engine. Automatically reviews incoming prospect mobile lists, verifies written consent records, cross-references internal Do Not Call lists, screens for local area code quiet hours, compiles customized non-pushy message copies, handles opt-out replies instantly, and logs every event in your pipeline CRM.',
    originalPriceINR: 34999,
    salePriceINR: 22999,
    originalPriceUSD: 499,
    salePriceUSD: 329,
    discountPercentage: 34,
    rating: 4.90,
    businessCount: 155,
    features: [
      'Consent record and regulatory validation engines',
      'Active Do Not Call (DNC) list checking nodes',
      'Quiet-hours local area-code timezone protector',
      'Short, engaging, non-spammy mobile message generator',
      'Immediate opt-out registry and contact block triggers'
    ],
    problemsSolved: [
      'Accidentally texting customers outside legal daytime hours',
      'Hefty legal fines from lack of Do-Not-Call (DNC) list vetting',
      'Low mobile engagement from generic robotic broadcast spam'
    ],
    benefits: [
      'Drive massive 98% SMS open rates legally and safely',
      'Instantly flag and remove opt-out requests with zero manual delay',
      'Secure B2B consultations through the highest converting mobile channel'
    ],
    industries: ['Local Services', 'Consulting firms', 'B2B Sales Teams', 'CRM Agencies'],
    setupProcess: [
      'Import the SMS compliance canvas',
      'Connect SMS API carrier credentials (Twilio, Vonage, Plivo)',
      'Add lists and active area codes mapping rules'
    ],
    faqs: [
      {
        question: 'Does this system support regional timezone enforcement?',
        answer: 'Yes, the workflow parses the client phone number area code, matches it to standard local timezones, and delays delivery if it falls outside compliance windows (9:00 AM - 8:00 PM).'
      }
    ],
    testimonials: [
      {
        name: 'Marcus Brody',
        role: 'VP of Sales',
        company: 'Prime Home Solutions',
        content: 'This has made our outbound sales completely secure. We text 100 leads a day, booked meetings are up 45%, and the compliance filters work perfectly.',
        rating: 5
      }
    ],
    installationGuide: 'Import the blueprint into n8n, connect your Twilio account, upload your contact CSV, and trigger the schedule.',
    supportInfo: 'Email support with optional compliance prompt customizations.',
    licenseInfo: 'Single company license with commercial usage rights.',
    whatsIncluded: ['SMS Pipeline Blueprint', 'Consent Verification Form templates', 'Regulatory Guidelines Checklist', 'Twilio integration mapping guides'],
    versionHistory: [{ version: 'v1.1.0', date: '2026-06-02', changes: ['Added Twilio fallback options', 'Enhanced area code timezone check'] }],
    systemRequirements: ['n8n, Make, or Zapier', 'Twilio or SMS provider account', 'Gemini API Key'],
    workflowSteps: [
      { title: 'Contacts Ingestion', desc: 'Loads prospects containing valid phone numbers and country codes' },
      { title: 'Compliance Audits', desc: 'System checks consent database, scrubs against DNC list, and verifies timezone' },
      { title: 'Copy Synthesis AI', desc: 'Crafts personal, friendly mobile message body and verifies length is within standard limits' },
      { title: 'Delivery & Reply Sync', desc: 'Dispatches through Twilio; monitors for responses and flags STOP requests' }
    ],
    architectureNodes: [
      { label: 'Campaign Queue', type: 'Trigger' },
      { label: 'Time & DNC Vetting', type: 'Validator' },
      { label: 'Message Composer AI', type: 'Agent' },
      { label: 'Twilio Gateway API', type: 'Sender' },
      { label: 'CRM Logger Node', type: 'Action' }
    ],
    isEnabled: true
  }
];

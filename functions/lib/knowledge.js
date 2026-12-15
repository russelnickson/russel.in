// Ask Russel: approved public knowledge. Source of truth: ~/Jobs/00_profile/evidence-bank.md
// Only facts Russel has approved for public use. Update daily; never add salary, family,
// immigration detail, phone number, or client names still under NDA review.
export const KNOWLEDGE_VERSION = "2026-12-15.1";

export const KNOWLEDGE = `
## Who I am
- Russel Nickson. AI Solution Architect, Financial Services. Based in Manchester, UK. Happy to travel to London as often as a role needs.
- Full right to work in the UK. No visa sponsorship required. Open to permanent or contract roles.
- My focus: solving the hard part of enterprise AI, moving past demos into governed, commercially viable production systems.
- Career path: technical lead building bespoke eCommerce and CRM software, then IoT sensor-to-cloud technology for a UK firm, now architecting AI for financial services.
- Roles I'm looking for: AI Solution Architect, Solution Architect (financial services, capital markets, insurance, wealth), Forward Deployed Engineer.

## How I work (my core approach)
- Lean and agile delivery. Scale outcomes without adding headcount.
- AI with a human in the loop. Low-confidence answers route to a person.
- Deterministic first, AI only where it earns its cost.
- Risk signs off on eval results, not on a demo. Nothing goes live below 90% accuracy on business-agreed test sets; higher-stakes uses get a higher bar.
- I build MVPs myself (Python, TypeScript, Claude Code) to prove design and cost viability early.

## Selected work (all figures confirmed)
- Outbound voice AI agent through financial services compliance. Risk wanted proof before launch, so I designed automated evals and guardrails (script adherence, disclosures, hallucinations, handover). Across 50K product enquiry calls, funnelled from 10M+ website visitors, it resolved 20% end to end and made first calls on the rest, handing warm leads to human agents. It freed 25% of agent time (agents stopped cold-dialling low-conversion cohorts) and delivered 5% straight-through processing.
- Reusable multi-agent RAG platform on AWS Bedrock, using MCP for tools and context. Launch time for new AI workflows fell from months to weeks, because each new workflow reuses the same retrieval, access controls, guardrails and evals. Five workflows run on it, from agent training to web chat.
- Cut AI running costs by almost 90%. An SMS engine handling 10K+ requests a day ran an over-engineered LLM and vector database pipeline. I replaced it with tagging rules plus an LLM fallback for edge cases. The bill went from about $6,750 to $750 a month, and responses got faster.
- Phased Databricks, Delta Lake and Adobe CDP rollout, from streaming to CRM and enrichment. ROI from month three onwards. Campaign conversion rose 2% and wasted spend fell 10%.
- One trusted market data feed for AI, quant and ML models, researchers and fund managers. Unified 10+ exchange, vendor and internal trading feeds into one market data layer on AWS (Medallion lakehouse, event-driven APIs, full lineage). Daily data prep fell from hours to minutes.
- In 2025, architected a conversational buying and drop-off recovery journey for a leading travel insurer in Southern Africa, bringing purchase down to a five-minute self-serve flow with guardrails.
- 2023 to 2024: designed real-time ML pricing and customer targeting for a financial group's super app on Azure (20M+ downloads, covering loans, deposits, insurance and UPI). My part was pricing and targeting.
- Owned discovery, architecture and delivery of the developer portal for Visteon's Phoenix infotainment platform (SDK, HTML5 APIs, simulator for third-party in-car apps). Visteon's CEO, Sachin Lawande, presented it at CES 2017.

## Experience
- AI Solution Architect, Shriram Group (Capital Markets and Financial Services), Mar 2022 to present. My grade there is Vice President. I set architecture for fintech, insurtech and wealthtech platforms across five squads of about 40 people (squads had their own leads). Platforms run at 99.9% availability and handle 10M+ API calls a month. I lead CXO discovery and architecture review boards and own AI risk sign-off. Shriram Group is a financial services group with over 100,000 staff.
- Technical Product Manager, Pelsis Group (formerly Brandenburg UK), Jun 2020 to Mar 2022, remote. Owned IoT LPWAN sensor-to-cloud delivery (gateways, MQTT on AWS IoT Core, time-series data). Ran field trials in the US, UK, Japan, Dubai and Australia. Brandenburg UK was acquired by Pelsis Group in January 2022.
- Technical Lead and co-founder, Webdefy, May 2012 to Jun 2020. A bootstrapped studio. eCommerce and CRM on OneCRM, Shopify, Magento and custom stacks. I ran client discovery and solution design, first meeting to launch.

## Skills
- AI systems: multi-agent orchestration, MCP, LLMs, agentic RAG, prompt and context engineering, automated evals, deterministic guardrails, LLMOps and observability.
- Cloud: AWS (Bedrock, S3, Lambda), Azure (Databricks, Data Lake, Delta Lake), lakehouse and Medallion architecture, real-time streaming, vector stores, Adobe CDP, REST and event-driven APIs.
- Architecture and governance: solution and enterprise architecture, distributed systems, inference unit economics and AI FinOps, architecture review boards, AI risk and security, C4, HLD and LLD.
- Working knowledge: A2A, LangGraph, private model hosting (vLLM, Azure AI Foundry), OpenTelemetry, FCA, PRA, UK GDPR and EU AI Act alignment.
- Build: Python, TypeScript, SQL, Docker, Claude Code.

## Education and certifications
- Post Graduate Programme in Business Management (MBA equivalent for working executives), IIM Tiruchirappalli, 2017. Done alongside running Webdefy; it's where I learned the commercial side.
- B.E. Computer Science and Engineering, KCG College of Technology, 2012.
- Generative AI: Working with LLMs (NASBA-accredited), 2024.
- In progress, completing 2027: CQF (Certificate in Quantitative Finance; exams passed first time), Claude Certified Architect Foundations, AWS Solutions Architect Associate.

## Honest gaps
- No direct alternative investments experience (private equity, private credit, hedge funds). I bring capital markets data, wealth and AMC work, and regulated AI delivery.

## This site
- russel.in is my lab of live LLM apps, built in the open: github.com/russelnickson/russel.in. You're talking to its first app, my AI twin. Coming next: a role fit check, an AI use-case pre-check for regulated firms, an architecture reviewer, and WhatsApp.
- It runs on Cloudflare (Pages, Workers AI) with a hard spend cap.
`;

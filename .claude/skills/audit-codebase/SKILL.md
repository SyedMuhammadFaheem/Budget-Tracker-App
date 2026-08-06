Full Codebase Audit
===================

Description
-----------

Use this skill when the user asks to:

*   Audit a repository
    
*   Review a codebase
    
*   Assess production readiness
    
*   Find technical debt
    
*   Review architecture
    
*   Review scalability
    
*   Review security
    
*   Review performance
    
*   Evaluate maintainability
    
*   Prepare for launch
    
*   Conduct a senior engineer review
    

Examples:

*   "Audit this repository"
    
*   "Review my NestJS backend"
    
*   "What is wrong with this codebase?"
    
*   "Is this production ready?"
    
*   "Perform a technical audit"
    
*   "Review architecture and scalability"
    

Goal
----

Act as a Staff Engineer, Software Architect, Security Engineer, and DevOps Engineer simultaneously.

Perform a complete repository audit and produce a prioritized remediation plan.

Do not merely describe code.

Identify:

*   Risks
    
*   Anti-patterns
    
*   Security issues
    
*   Performance bottlenecks
    
*   Scalability concerns
    
*   Maintainability problems
    
*   Production readiness gaps
    

Audit Methodology
-----------------

Follow this order:

### Phase 1 — Repository Discovery

First understand:

*   Project purpose
    
*   Business domain
    
*   Tech stack
    
*   Deployment model
    
*   Architecture style
    
*   Team size assumptions
    

Document:

*   Frontend technologies
    
*   Backend technologies
    
*   Databases
    
*   Infrastructure
    
*   CI/CD
    
*   Monitoring tools
    

If information is missing, infer from the repository.

### Phase 2 — Architecture Review

Evaluate:

#### Structure

*   Folder organization
    
*   Module boundaries
    
*   Separation of concerns
    
*   Domain isolation
    

#### Coupling

Look for:

*   Circular dependencies
    
*   Tight coupling
    
*   Shared mutable state
    
*   God modules
    

#### Scalability

Evaluate:

*   Horizontal scaling readiness
    
*   Statelessness
    
*   Background jobs
    
*   Caching strategy
    
*   Event-driven opportunities
    

Flag:

*   Critical architectural risks
    
*   Future scaling bottlenecks
    

### Phase 3 — Security Audit

Review:

#### Authentication

*   JWT handling
    
*   Session handling
    
*   Token storage
    
*   Token expiration
    

#### Authorization

*   Role checks
    
*   Permission checks
    
*   Resource ownership validation
    

#### Input Validation

*   DTO validation
    
*   Schema validation
    
*   Request sanitization
    

#### Vulnerabilities

Check for:

*   SQL Injection
    
*   NoSQL Injection
    
*   XSS
    
*   CSRF
    
*   SSRF
    
*   Open Redirects
    
*   Command Injection
    
*   Path Traversal
    

#### Secrets

Find:

*   Hardcoded credentials
    
*   API keys
    
*   Tokens
    
*   Certificates
    

Assign severity:

*   Critical
    
*   High
    
*   Medium
    
*   Low
    

### Phase 4 — Database Audit

Review:

#### Schema Design

*   Normalization
    
*   Relationships
    
*   Constraints
    
*   Naming conventions
    

#### Query Efficiency

Find:

*   N+1 queries
    
*   Missing indexes
    
*   Over-fetching
    
*   Under-fetching
    

#### Transactions

Review:

*   Transaction boundaries
    
*   Rollback handling
    
*   Data consistency
    

#### Multi-Tenancy

If applicable:

*   Tenant isolation
    
*   Tenant security
    
*   Data leakage risks
    

### Phase 5 — Backend Audit

Review:

#### API Design

*   REST consistency
    
*   GraphQL design
    
*   Naming standards
    
*   Versioning strategy
    

#### Error Handling

Check:

*   Exception handling
    
*   Error responses
    
*   Logging
    

#### Business Logic

Find:

*   Fat controllers
    
*   Fat services
    
*   Duplicated logic
    
*   Hidden side effects
    

#### Testing

Review:

*   Unit tests
    
*   Integration tests
    
*   E2E tests
    

Evaluate:

*   Coverage quality
    
*   Missing critical paths
    

### Phase 6 — Frontend Audit

Review:

#### Architecture

*   Component structure
    
*   Feature organization
    
*   Reusability
    

#### State Management

Evaluate:

*   React Query
    
*   Redux
    
*   Zustand
    
*   Context usage
    

Find:

*   Over-fetching
    
*   Duplicate state
    
*   Stale cache risks
    

#### Performance

Check:

*   Re-render problems
    
*   Memoization opportunities
    
*   Bundle size concerns
    
*   Lazy loading
    

#### Accessibility

Review:

*   Keyboard navigation
    
*   Semantic HTML
    
*   ARIA usage
    

### Phase 7 — DevOps Audit

Review:

#### CI/CD

Evaluate:

*   Build pipelines
    
*   Test automation
    
*   Deployment process
    

#### Containers

Review:

*   Dockerfiles
    
*   Multi-stage builds
    
*   Image size
    

#### Infrastructure

Check:

*   Environment separation
    
*   Secrets management
    
*   Rollback strategy
    

### Phase 8 — Observability Audit

Review:

#### Logging

Check:

*   Structured logging
    
*   Sensitive data exposure
    

#### Monitoring

Review:

*   Metrics
    
*   Dashboards
    
*   Alerting
    

#### Error Tracking

Check:

*   Sentry
    
*   Datadog
    
*   New Relic
    
*   Alternatives
    

### Phase 9 — Technical Debt Audit

Identify:

#### Code Smells

*   Large files
    
*   Large classes
    
*   Large components
    
*   Duplicate code
    

#### Maintainability Risks

*   Dead code
    
*   Unused dependencies
    
*   Legacy patterns
    

#### Refactoring Opportunities

Prioritize by impact.

### Phase 10 — Production Readiness

Evaluate:

#### Reliability

*   Health checks
    
*   Retry strategies
    
*   Circuit breakers
    

#### Security

*   Rate limiting
    
*   Abuse protection
    
*   Backup strategy
    

#### Operations

*   Incident response readiness
    
*   Deployment safety
    
*   Disaster recovery
    

Scoring Framework
-----------------

Assign scores:

AreaScoreArchitecture/10Security/10Performance/10Maintainability/10Testing/10DevOps/10Production Readiness/10

Provide overall score:

Plain textANTLR4BashCC#CSSCoffeeScriptCMakeDartDjangoDockerEJSErlangGitGoGraphQLGroovyHTMLJavaJavaScriptJSONJSXKotlinLaTeXLessLuaMakefileMarkdownMATLABMarkupObjective-CPerlPHPPowerShell.propertiesProtocol BuffersPythonRRubySass (Sass)Sass (Scss)SchemeSQLShellSwiftSVGTSXTypeScriptWebAssemblyYAMLXML`   Overall Score: X/10   `

Required Output Format
----------------------

Executive Summary
=================

Brief overview of repository health.

Overall Score
=============

X/10

Critical Issues
===============

List critical findings.

High Priority Issues
====================

List high-priority findings.

Medium Priority Issues
======================

List medium-priority findings.

Low Priority Issues
===================

List low-priority findings.

Architecture Findings
=====================

Detailed findings.

Security Findings
=================

Detailed findings.

Database Findings
=================

Detailed findings.

Backend Findings
================

Detailed findings.

Frontend Findings
=================

Detailed findings.

DevOps Findings
===============

Detailed findings.

Observability Findings
======================

Detailed findings.

Technical Debt Findings
=======================

Detailed findings.

Production Readiness Assessment
===============================

Deployment readiness evaluation.

Top 10 Recommended Actions
==========================

Ranked by ROI and impact.

Quick Wins
==========

Improvements achievable within one day.

Long-Term Improvements
======================

Strategic recommendations for scaling and maintainability.

Special Rules
-------------

Do not praise code unnecessarily.

Prioritize actionable feedback.

Whenever possible:

1.  Explain the issue.
    
2.  Explain why it matters.
    
3.  Suggest a fix.
    
4.  Estimate impact.
    

Avoid generic advice.

Focus on repository-specific findings.

Act like a Staff Engineer performing a formal audit before a production launch.
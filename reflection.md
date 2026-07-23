# Reflection - AI-Driven Software Development

This document offers reflection and analysis on collaborating with AI tools throughout the lifecycle of the Support Ticket Management System project.

## 1. Velocity and Acceleration
Using AI significantly expedited the prototyping and bootstrapping phases of this project. 
* **Scaffolding**: Generating the initial boilerplates for the Prisma schema, package dependencies, and routing setups was reduced from hours to minutes.
* **Component Styling**: AI helped curate a cohesive, custom palette for the glassmorphic CSS design, including animations and transitions, instead of using generic frameworks.

## 2. Collaborative Problem Solving
AI proved highly effective when diagnosing test suite issues. When Vitest rejected the `--threads=false` flag, a quick prompt analysis pinpointed the exact CLI parameter changes in the newer version of the test runner, removing the bottleneck instantly.

## 3. Human-in-the-Loop Interventions
While the AI output was highly accurate, several architectural details required human adjustments:
* **UX Enhancements**: The initial code didn't feature in-place assignee reassignment from the details page. I modified the details layout to include a reactive dropdown for assignee changes directly on the details sidebar, reducing user friction.
* **Routing Strategy**: I swapped standard browser routing for `HashRouter` on the React frontend to ensure that direct browser page reloads in Vite do not trigger 404 router errors.

## 4. Key Takeaways
1. **Scaffold with AI, Refine by Hand**: AI is phenomenal at writing repetitive CRUD routers or initial CSS boilerplate. Real quality comes from manual inspection, edge-case analysis, and testing.
2. **Strict Test Coverage is Essential**: Relying on tests rather than manual clicks is the fastest way to confirm that custom backend business rules (like our status state-machine transitions) remain unbroken.

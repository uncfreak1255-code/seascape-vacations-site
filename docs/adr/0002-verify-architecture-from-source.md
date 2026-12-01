# Check dependencies from source

Accepted 2026-12-01. Generate the file-level dependency graph on demand. Keep the business state owners, external contracts and dependency directions in the architecture map.

A checked-in graph would duplicate the source and create conflicts between independent changes. Loading every module to inspect its imports would execute CLI and function code. The source scanner uses the JavaScript parser already in the lockfile. It traces literal imports without executing modules and records computed loads for inspection. Template composition, script tags, named browser globals, npm commands and workflow steps contribute extra edges.

The unit suite tests a deliberate cycle, checks the application graph for cycles, and follows Netlify imports to catch dependencies on build checks, tests or templates. The first catalog refactor demonstrated a real seam here: a deployed function needs ordered listing identities without the tracking-script build writer. Contracts mediated through the DOM, provider responses or runtime configuration still need behavioral tests.

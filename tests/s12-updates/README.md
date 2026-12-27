# S12 earlier test revisions (for the build)

Apply from the repository root when S12 is implemented:
```sh
git apply --3way tests/s12-updates/earlier-tests.patch
```

- M20-17 / M23-77: free Build adds Save a copy after View and cost, including the control-order (Tab order) assertion. Named and campaign toolbars remain unchanged.
- S1-16: free Build also shows cost alone; retain campaign and named-save checks.
- M20-19: add only the new free-build Save a copy control to the sandbox comparison exclusions (user agreed 2026-12-27); all existing geometry checks stay.
- M20-21 and M23-87 test campaign budget figures, M22-05 tests ordinary edits, and S7-03/06 exercise only the starter form: these existing assertions remain valid. New S12 tests cover the explicit copy, free form and keyboard order.

The patch applies cleanly on the tests base. Browser verification requires Chromium.

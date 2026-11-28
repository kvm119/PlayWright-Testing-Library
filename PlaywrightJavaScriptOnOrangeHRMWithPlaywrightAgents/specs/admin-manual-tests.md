# OrangeHRM Login and Admin Manual Test Cases

Assumption: Fresh session, using `tests/seed.spec.ts` only for valid login setup.

| Test ID | Scenario | Steps | Expected Result |
|---|---|---|---|
| AM-001 | Valid administrator login | Open Login; enter `Admin` and `admin123`; click Login. | Dashboard opens and John Doe is shown. |
| AM-002 | Direct Admin URL login | Open a protected Admin URL in a fresh session; enter valid credentials after redirect. | Redirect to Login; valid login opens Admin System Users. |
| AM-003 | Empty username | Leave Username empty; enter `admin123`; click Login. | Username required validation appears. |
| AM-004 | Empty password | Enter `Admin`; leave Password empty; click Login. | Password required validation appears. |
| AM-005 | Both credentials empty | Leave both fields empty; click Login. | Both required validations appear and no session starts. |
| AM-006 | Invalid username | Enter a non-existing username and valid-format password; click Login. | Generic invalid-credentials message; no session. |
| AM-007 | Invalid password | Enter `Admin` and an incorrect password; click Login. | Login fails and protected content is hidden. |
| AM-008 | Whitespace credentials | Enter only spaces in both fields; submit. | Credentials are rejected by validation. |
| AM-009 | Case-sensitive password | Enter `Admin` and `Admin123` instead of `admin123`; submit. | Login fails and no session is created. |
| AM-010 | Forgot password navigation | Open Login; click `Forgot your password?`. | Reset/request page opens. |
| AM-011 | Reset with blank username | Open reset; leave Username blank; submit. | Required validation appears; no reset completes. |
| AM-012 | Reset unknown username | Submit a clearly non-existing username. | Safe response without account disclosure. |
| AM-013 | Session logout | Log in; open profile menu; choose Logout; use browser Back. | Session ends and protected pages cannot be reused. |
| AM-014 | Refresh after login | Log in as Admin; refresh Dashboard. | Session remains valid. |
| AM-015 | Protected route after logout | Log out; open Admin System Users URL. | Redirect to Login; Admin data is not exposed. |
| AM-016 | Open System Users | Log in as Admin; click Admin in side navigation. | System Users opens with filters, Add, and table. |
| AM-017 | Default record list | Open System Users with no search criteria. | Users and record-count summary are displayed. |
| AM-018 | Search exact username | Enter `Admin` in Username; click Search. | Matching records include the Admin row. |
| AM-019 | Search unknown username | Enter a random non-existing username; Search. | No records and an empty/no-record state appear. |
| AM-020 | Username whitespace | Add leading/trailing spaces around a known username; Search. | Whitespace is handled and matching user is found. |
| AM-021 | Reset search | Apply a filter; click Reset. | Filter fields clear and default list returns. |
| AM-022 | Filter Admin role | Select Admin role; click Search. | Only Admin-role rows return. |
| AM-023 | Filter ESS role | Select ESS role; click Search. | Only ESS-role rows return. |
| AM-024 | Filter enabled status | Select Enabled; click Search. | Only Enabled rows return. |
| AM-025 | Filter disabled status | Select Disabled; click Search. | Only Disabled rows return. |
| AM-026 | Filter employee name | Enter `John Doe`; select hint if offered; Search. | Matching user or valid no-record result appears. |
| AM-027 | Invalid employee hint | Enter a random name; submit Search. | No unrelated records; page remains stable. |
| AM-028 | Combined valid filters | Set username, role, employee, and status to match Admin; Search. | One matching record and correct count return. |
| AM-029 | Contradictory filters | Combine a known username with incompatible role/status; Search. | No records and no unrelated rows return. |
| AM-030 | Open Add User | From System Users, click Add. | Add User form opens with all required fields. |
| AM-031 | Required Add User fields | Open Add User; leave fields blank; click Save. | Required validation appears for each field. |
| AM-032 | Add valid ESS user | Select ESS and existing employee, Enabled status, unique username, strong password, confirm, Save. | Success appears and new ESS user is listed. |
| AM-033 | Add valid Admin user | Create a user with Admin role and valid unique values. | User is saved and listed with Admin role. |
| AM-034 | Add disabled user | Create a valid unique user with Disabled status. | Record saves and status is Disabled. |
| AM-035 | Duplicate username | Use `Admin` as username with otherwise valid fields; Save. | Duplicate username is rejected. |
| AM-036 | Duplicate employee assignment | Try to add another account for an employee already linked to a user. | Duplicate assignment is prevented or validated. |
| AM-037 | Password mismatch | Enter valid password and a different confirmation; Save. | Mismatch validation prevents save. |
| AM-038 | Weak password boundary | Enter a 7-character password and matching confirmation. | Strength/length rule rejects password. |
| AM-039 | Minimum strong password | Enter an 8-character password meeting the displayed rule and confirm. | Password meets the boundary and saves valid user. |
| AM-040 | One-character username | Enter a one-character username with valid other fields. | App enforces its minimum consistently. |
| AM-041 | Username maximum boundary | Enter at the UI maximum, then one character beyond it. | Maximum is enforced by blocking or validation. |
| AM-042 | Password maximum boundary | Enter strong password at UI maximum, then one character beyond. | Maximum is enforced consistently. |
| AM-043 | Unrecognized employee | Enter a name not present in PIM; attempt Save. | Employee is not accepted and validation appears. |
| AM-044 | Cancel Add User | Open Add User; enter partial data; click Cancel. | Form closes and no user is created. |
| AM-045 | Edit existing user | Search for a disposable user; Edit; change status/role; Save. | Existing values are shown and changes persist. |
| AM-046 | Cancel editing | Edit a user; change values; click Cancel. | No edits persist. |
| AM-047 | Edit duplicate username | For another user, change username to `Admin`; Save. | Duplicate is rejected and original remains. |
| AM-048 | Delete one user | Select a disposable user; click Delete; confirm. | User disappears and record count decreases. |
| AM-049 | Cancel delete | Click Delete for a user; cancel confirmation. | Record remains unchanged. |
| AM-050 | Bulk delete and login integration | Create/take two disposable users; bulk delete; log in with deleted credentials; log in as Admin. | Only selected users delete; deleted credentials fail; Admin remains functional. |

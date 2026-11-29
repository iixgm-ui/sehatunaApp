# Form Audit — V6

The form inventory and full interactive testing remain pending source-code review. Test every form, including modal and nested forms, against this checklist:

- Required fields cannot be blank or whitespace-only.
- Field-specific error messages and accessible announcements.
- Validate phone/email/date/time/number and logical limits where relevant.
- Date/time cannot be invalid or inconsistent with form rules.
- Selects must have a real selected option, not placeholder values.
- Keep entered data when validation fails.
- Prevent double submission; disable submit while processing.
- Confirm saved result only after successful persistence.
- Edit/delete paths confirm destructive changes and update all views.
- Form labels, hints, errors, and required states are screen-reader accessible.
- Large text and mobile keyboard must not obscure controls.

Priority flows:
1. Home attendance button → correct appointment status → post-appointment form → required answers → confirmation → persist and reflect on Home/Appointments.
2. Appointment create/edit → required fields → save and show on both pages.
3. Medication create/edit → required details → save and medication schedule updates.
4. Dose taken/postponed → confirm correct medication and scheduled dose → valid option → persist and update status.
5. Profile/preferences forms → validation and persistence.
6. Any other page-specific forms discovered during inventory.

No test pass is claimed until these flows are exercised in the running app.

# Isha Pranav Yogashala

A multi-page website for an online yoga studio, built for yoga learners (men and women) and their instructor. Plain HTML, CSS and JavaScript: no frameworks, no build step.

## Features

- Pages: Home, Programs, Schedule, Fees, Guidelines, Enroll and Instructor
- Two class phases: Mon–Fri and Sat & Sun, with batches shown as times
- Three fee tiers (3-Day Free Demo, Monthly, 3 Months); each pricing button pre-selects that plan on the enroll form
- Enrollment form with client-side validation; submissions are emailed through Web3Forms (set `formAccessKey` in `script.js`), so no phone number or email is in the code
- English / Telugu language toggle that translates the whole site
- Light / dark mode toggle
- Floating "Contact Instructor" button on mobile and desktop
- Responsive layout

## Project structure

| File | Purpose |
|---|---|
| `index.html`, `programs.html`, `schedule.html`, `fees.html`, `guidelines.html`, `enroll.html`, `instructor.html` | Pages |
| `styles.css` | Shared styles, including dark mode |
| `script.js` | Shared logic. The `CONFIG` object at the top holds the fees, schedule and contact details, so each is edited in one place |

## Run locally

Open `index.html` in a browser, or serve the folder:

```powershell
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Customize

Edit the `CONFIG` object at the top of `script.js` to change contact details, fees, batch timings and instructor information.

## Live site

https://navyathamula.github.io/isha-pranav-yoga/

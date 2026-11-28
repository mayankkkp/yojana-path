window.CATALOG = [
  {
    id: "nats",
    title: "National Apprenticeship Training Scheme",
    provider: "Ministry of Education",
    type: "Apprenticeship",
    abbr: "NATS",
    theme: "green",
    summary: "Find paid, on-the-job training that builds on your diploma or degree.",
    benefit: "A stipend during six to twelve months of practical training if an employer selects you.",
    intake: "registration",
    intakeNote: "Student enrolment is available on NATS 2.0. Each employer publishes its own disciplines, stipend, deadlines and selection rules.",
    source: "https://boatwr.education.gov.in/en/students/",
    apply: "https://nats.education.gov.in/student_register.php",
    verified: "2026-11-28",
    documents: [
      "Diploma or provisional certificate",
      "Aadhaar card",
      "Passport-size photograph",
      "First page of a bank passbook or bank statement for an Aadhaar-linked account"
    ],
    criteria: [
      { field: "education", test: "in", value: ["diploma", "degree"], label: "Completed diploma or degree", missing: "Add your highest completed qualification." }
    ],
    confirmations: [
      "Did you complete your qualifying diploma or degree at a recognised institution within the last five years?"
    ],
    steps: [
      "Register on NATS 2.0 with a personal mobile number and email address. Enter education, previous training and experience on the official portal.",
      "Search establishments offering training in your discipline and preferred location. Read the employer’s notice for qualification dates and experience limits.",
      "Apply to a listed opening and complete any additional steps required by the employer."
    ]
  },
  {
    id: "indianoil",
    title: "IndianOil Technician Apprenticeship",
    provider: "Indian Oil Corporation · Pipelines Division",
    type: "Apprenticeship",
    abbr: "IOCL",
    theme: "orange",
    summary: "Train in a listed engineering trade at an IndianOil Pipelines location in Uttar Pradesh.",
    benefit: "One year of workplace training with a monthly stipend for selected applicants.",
    intake: "open",
    opensOn: "2026-11-06",
    closesOn: "2026-12-05",
    intakeNote: "The published window is 6 November to 5 December 2026. Both the NATS and IndianOil applications are due by 5 December. IndianOil assesses age and qualifications as of 30 November.",
    source: "https://iocl.com/admin/img/Apprenticeships/Files/c1ee9de273284203b8546936356b9787.pdf",
    apply: "https://iocl.com/apprenticeships",
    verified: "2026-11-28",
    documents: [
      "Diploma or provisional certificate",
      "Semester mark sheets",
      "Class 10 certificate or mark sheet",
      "Passport-size photograph",
      "Scanned signature",
      "Reservation certificates, if claiming a relaxation"
    ],
    criteria: [
      { field: "education", test: "in", value: ["diploma"], label: "Diploma qualification for the technician route", missing: "Add your highest completed qualification." },
      { field: "branch", test: "in", value: ["mechanical", "electrical", "electronics"], label: "Mechanical, electrical or electronics-related diploma", missing: "Add your diploma branch." },
      { field: "marks", test: "min", value: 45, label: "Aggregate diploma marks of at least 45%", missing: "Add your aggregate diploma percentage." },
      { field: "experience", test: "in", value: ["none", "under1"], label: "Less than one year of experience after qualification", missing: "Add your work experience after qualification." },
      { field: "priorApprentice", test: "in", value: ["no"], label: "First apprenticeship under the Apprentices Act", missing: "Indicate whether you have previously trained as an apprentice." }
    ],
    confirmations: [
      "Are you an Indian national who meets the age limit on 30 November 2026? The usual range is 18–24. The upper limit rises by 3 years for OBC-NCL or 5 for SC/ST on reserved seats. PwBD relaxation is 10 years, with the applicable caste relaxation added.",
      "By 30 November 2026, will you have completed a recognised, full-time three-year diploma (including qualifying lateral entry) less than five years ago in an exact discipline listed in section B?",
      "Do you have at least 50% aggregate marks, or at least 45% as an SC, ST or PwBD applicant for a seat reserved for your category?",
      "Do you meet the notice’s limits on total training and work experience after qualification, current apprenticeship and higher professional qualifications?"
    ],
    steps: [
      "Read sections B, C, F and G of the Pipelines Division 2026 notice. Check the marks, age, higher-qualification and medical rules for your trade.",
      "Apply for one technician trade on NATS. Use establishment ID EWBKOC000079 for Eastern Region or NHRPPC000001 for Northern Region, depending on the UP location.",
      "Follow the Pipelines Division 2026 application link on IndianOil’s page. Complete Parts I and II with the same email, mobile and NATS number. Save the submitted form.",
      "If shortlisted, follow section I for original certificates, marks, bank and identity evidence, applicable category documents and medical verification."
    ]
  },
  {
    id: "rojgaar",
    title: "UP Rojgaar Sangam",
    provider: "Directorate of Training & Employment, Uttar Pradesh",
    type: "Employment service",
    abbr: "UP",
    theme: "blue",
    summary: "Explore district job fairs, local vacancies and career counselling through the state employment portal.",
    benefit: "Free jobseeker registration and access to participating employers and job fairs.",
    intake: "registration",
    intakeNote: "Jobseeker sign-up is available. The portal lists the dates and requirements for individual vacancies and fairs.",
    source: "https://rojgaarsangam.up.gov.in/faq",
    apply: "https://rojgaarsangam.up.gov.in/JobSeeker/JobSeekerLogin.aspx",
    verified: "2026-11-28",
    documents: [
      "Mobile number and email address",
      "Education and skills details"
    ],
    criteria: [
      { field: "state", test: "in", value: ["UP"], label: "Jobseeker in Uttar Pradesh", missing: "Add your state of residence." }
    ],
    confirmations: [],
    steps: [
      "Choose General job seeker if you have graduated. Final-year students can use the Campus Student route.",
      "Select your district, verify your contact details and complete your education and skills profile.",
      "Choose a vacancy or district job fair. Read its terms and apply through the portal."
    ]
  },
  {
    id: "ncs",
    title: "National Career Service",
    provider: "Ministry of Labour & Employment",
    type: "Employment service",
    abbr: "NCS",
    theme: "purple",
    summary: "Search jobs by location or skill, find a career counsellor and discover upcoming job fairs.",
    benefit: "Free job search, applications and career resources for registered jobseekers.",
    intake: "registration",
    intakeNote: "The national portal offers jobseeker registration. Each employer or fair sets its own requirements and closing date.",
    source: "https://ncs.gov.in/",
    apply: "https://ncs.gov.in/",
    verified: "2026-11-28",
    documents: [
      "Mobile number and email address",
      "Education and skills details"
    ],
    criteria: [
      { field: "age", test: "min", value: 14, label: "Age 14 or older for jobseeker registration", missing: "Add your age to check the registration rule." }
    ],
    confirmations: [],
    steps: [
      "Choose Jobseekers and select Login / Signup on the National Career Service portal.",
      "Verify your contact details and build your profile with your skills, qualifications and preferred location.",
      "Search vacancies or job fairs in Uttar Pradesh. Check the age and qualification requirements on each listing before applying."
    ]
  },
  {
    id: "pmvbry",
    title: "PM Viksit Bharat Rozgar Yojana",
    provider: "Employees’ Provident Fund Organisation",
    type: "First-job incentive",
    abbr: "EPFO",
    theme: "green",
    summary: "Check the first-time employee benefit when you move into formal employment with provident fund contributions.",
    benefit: "Up to ₹15,000 across two instalments, based on EPF wages and payroll contributions.",
    intake: "check",
    intakeNote: "Part A covers eligible first-time employees joining from 1 August 2025 through 31 July 2027. EPFO determines payment using the employer’s payroll filings.",
    source: "https://pmvbry.epfindia.gov.in/wp-content/themes/epfo-child/assets/images/PMVBRY-Final.pdf",
    apply: "https://pmvbry.epfindia.gov.in/",
    verified: "2026-11-28",
    documents: [
      "Universal Account Number (UAN)",
      "Aadhaar card",
      "Aadhaar-linked bank account enabled for direct benefit transfer"
    ],
    criteria: [
      { field: "employment", test: "in", value: ["employed"], label: "Currently employed", missing: "Add your employment status." }
    ],
    confirmations: [
      "Did you join your first EPF-contributing job between 1 August 2025 and 31 July 2027, with no earlier contribution to EPFO or an exempted provident fund trust?",
      "Was your gross monthly wage ₹1 lakh or less when you joined?",
      "Has your employer filed the required returns and contributions for six continuous months, or met the scheme’s seasonal-industry rule?"
    ],
    steps: [
      "Ask payroll to confirm your joining date, first-time EPF membership and contribution history.",
      "Use UMANG to generate or activate your UAN with Aadhaar face authentication. Check that your account can receive direct benefit transfers.",
      "Review the first instalment after six qualifying months. For the second instalment, complete the financial literacy programme and check that your employer filed twelve qualifying months of returns within eighteen months of joining."
    ]
  }
];

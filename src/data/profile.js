export const profile = {
  name: 'Firman Ardiansyah',
  headline: 'Software Engineer | Full Stack | Mobile',
  school: 'Software Engineering Technology (D4), Politeknik Negeri Padang',
  resumeUrl: 'https://drive.google.com/file/d/1AXDGmHGXUS4P_f7TxnMDkO8cXwvdGuDx/view?usp=sharing',
  portfolioUrl: 'https://drive.google.com/file/d/110Kedke5GGxKHxwooA-HNS0UTSYc3n_D/view?usp=sharing',
  email: 'ardiansyahfirman2004@gmail.com',
  github: 'https://github.com/Zephhyyrr',
  linkedin: 'https://www.linkedin.com/in/firman-ardiansyah-492637237/',
  instagram: 'https://instagram.com/firman.ard04'
};

// From the Experience section of the CV, newest first
export const experiences = [
  {
    role: 'Backend Developer Intern',
    company: 'PT Telkom Indonesia',
    unit: 'BSP (Big Data & Smart Platform) Tribe, BigBox AI',
    period: 'Aug – Dec 2025',
    points: [
      'Developed the backend API for the CMS feature of the BigBox AI DTP project.',
      'Built a License Plate Recognition model for the Surabaya City Government, from annotation and augmentation to modeling.',
      'Optimized the model with hyperparameter tuning and an F1-Score threshold search.'
    ],
    stack: ['Golang', 'Fiber', 'YOLO 11n', 'Roboflow']
  },
  {
    role: 'Mobile Development Cohort',
    company: 'Bangkit Academy',
    unit: 'Led by Google, GoTo, and Traveloka',
    period: 'Sep – Dec 2024',
    points: [
      'Studied basic to intermediate Android development with MVVM, machine learning integration, and RESTful APIs.',
      'Built DermaSeer, a skincare recommendation app with over 90% model accuracy, together with the Cloud Computing and Machine Learning cohorts.'
    ],
    stack: ['Kotlin', 'MVVM', 'RESTful API', 'Machine Learning']
  }
];

// Shown in Recruiter Mode. Titles must match the ones in projects.js
export const highlights = {
  // From the Skills section of the CV
  skillGroups: [
    { label: 'Mobile', items: ['Kotlin', 'Jetpack Compose', 'MVVM Architecture'] },
    { label: 'Backend', items: ['Golang', 'Express.js', 'Laravel', 'Python', 'TypeScript', 'Prisma'] },
    { label: 'Frontend', items: ['Vue.js', 'Nuxt.js', 'HTML', 'CSS', 'Bootstrap'] },
    { label: 'Database & Cloud', items: ['PostgreSQL', 'MySQL', 'Firebase'] },
    { label: 'Tools & Design', items: ['GitHub', 'Figma', 'Design', 'Video Editing', 'Microsoft Office'] },
    { label: 'Soft Skills', items: ['Public Speaking', 'Leadership', 'Team Management', 'Teamwork', 'Analytical Thinking'] }
  ],
  projectTitles: [
    'Mosque Financial Management Information System',
    'Rima Batombe',
    'License Plate Recognition (LPR) Surabaya'
  ],
  certificateTitles: [
    'Bangkit Distinction Graduate Mobile Development Cohort 2024 Batch 2',
    'Menjadi Android Developer Expert',
    'Belajar Membuat Aplikasi Android dengan Jetpack Compose'
  ]
};

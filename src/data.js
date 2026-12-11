export const PROFILE = {
  name: 'Sindhuja Naragam',
  first: 'Sindhuja',
  tagline: 'AI & ML Student | Aspiring Data Scientist | Building Data-Driven Solutions',
  location: 'Kakinada, Andhra Pradesh, India',
  college: 'Aditya University',
  degree: 'B.Tech in Artificial Intelligence & Machine Learning',
  years: '2024 – 2028 (expected)',
  cgpa: '8.37',
  interests: ['Machine Learning', 'Generative AI'],
  email: 'sindhuja.naragam1903@gmail.com',
  linkedin: 'https://www.linkedin.com/in/sindhuja-naragam-b306b4364/',
  github: 'https://github.com/sindhujanaragam',
  resume: './Sindhuja_Naragam_Resume.pdf',
  // Optional: paste your Formspree endpoint here, e.g. https://formspree.io/f/xxxxxxx
  formEndpoint: 'https://formspree.io/f/xoewejov',
  roles: [
    'Data Scientist Intern',
    'Data Analyst Intern',
    'Machine Learning Engineer Intern',
    'AI/ML Intern',
    'Python Developer Intern',
  ],
  about: [
    'I am an enthusiastic B.Tech student specializing in Artificial Intelligence and Machine Learning at Aditya University, passionate about data science, data analytics and building intelligent solutions.',
    'I have hands-on experience with Python, SQL, machine learning, data visualization and exploratory data analysis. During my internship at ONGC, I gained exposure to industrial IT & OT technologies and data-driven decision-making.',
    'I enjoy turning raw data into meaningful insights and building machine learning solutions for real-world problems. I am always eager to learn new technologies and collaborate on innovative projects.',
  ],
}

export const PROJECTS = [
  {
    id: 'ongc',
    brand: 'ONGC Analytics',
    title: 'Industrial Data Analytics Dashboard',
    headline: ['Industrial data,', 'made readable.'],
    color: '#38bdf8',
    role: 'Data analytics + ML',
    year: '2026',
    stats: [
      ['410', 'rows analysed'],
      ['0.63', 'R² of revenue model'],
    ],
    text:
      'A Flask dashboard built on an ONGC-style operational dataset to analyse oil and gas production and business performance. It offers interactive KPIs, region and year filters, revenue vs cost comparisons, downtime and safety analytics, and a Linear Regression model that predicts revenue and reports R², MAE and RMSE.',
    stack: ['Python', 'Flask', 'Pandas', 'Scikit-learn', 'Linear Regression', 'HTML', 'CSS', 'JavaScript', 'Render'],
    live: 'https://ongc-industrial-analytics-dashboard.onrender.com',
    github: 'https://github.com/sindhujanaragam/ONGC_Industrial_Analytics_Dashboard',
    images: ['ongc-1', 'ongc-2', 'ongc-3', 'ongc-4', 'ongc-5'],
  },
  {
    id: 'disease',
    brand: 'Smart Disease Prediction',
    title: 'Ensemble ML risk estimator',
    headline: ['Understand your', 'health signals.'],
    color: '#7dd3fc',
    role: 'Machine learning + web app',
    year: '2026',
    stats: [
      ['2', 'ensemble models compared'],
      ['2', 'conditions covered'],
    ],
    text:
      'A web app that estimates heart disease and diabetes risk with Voting and Stacking classifiers. It shows probability scores, groups risk into Low, Moderate and High, and includes a What-If simulator to see how changing health parameters moves the estimate. Educational use only, not a diagnosis.',
    stack: ['Python', 'Flask', 'Scikit-learn', 'NumPy', 'Joblib', 'Bootstrap', 'JavaScript', 'Vercel'],
    live: 'https://smartdiseasepredictionml.vercel.app',
    github: 'https://github.com/sindhujanaragam/Smart_Disease_Prediction_-ML-',
    images: ['disease-1', 'disease-2'],
  },
  {
    id: 'inbox',
    brand: 'Inbox Guard',
    title: 'SMS spam detection',
    headline: ["Know what's in", 'your message.'],
    color: '#67e8f9',
    role: 'NLP classifier + REST API',
    year: '2026',
    stats: [
      ['511', 'training examples'],
      ['256', 'spam examples'],
    ],
    text:
      'A machine learning web app that labels SMS messages as Spam, Ham or Uncertain. It uses TF-IDF vectorization with Multinomial Naive Bayes, shows the model confidence, offers sample messages for quick testing, and serves predictions through a Flask REST API.',
    stack: ['Python', 'Flask', 'Pandas', 'Scikit-learn', 'TF-IDF', 'Naive Bayes', 'JavaScript', 'Vercel'],
    live: 'https://sms-spam-detection-jmc5ln90e-sindhu-ff9f.vercel.app',
    github: 'https://github.com/sindhujanaragam/SMS-Spam-Detection',
    images: ['spam-1'],
  },
  {
    id: 'foodfusion',
    brand: 'FoodFusion',
    title: 'Food delivery system',
    headline: ['Good food,', 'delivered your way.'],
    color: '#93c5fd',
    role: 'Full-stack development',
    year: '2026',
    stats: [
      ['3', 'role panels'],
      ['Live', 'map tracking'],
    ],
    text:
      'A full-stack food delivery platform with separate customer, admin and delivery-partner interfaces. Customers browse restaurants, build multi-restaurant carts, order and track deliveries on a Leaflet and OpenStreetMap map. Built with Java Spring Boot, MongoDB and REST APIs, with simulated UPI, card and cash-on-delivery payments.',
    stack: ['Java 17', 'Spring Boot', 'MongoDB', 'REST API', 'Leaflet', 'OpenStreetMap', 'JavaScript', 'Vercel', 'Render'],
    live: 'https://foodfusion-hu2ibyz9c-sindhu-ff9f.vercel.app',
    github: 'https://github.com/sindhujanaragam/FoodFusion---Food-Delivery-System',
    images: ['food-1', 'food-2', 'food-3'],
  },
  {
    id: 'event',
    brand: 'Event Sphere',
    title: 'College event registration portal',
    headline: ['Every campus event,', 'one place.'],
    color: '#a5b4fc',
    role: 'Full-stack development',
    year: '2026',
    stats: [
      ['JWT', 'secured auth'],
      ['2', 'roles: student, admin'],
    ],
    text:
      'A full-stack portal that simplifies college event management. Students browse events, register, cancel and see participant counts. Admins create, update and delete events and track registrations, with an analytics view of participation. Uses REST APIs, JWT authentication and MongoDB.',
    stack: ['HTML5', 'CSS3', 'JavaScript', 'Node.js', 'Express.js', 'MongoDB', 'Mongoose', 'JWT', 'Render'],
    live: 'https://event-registration-portal-ishe.onrender.com',
    github: 'https://github.com/sindhujanaragam/Event-Registration-Portal',
    images: ['event-1', 'event-2', 'event-3'],
  },
]

export const ALSO_BUILT = {
  title: 'Online Voting System',
  text: 'Secure voting app in Java and JDBC with vote validation, duplicate-vote prevention and result generation, backed by a database.',
  stack: ['Java', 'JDBC', 'SQL'],
}

export const EXPERIENCE = {
  company: 'ONGC, Eastern Offshore Asset',
  place: 'Kakinada',
  role: 'Data Analytics Intern',
  period: 'May 2026 – Jul 2026',
  topic: 'Familiarization with IT & OT Technologies at ONGC',
  points: [
    'Industrial data collection, analysis, visualization and reporting.',
    'Exposure to SCADA and OT environments in the oil and gas industry.',
    'Data-driven decision-making in a large industrial setting.',
  ],
  certificate: 'img/certs/ongc.jpg',
}

export const ACHIEVEMENTS = [
  {
    title: 'Google Cloud Digital Campus 2.0, HackSprint 2K25',
    when: 'Dec 2025',
    text: 'Built a web app that calculates a person’s daily carbon footprint and suggests changes to everyday activities to reduce it.',
  },
  {
    title: 'CGPA 8.37',
    when: 'B.Tech AI & ML, Aditya University',
    text: 'Consistent academic performance while building and shipping five deployed projects.',
  },
]

export const SKILLS = [
  { group: 'Programming', items: ['Python', 'Java', 'C', 'C++'] },
  { group: 'Data Analytics', items: ['SQL', 'Power BI', 'Excel', 'EDA', 'Data Visualization'] },
  { group: 'Machine Learning', items: ['Scikit-learn', 'Naive Bayes', 'Random Forest', 'TF-IDF'] },
  { group: 'Databases', items: ['MongoDB', 'SQL'] },
  { group: 'Tools', items: ['Git', 'GitHub', 'Jupyter Notebook', 'VS Code'] },
]

export const CERTS = [
  {
    id: 'ongc',
    title: 'ONGC Internship',
    full: 'Familiarization with IT & OT Technologies at ONGC',
    issuer: 'ONGC · Eastern Offshore Asset',
    date: 'Jul 2026',
    img: 'img/certs/ongc.jpg',
    portrait: true,
  },
  {
    id: 'powerbi',
    title: 'Master Microsoft Power BI',
    full: 'Learning Path · 12 h 9 min',
    issuer: 'LinkedIn Learning',
    date: 'Oct 2026',
    img: 'img/certs/powerbi.jpg',
  },
  {
    id: 'java',
    title: 'Oracle Java Foundations',
    full: 'Course · 7 h 17 min',
    issuer: 'LinkedIn Learning',
    date: 'Oct 2026',
    img: 'img/certs/java.jpg',
  },
  {
    id: 'networks',
    title: 'Computer Networks',
    full: 'Course certificate',
    issuer: 'Aditya University via Coursera',
    date: 'Jul 2026',
    img: 'img/certs/networks.jpg',
    verify: 'https://coursera.org/verify/8MTJ9WM093C7',
  },
  {
    id: 'excel',
    title: 'Excel for Data Analysis',
    full: 'Essential Skills & Techniques',
    issuer: 'IBM via Coursera',
    date: 'Dec 2025',
    img: 'img/certs/excel.jpg',
    verify: 'https://coursera.org/verify/3CVG270Q7LV1',
  },
  {
    id: 'ibmai',
    title: 'Getting Started with AI',
    full: 'IBM SkillsBuild badge',
    issuer: 'IBM SkillsBuild',
    date: 'Jan 2026',
    img: 'img/certs/ibmai.jpg',
    verify: 'https://www.credly.com/badges/590cc9de-7ca4-428a-b713-298256d15d96',
  },
  {
    id: 'hacksprint',
    title: 'Google Cloud HackSprint 2K25',
    full: 'Digital Campus 2.0 · Participation',
    issuer: 'Google Cloud × Aditya University',
    date: 'Dec 2025',
    img: 'img/certs/hacksprint.jpg',
  },
]

// To add a certificate: put the PDF in your certificates folder and run
//   npm run certs -- "<folder>"
// then add an entry below. `id` is the file name in lowercase with dashes.

export type Certificate = {
  id: string;
  title: string;
  issuer: string;
  category: 'AI & Cloud' | 'Networking' | 'Security' | 'Programming' | 'CS Theory' | 'Achievement';
  date: string;
  file?: string; // defaults to /certificates/<id>.pdf
  thumb?: string; // defaults to /certificates/<id>.webp
  verify?: string;
  highlight?: boolean;
};

export const certificates: Certificate[] = [
  { id: 'oracle-cloud-infrastructure-2025-data-science-professional', title: 'OCI 2025 Data Science Professional', issuer: 'Oracle', category: 'AI & Cloud', date: 'Oct 2025', highlight: true },
  { id: 'oracle-cloud-infrastructure-2025-ai-foundations-associate', title: 'OCI 2025 AI Foundations Associate', issuer: 'Oracle', category: 'AI & Cloud', date: 'Oct 2025', highlight: true },
  { id: 'deloitte-internship-certification', title: 'Cyber Job Simulation', issuer: 'Deloitte · Forage', category: 'Security', date: 'Nov 2025', highlight: true },
  { id: 'build-generative-ai-apps-and-solutions-with-no-code-tools', title: 'Build Generative AI Apps with No-Code Tools', issuer: 'Infosys Springboard', category: 'AI & Cloud', date: 'Aug 2025', verify: 'https://verify.onwingspan.com' },
  { id: 'chatgpt-4-prompt-engineering-chatgpt-generative-ai-llm', title: 'ChatGPT-4 Prompt Engineering: Generative AI & LLM', issuer: 'Infosys Springboard', category: 'AI & Cloud', date: 'Aug 2025', verify: 'https://verify.onwingspan.com' },
  { id: 'summer-internship-certificate-cpp-dsa', title: 'Fundamentals of Data Structures using C++ (Grade A)', issuer: 'LPU · Centre for Professional Enhancement', category: 'Programming', date: 'Jul 2025' },
  { id: 'privacy-and-security-in-online-social-media', title: 'Privacy & Security in Online Social Media', issuer: 'NPTEL', category: 'Security', date: 'Apr 2025', highlight: true },
  { id: 'incident-response-and-digital-forensics', title: 'Incident Response and Digital Forensics', issuer: 'IBM · Coursera', category: 'Security', date: 'Dec 2024', verify: 'https://coursera.org/verify/JMJMXFKGMR5W' },
  { id: 'computer-communication', title: 'Computer Communications Specialization', issuer: 'University of Colorado · Coursera', category: 'Networking', date: 'Oct 2024', highlight: true },
  { id: 'packet-switching-networks-and-algorithms', title: 'Packet Switching Networks and Algorithms', issuer: 'University of Colorado · Coursera', category: 'Networking', date: 'Oct 2024', verify: 'https://coursera.org/verify/5J8Y7YELS4UK' },
  { id: 'tcp-ip-and-advanced-topics', title: 'TCP/IP and Advanced Topics', issuer: 'University of Colorado · Coursera', category: 'Networking', date: 'Oct 2024', verify: 'https://coursera.org/verify/RMQIZT5X3OWS' },
  { id: 'peer-to-peer-protocols-and-local-area-networks', title: 'Peer-to-Peer Protocols and LANs', issuer: 'University of Colorado · Coursera', category: 'Networking', date: 'Oct 2024', verify: 'https://coursera.org/verify/179HZUE9WL97' },
  { id: 'fundamentals-of-network-communication', title: 'Fundamentals of Network Communication', issuer: 'University of Colorado · Coursera', category: 'Networking', date: 'Sep 2024', verify: 'https://coursera.org/verify/L5EGLDPL105C' },
  { id: 'digital-systems-from-logic-gates-to-processors', title: 'Digital Systems: From Logic Gates to Processors', issuer: 'UAB · Coursera', category: 'CS Theory', date: 'Sep 2024' },
  { id: 'the-bits-and-bytes-of-computer-networking', title: 'The Bits and Bytes of Computer Networking', issuer: 'Google · Coursera', category: 'Networking', date: 'Sep 2024', verify: 'https://coursera.org/verify/9UJOB79JQXNB', highlight: true },
  { id: 'introduction-to-hardware-and-operating-systems', title: 'Introduction to Hardware and Operating Systems (Honors)', issuer: 'IBM · Coursera', category: 'CS Theory', date: 'Sep 2024', verify: 'https://coursera.org/verify/14AE65A9R94I' },
  { id: 'computational-theory-language-principle-finite-automata-theory', title: 'Computational Theory: Language Principle & Finite Automata', issuer: 'Infosys Springboard', category: 'CS Theory', date: 'Aug 2025', verify: 'https://verify.onwingspan.com' },
  { id: 'computational-theory-using-turing-transducers-complexity-classes', title: 'Computational Theory: Turing, Transducers & Complexity Classes', issuer: 'Infosys Springboard', category: 'CS Theory', date: 'Aug 2025', verify: 'https://verify.onwingspan.com' },
  { id: 'dsa-certificate-iamneo', title: 'Data Structures and Algorithms (72 h)', issuer: 'iamneo · LPU', category: 'Programming', date: 'Dec 2024' },
  { id: 'opps-c-certificate-iamneo', title: 'Object Oriented Programming (72 h)', issuer: 'iamneo · LPU', category: 'Programming', date: 'Dec 2024' },
  { id: 'responsive-web-design-freecodecamp', title: 'Responsive Web Design', issuer: 'freeCodeCamp', category: 'Programming', date: 'Jul 2024' },
  { id: 'c-certificate-iamneo', title: 'Computer Programming (72 h)', issuer: 'iamneo · LPU', category: 'Programming', date: 'May 2024' },
  { id: 'hackathon-certificate', title: 'Code-A-Haunt 24-hour Hackathon', issuer: 'CodingBlocks LPU', category: 'Achievement', date: 'Mar 2024', verify: 'https://verification.givemycertificate.com/v/a78e39a6-4347-49ce-803c-cf49203a2001' },
  { id: 'java-programing-certificate', title: 'Java Programming for Complete Beginners', issuer: 'Udemy · in28Minutes', category: 'Programming', date: 'Jan 2024', verify: 'https://ude.my/UC-d823996e-e383-41d6-ae5f-b2d443f1d166' },
  { id: 'vedic-maths-certificate', title: 'Vedic Maths Masterclass', issuer: 'Udemy', category: 'Achievement', date: 'Oct 2023', verify: 'https://ude.my/UC-b4c3caf1-52ba-4da2-baf7-40e7ae3fbe46' },
  { id: 'army-certificate', title: 'All-India Merit Scholarship (Class X)', issuer: 'Army Welfare Education Society', category: 'Achievement', date: 'Feb 2021', file: '/certificates/army-certificate.jpg', thumb: '/certificates/army-certificate.jpg' },
];

export const certFile = (c: Certificate) => c.file ?? `/certificates/${c.id}.pdf`;
export const certThumb = (c: Certificate) => c.thumb ?? `/certificates/${c.id}.webp`;

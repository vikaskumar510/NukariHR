export type Employee = {
  id: string;
  name: string;
  title: string;
  department: 'Engineering' | 'Sales' | 'Marketing' | 'HR' | 'Design';
  email: string;
  phone: string;
  status: 'Active' | 'On Leave' | 'Terminated';
  avatarUrl: string;
  performanceScore: number;
  lastReview: string;
  nextReview: string;
  onboardingStatus: 'Completed' | 'In Progress' | 'Not Started';
  companyName: string;
};

export type TimeOffRequest = {
  id: string;
  employeeId: string;
  startDate: string;
  endDate: string;
  type: 'Vacation' | 'Sick Leave' | 'Personal';
  status: 'Approved' | 'Pending' | 'Denied';
};

export type OnboardingTask = {
  id: string;
  title: string;
  completed: boolean;
};

export type Document = {
  id: string;
  employeeId: string;
  name: string;
  category: string;
  uploadDate: string;
}

export type Payslip = {
  id: string;
  employeeId: string;
  month: string;
  year: number;
  grossSalary: number;
  deductions: number;
  netSalary: number;
  fileUrl: string;
};

export type Attendance = {
  date: string; // YYYY-MM-DD
  status: 'Present' | 'Absent' | 'Half-day' | 'On Leave';
}

export const employees: Employee[] = [
  {
    id: '1',
    name: 'Olivia Martinez',
    title: 'Senior Frontend Developer',
    department: 'Engineering',
    email: 'olivia.m@nukari.com',
    phone: '123-456-7890',
    status: 'Active',
    avatarUrl: 'https://picsum.photos/seed/avatar1/100/100',
    performanceScore: 4.8,
    lastReview: '2024-03-15',
    nextReview: '2024-09-15',
    onboardingStatus: 'Completed',
    companyName: 'Nukari',
  },
  {
    id: '2',
    name: 'Benjamin Carter',
    title: 'Product Manager',
    department: 'Engineering',
    email: 'ben.c@nukari.com',
    phone: '123-456-7891',
    status: 'Active',
    avatarUrl: 'https://picsum.photos/seed/avatar2/100/100',
    performanceScore: 4.5,
    lastReview: '2024-01-20',
    nextReview: '2024-07-20',
    onboardingStatus: 'Completed',
    companyName: 'Nukari',
  },
  {
    id: '3',
    name: 'Sophia Nguyen',
    title: 'Sales Director',
    department: 'Sales',
    email: 'sophia.n@nukari.com',
    phone: '123-456-7892',
    status: 'Active',
    avatarUrl: 'https://picsum.photos/seed/avatar3/100/100',
    performanceScore: 4.9,
    lastReview: '2024-04-10',
    nextReview: '2024-10-10',
    onboardingStatus: 'Completed',
    companyName: 'Nukari',
  },
  {
    id: '4',
    name: 'Liam Rodriguez',
    title: 'UX/UI Designer',
    department: 'Design',
    email: 'liam.r@nukari.com',
    phone: '123-456-7893',
    status: 'On Leave',
    avatarUrl: 'https://picsum.photos/seed/avatar4/100/100',
    performanceScore: 4.2,
    lastReview: '2024-02-01',
    nextReview: '2024-08-01',
    onboardingStatus: 'Completed',
    companyName: 'Innovate Inc',
  },
  {
    id: '5',
    name: 'Ava Thompson',
    title: 'Marketing Specialist',
    department: 'Marketing',
    email: 'ava.t@nukari.com',
    phone: '123-456-7894',
    status: 'Active',
    avatarUrl: 'https://picsum.photos/seed/avatar5/100/100',
    performanceScore: 4.6,
    lastReview: '2024-05-05',
    nextReview: '2024-11-05',
    onboardingStatus: 'Completed',
    companyName: 'Nukari',
  },
  {
    id: '6',
    name: 'Noah Kim',
    title: 'HR Generalist',
    department: 'HR',
    email: 'noah.k@nukari.com',
    phone: '123-456-7895',
    status: 'Active',
    avatarUrl: 'https://picsum.photos/seed/avatar6/100/100',
    performanceScore: 4.3,
    lastReview: '2024-06-01',
    nextReview: '2024-12-01',
    onboardingStatus: 'Completed',
    companyName: 'Nukari',
  },
  {
    id: '7',
    name: 'Isabella Garcia',
    title: 'Junior Backend Developer',
    department: 'Engineering',
    email: 'isabella.g@nukari.com',
    phone: '123-456-7896',
    status: 'Active',
    avatarUrl: 'https://picsum.photos/seed/avatar7/100/100',
    performanceScore: 0,
    lastReview: 'N/A',
    nextReview: '2024-12-15',
    onboardingStatus: 'In Progress',
    companyName: 'Innovate Inc',
  },
  {
    id: '8',
    name: 'Mason Patel',
    title: 'Account Executive',
    department: 'Sales',
    email: 'mason.p@nukari.com',
    phone: '123-456-7897',
    status: 'Active',
    avatarUrl: 'https://picsum.photos/seed/avatar8/100/100',
    performanceScore: 0,
    lastReview: 'N/A',
    nextReview: '2025-01-10',
    onboardingStatus: 'In Progress',
    companyName: 'Nukari',
  },
];

export const timeOffRequests: TimeOffRequest[] = [
  {
    id: '1',
    employeeId: '4',
    startDate: '2024-07-20',
    endDate: '2024-07-28',
    type: 'Vacation',
    status: 'Approved',
  },
  {
    id: '2',
    employeeId: '2',
    startDate: '2024-08-01',
    endDate: '2024-08-05',
    type: 'Vacation',
    status: 'Pending',
  },
  {
    id: '3',
    employeeId: '5',
    startDate: '2024-07-15',
    endDate: '2024-07-15',
    type: 'Sick Leave',
    status: 'Approved',
  },
  {
    id: '4',
    employeeId: '1',
    startDate: '2024-09-02',
    endDate: '2024-09-02',
    type: 'Personal',
    status: 'Pending',
  },
    {
    id: '5',
    employeeId: '3',
    startDate: '2024-08-15',
    endDate: '2024-08-22',
    type: 'Vacation',
    status: 'Denied',
  },
];

export const onboardingTasks = {
  '7': [
    { id: 't1', title: 'Complete HR paperwork (W-4, I-9)', completed: true },
    { id: 't2', title: 'Set up company email and accounts', completed: true },
    { id: 't3', title: 'Review company handbook', completed: false },
    { id: 't4', title: 'Introduction to team members', completed: false },
    { id: 't5', title: 'Complete security training', completed: false },
  ],
  '8': [
    { id: 't1', title: 'Complete HR paperwork (W-4, I-9)', completed: true },
    { id: 't2', title: 'Set up company email and accounts', completed: false },
    { id: 't3', title: 'Review company handbook', completed: false },
    { id: 't4', title: 'Introduction to team members', completed: false },
    { id: 't5', title: 'Complete sales training module', completed: false },
  ],
} as Record<string, OnboardingTask[]>;

export const documents: Document[] = [
    { id: 'doc1', employeeId: '1', name: 'Employment Agreement', category: 'Legal', uploadDate: '2023-01-15'},
    { id: 'doc2', employeeId: '1', name: 'W-4 (2023)', category: 'Payroll', uploadDate: '2023-01-16'},
    { id: 'doc3', employeeId: '1', name: 'Employee Handbook Acknowledgement', category: 'HR', uploadDate: '2023-01-16'},
    { id: 'doc4', employeeId: '2', name: 'Employment Agreement', category: 'Legal', uploadDate: '2022-11-20'},
    { id: 'doc5', employeeId: '2', name: 'W-4 (2022)', category: 'Payroll', uploadDate: '2022-11-21'},
];

export const payslips: Payslip[] = [
    { id: 'ps1', employeeId: '1', month: 'June', year: 2024, grossSalary: 6000, deductions: 800, netSalary: 5200, fileUrl: '#' },
    { id: 'ps2', employeeId: '1', month: 'May', year: 2024, grossSalary: 6000, deductions: 800, netSalary: 5200, fileUrl: '#' },
    { id: 'ps3', employeeId: '2', month: 'June', year: 2024, grossSalary: 7500, deductions: 1200, netSalary: 6300, fileUrl: '#' },
    { id: 'ps4', employeeId: '3', month: 'June', year: 2024, grossSalary: 9000, deductions: 1500, netSalary: 7500, fileUrl: '#' },
    { id: 'ps5', employeeId: '4', month: 'June', year: 2024, grossSalary: 5000, deductions: 700, netSalary: 4300, fileUrl: '#' },
    { id: 'ps6', employeeId: '5', month: 'June', year: 2024, grossSalary: 5500, deductions: 750, netSalary: 4750, fileUrl: '#' },
    { id: 'ps7', employeeId: '6', month: 'June', year: 2024, grossSalary: 5800, deductions: 780, netSalary: 5020, fileUrl: '#' },
];

const generateRandomAttendance = (employeeId: string, year: number, month: number): Attendance[] => {
    const records: Attendance[] = [];
    const daysInMonth = new Date(year, month, 0).getDate();
    const statuses: Attendance['status'][] = ['Present', 'Present', 'Present', 'Present', 'Present', 'Absent', 'Half-day'];

    for (let day = 1; day <= daysInMonth; day++) {
        const date = new Date(year, month - 1, day);
        const dayOfWeek = date.getDay();

        if (dayOfWeek === 0 || dayOfWeek === 6) { // Skip weekends
            continue;
        }

        const status = statuses[Math.floor(Math.random() * statuses.length)];
        records.push({
            date: date.toISOString().split('T')[0],
            status,
        });
    }
    return records;
}

export const attendanceData: Record<string, Attendance[]> = employees.reduce((acc, employee) => {
    acc[employee.id] = generateRandomAttendance(employee.id, 2024, 7); // July 2024
    return acc;
}, {} as Record<string, Attendance[]>);

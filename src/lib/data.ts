export type Employee = {
  id: string;
  name: string;
  title: string;
  department: 'Engineering' | 'Sales' | 'Marketing' | 'HR' | 'Design' | 'Finance';
  email: string;
  phone: string;
  status: 'Active' | 'On Leave' | 'Terminated';
  avatarUrl: string;
  performanceScore: number;
  lastReview: string;
  nextReview: string;
  onboardingStatus: 'Completed' | 'In Progress' | 'Not Started';
  companyName: string;
  companyId: string;
  firstName?: string;
  lastName?: string;
  demoDataSeeded?: boolean;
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

// All data will now be fetched from Firestore.
export const employees: Employee[] = [];
export const timeOffRequests: TimeOffRequest[] = [];
export const onboardingTasks: Record<string, OnboardingTask[]> = {};
export const documents: Document[] = [];
export const payslips: Payslip[] = [];
export const attendanceData: Record<string, Attendance[]> = {};

import type { Employee, Shift, SwapRequest } from '../../types';

export const mockEmployees: Employee[] = [
  { id: 'e001', name: '王收银', gender: 'female', age: 28, phone: '13800000001', position: '收银员', storeId: 'store001', storeName: '中心店', hireDate: '2021-03-15', status: 'on', salary: 4500 },
  { id: 'e002', name: '刘收银', gender: 'male', age: 25, phone: '13800000002', position: '收银员', storeId: 'store001', storeName: '中心店', hireDate: '2022-06-20', status: 'on', salary: 4200 },
  { id: 'e003', name: '李理货', gender: 'male', age: 32, phone: '13800000003', position: '理货员', storeId: 'store001', storeName: '中心店', hireDate: '2020-01-10', status: 'on', salary: 4000 },
  { id: 'e004', name: '张理货', gender: 'female', age: 30, phone: '13800000004', position: '理货员', storeId: 'store001', storeName: '中心店', hireDate: '2021-08-05', status: 'on', salary: 4000 },
  { id: 'e005', name: '陈保洁', gender: 'female', age: 45, phone: '13800000005', position: '保洁员', storeId: 'store001', storeName: '中心店', hireDate: '2019-05-12', status: 'on', salary: 3200 },
  { id: 'e006', name: '周保安', gender: 'male', age: 48, phone: '13800000006', position: '保安员', storeId: 'store001', storeName: '中心店', hireDate: '2018-11-20', status: 'on', salary: 3500 },
  { id: 'e007', name: '孙店长', gender: 'male', age: 38, phone: '13800000007', position: '店长', storeId: 'store001', storeName: '中心店', hireDate: '2017-02-28', status: 'on', salary: 8000 },
  { id: 'e008', name: '吴副店长', gender: 'female', age: 35, phone: '13800000008', position: '副店长', storeId: 'store001', storeName: '中心店', hireDate: '2019-09-15', status: 'leave', salary: 6500 },
  { id: 'e009', name: '郑采购', gender: 'male', age: 40, phone: '13800000009', position: '采购员', storeId: 'store001', storeName: '中心店', hireDate: '2018-04-10', status: 'on', salary: 5500 },
  { id: 'e010', name: '赵收银', gender: 'female', age: 23, phone: '13800000010', position: '收银员', storeId: 'store001', storeName: '中心店', hireDate: '2023-07-01', status: 'off', salary: 3800 },
];

export const generateShifts = (storeId: string, weekStart: string): Shift[] => {
  const days = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
  const shiftTypes: ('早班' | '中班' | '晚班')[] = ['早班', '中班', '晚班'];
  const shiftTimes = {
    '早班': { start: '07:00', end: '15:00' },
    '中班': { start: '11:00', end: '19:00' },
    '晚班': { start: '14:00', end: '22:00' },
  };
  const shifts: Shift[] = [];
  let shiftId = 0;

  const baseDate = new Date(weekStart);

  for (let day = 0; day < 7; day++) {
    const currentDate = new Date(baseDate);
    currentDate.setDate(baseDate.getDate() + day);
    const dateStr = currentDate.toISOString().split('T')[0];

    mockEmployees.forEach((emp, empIdx) => {
      if (emp.status === 'leave') return;

      const shiftType = shiftTypes[(day + empIdx) % 3];
      if (Math.random() > 0.3) {
        shifts.push({
          id: `sh${String(++shiftId).padStart(3, '0')}`,
          employeeId: emp.id,
          employeeName: emp.name,
          position: emp.position,
          storeId,
          date: dateStr,
          shiftType,
          startTime: shiftTimes[shiftType].start,
          endTime: shiftTimes[shiftType].end,
          status: day < 2 ? 'completed' : 'scheduled',
        });
      }
    });
  }

  return shifts;
};

export const mockSwapRequests: SwapRequest[] = [
  {
    id: 'sw001',
    requesterId: 'e001',
    requesterName: '王收银',
    targetId: 'e002',
    targetName: '刘收银',
    originalDate: '2024-01-17',
    originalShift: '早班',
    targetDate: '2024-01-18',
    targetShift: '中班',
    reason: '家中有事需要调班',
    status: 'pending',
    createTime: '2024-01-15 09:00:00',
  },
  {
    id: 'sw002',
    requesterId: 'e003',
    requesterName: '李理货',
    targetId: 'e004',
    targetName: '张理货',
    originalDate: '2024-01-16',
    originalShift: '晚班',
    targetDate: '2024-01-16',
    targetShift: '早班',
    reason: '晚上有课程需要调班',
    status: 'pending',
    createTime: '2024-01-14 16:30:00',
  },
  {
    id: 'sw003',
    requesterId: 'e010',
    requesterName: '赵收银',
    targetId: 'e001',
    targetName: '王收银',
    originalDate: '2024-01-13',
    originalShift: '中班',
    targetDate: '2024-01-14',
    targetShift: '早班',
    reason: '身体不适',
    status: 'approved',
    createTime: '2024-01-12 10:00:00',
  },
];

export const mockVisitorForecast = [
  { date: '2024-01-08', forecast: 820, actual: 785 },
  { date: '2024-01-09', forecast: 750, actual: 762 },
  { date: '2024-01-10', forecast: 880, actual: 910 },
  { date: '2024-01-11', forecast: 900, actual: 876 },
  { date: '2024-01-12', forecast: 950, actual: 985 },
  { date: '2024-01-13', forecast: 1100, actual: 1156 },
  { date: '2024-01-14', forecast: 1200, actual: 1189 },
  { date: '2024-01-15', forecast: 850, actual: 856 },
  { date: '2024-01-16', forecast: 800 },
  { date: '2024-01-17', forecast: 830 },
  { date: '2024-01-18', forecast: 920 },
  { date: '2024-01-19', forecast: 960 },
  { date: '2024-01-20', forecast: 1150 },
  { date: '2024-01-21', forecast: 1250 },
];

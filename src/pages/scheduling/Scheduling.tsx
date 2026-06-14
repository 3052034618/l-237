import { useState, useEffect, useMemo } from 'react';
import {
  Button,
  Segmented,
  Table,
  Card,
  List,
  Modal,
  Form,
  Select,
  Input,
  App as AntdApp,
  Space,
  Tag,
  Tooltip,
  Row,
  Col,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  Plus,
  Users,
  Sun,
  Sunset,
  Moon,
  Coffee,
  Check,
  X,
  User,
  Clock,
  ArrowRightLeft,
  CalendarDays,
} from 'lucide-react';
import { useSchedulingStore } from '@/store/scheduling.store';
import StatusBadge from '@/components/common/StatusBadge';
import type { Shift, Employee, SwapRequest } from '@/types';
import dayjs from 'dayjs';

const { TextArea } = Input;

const shiftConfig: Record<string, { label: string; icon: React.ElementType; className: string; bgColor: string }> = {
  早班: {
    label: '早班',
    icon: Sun,
    className: 'text-amber-700',
    bgColor: 'bg-amber-100 hover:bg-amber-200',
  },
  中班: {
    label: '中班',
    icon: Sunset,
    className: 'text-blue-700',
    bgColor: 'bg-blue-100 hover:bg-blue-200',
  },
  晚班: {
    label: '晚班',
    icon: Moon,
    className: 'text-indigo-700',
    bgColor: 'bg-indigo-100 hover:bg-indigo-200',
  },
  休息: {
    label: '休息',
    icon: Coffee,
    className: 'text-gray-500',
    bgColor: 'bg-gray-100 hover:bg-gray-200',
  },
};

const weekDays = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];

export default function Scheduling() {
  const { message, modal } = AntdApp.useApp();
  const [weekOffset, setWeekOffset] = useState(0);
  const [viewMode, setViewMode] = useState<'week' | 'month'>('week');
  const [swapModalVisible, setSwapModalVisible] = useState(false);
  const [swapForm] = Form.useForm();
  const [selectedShift, setSelectedShift] = useState<{ employee: Employee; date: string; shiftType: string } | null>(null);
  const [loading, setLoading] = useState(false);

  const {
    employees,
    shifts,
    swapRequests,
    fetchEmployees,
    fetchShifts,
    createSwapRequest,
    approveSwapRequest,
  } = useSchedulingStore();

  const weekStart = useMemo(() => {
    const now = dayjs();
    const day = now.day();
    const monday = now.subtract(day === 0 ? 6 : day - 1, 'day');
    return monday.add(weekOffset * 7, 'day').format('YYYY-MM-DD');
  }, [weekOffset]);

  const weekDates = useMemo(() => {
    const dates: string[] = [];
    const start = dayjs(weekStart);
    for (let i = 0; i < 7; i++) {
      dates.push(start.add(i, 'day').format('YYYY-MM-DD'));
    }
    return dates;
  }, [weekStart]);

  useEffect(() => {
    fetchEmployees();
    fetchShifts('store001', weekStart);
  }, [fetchEmployees, fetchShifts, weekStart]);

  const getShiftForEmployeeDate = (employeeId: string, date: string): Shift | undefined => {
    return shifts.find((s) => s.employeeId === employeeId && s.date === date);
  };

  const handleShiftClick = (employee: Employee, date: string, shiftType?: string) => {
    setSelectedShift({
      employee,
      date,
      shiftType: shiftType || '休息',
    });
    swapForm.resetFields();
    setSwapModalVisible(true);
  };

  const handleCreateSwapRequest = async () => {
    if (!selectedShift) return;
    try {
      const values = await swapForm.validateFields();
      setLoading(true);

      const targetEmployee = employees.find((e) => e.id === values.targetEmployeeId);
      const result = await createSwapRequest({
        requesterId: selectedShift.employee.id,
        requesterName: selectedShift.employee.name,
        targetId: values.targetEmployeeId,
        targetName: targetEmployee?.name || '',
        originalDate: selectedShift.date,
        originalShift: selectedShift.shiftType,
        targetDate: values.targetDate,
        targetShift: values.targetShift,
        reason: values.reason,
      });

      if (result) {
        message.success('调班申请已提交');
        setSwapModalVisible(false);
      }
    } catch {
      // validation error
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id: string) => {
    const success = await approveSwapRequest(id);
    if (success) {
      message.success('已通过调班申请');
    }
  };

  const handleReject = (id: string) => {
    modal.confirm({
      title: '确认驳回',
      content: '确定要驳回此调班申请吗？',
      okText: '确认驳回',
      okButtonProps: { danger: true },
      onOk: async () => {
        message.info('已驳回调班申请');
      },
    });
  };

  const pendingRequests = swapRequests.filter((r) => r.status === 'pending');

  const columns: ColumnsType<Employee> = [
    {
      title: (
        <div className="flex items-center gap-2">
          <Users className="w-4 h-4" />
          员工姓名
        </div>
      ),
      dataIndex: 'name',
      key: 'name',
      width: 140,
      fixed: 'left',
      render: (text: string, record) => (
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center">
            <User className="w-4 h-4 text-primary-600" />
          </div>
          <div>
            <div className="font-medium">{text}</div>
            <div className="text-xs text-gray-500">{record.position}</div>
          </div>
        </div>
      ),
    },
    ...weekDays.map((day, idx) => ({
      title: (
        <div className="text-center">
          <div className="font-medium">{day}</div>
          <div className="text-xs text-gray-500">
            {dayjs(weekDates[idx]).format('MM-DD')}
          </div>
        </div>
      ),
      key: `day-${idx}`,
      width: 130,
      align: 'center' as const,
      render: (_: unknown, record: Employee) => {
        const date = weekDates[idx];
        const shift = getShiftForEmployeeDate(record.id, date);
        const config = shift
          ? shiftConfig[shift.shiftType] || shiftConfig['休息']
          : shiftConfig['休息'];
        const Icon = config.icon;
        const isPast = dayjs(date).isBefore(dayjs(), 'day');

        return (
          <Tooltip title={shift ? `${shift.startTime}-${shift.endTime}` : '休息'}>
            <div
              className={`${config.bgColor} ${config.className} rounded-lg p-2 cursor-pointer transition-all mx-1 ${
                isPast ? 'opacity-60' : ''
              }`}
              onClick={() => !isPast && handleShiftClick(record, date, shift?.shiftType)}
            >
              <Icon className="w-5 h-5 mx-auto mb-1" />
              <div className="text-xs font-medium">
                {shift ? shift.shiftType : '休息'}
              </div>
              {shift && (
                <div className="text-[10px] opacity-75 mt-0.5">
                  <Clock className="w-3 h-3 inline mr-0.5" />
                  {shift.startTime}
                </div>
              )}
            </div>
          </Tooltip>
        );
      },
    })),
  ];

  return (
    <div className="p-6 space-y-4 h-full flex flex-col">
      <Card className="!rounded-xl shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Button
              icon={<ChevronLeft className="w-4 h-4" />}
              size="large"
              onClick={() => setWeekOffset((w) => w - 1)}
            />
            <div className="text-center">
              <div className="flex items-center gap-2 text-lg font-semibold">
                <CalendarDays className="w-5 h-5 text-primary-600" />
                {dayjs(weekStart).format('YYYY年MM月DD日')} -{' '}
                {dayjs(weekStart).add(6, 'day').format('MM月DD日')}
              </div>
              {weekOffset === 0 && (
                <Tag color="green" className="mt-1">
                  本周
                </Tag>
              )}
            </div>
            <Button
              icon={<ChevronRight className="w-4 h-4" />}
              size="large"
              onClick={() => setWeekOffset((w) => w + 1)}
            />
            {weekOffset !== 0 && (
              <Button size="large" onClick={() => setWeekOffset(0)}>
                回到本周
              </Button>
            )}
          </div>

          <div className="flex items-center gap-3">
            <Segmented
              value={viewMode}
              onChange={(v) => setViewMode(v as 'week' | 'month')}
              options={[
                { label: '周视图', value: 'week' },
                { label: '月视图', value: 'month' },
              ]}
              size="large"
            />
            <Button
              type="primary"
              size="large"
              icon={<Plus className="w-4 h-4" />}
              onClick={() => {
                if (employees.length > 0) {
                  handleShiftClick(employees[0], weekDates[0]);
                }
              }}
            >
              新增调班申请
            </Button>
          </div>
        </div>

        <div className="flex items-center gap-4 mt-4 flex-wrap">
          {Object.entries(shiftConfig).map(([key, config]) => {
            const Icon = config.icon;
            return (
              <div key={key} className="flex items-center gap-2">
                <div className={`w-4 h-4 rounded ${config.bgColor} flex items-center justify-center`}>
                  <Icon className={`w-3 h-3 ${config.className}`} />
                </div>
                <span className="text-sm text-gray-600">{config.label}</span>
              </div>
            );
          })}
        </div>
      </Card>

      <Row gutter={16} className="flex-1 !min-h-0">
        <Col span={18} className="h-full flex flex-col !min-h-0">
          <Card
            className="!rounded-xl shadow-sm flex-1 flex flex-col !min-h-0"
            title={
              <div className="flex items-center gap-2">
                <CalendarClock className="w-5 h-5" />
                排班日历
              </div>
            }
          >
            <Table
              columns={columns}
              dataSource={employees.filter((e) => e.status !== 'leave')}
              rowKey="id"
              scroll={{ x: 1100, y: 'calc(100vh - 400px)' }}
              pagination={false}
              size="middle"
            />
          </Card>
        </Col>

        <Col span={6} className="h-full flex flex-col !min-h-0">
          <Card
            className="!rounded-xl shadow-sm flex-1 flex flex-col !min-h-0"
            title={
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ArrowRightLeft className="w-5 h-5" />
                  待审批调班
                </div>
                <Tag color="orange">{pendingRequests.length}</Tag>
              </div>
            }
            styles={{ body: { padding: 0, flex: 1, overflow: 'hidden' } }}
          >
            <List
              dataSource={swapRequests}
              locale={{ emptyText: '暂无调班申请' }}
              style={{ height: '100%', overflow: 'auto' }}
              renderItem={(item: SwapRequest) => (
                <List.Item className="!px-4 !py-3 border-b border-gray-100 hover:bg-gray-50 transition-colors">
                  <div className="w-full">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center">
                          <User className="w-4 h-4 text-primary-600" />
                        </div>
                        <div>
                          <div className="font-medium">{item.requesterName}</div>
                          <div className="text-xs text-gray-500">{item.createTime}</div>
                        </div>
                      </div>
                      <StatusBadge status={item.status as any} size="sm" />
                    </div>

                    <div className="bg-gray-50 rounded-lg p-2 text-sm space-y-1">
                      <div className="flex items-center gap-2 text-gray-700">
                        <span className="text-gray-500">原班：</span>
                        <span>{item.originalDate} {item.originalShift}</span>
                        <ArrowRightLeft className="w-3 h-3 text-gray-400" />
                        <span className="text-gray-500">调至：</span>
                        <span>{item.targetDate} {item.targetShift}</span>
                      </div>
                      <div className="flex items-center gap-2 text-gray-700">
                        <span className="text-gray-500">对班：</span>
                        <span>{item.targetName}</span>
                      </div>
                      <div className="text-gray-600 text-xs mt-1 pt-1 border-t border-gray-200">
                        原因：{item.reason}
                      </div>
                    </div>

                    {item.status === 'pending' && (
                      <div className="flex gap-2 mt-3">
                        <Button
                          type="primary"
                          size="small"
                          icon={<Check className="w-3.5 h-3.5" />}
                          onClick={() => handleApprove(item.id)}
                          className="flex-1"
                        >
                          通过
                        </Button>
                        <Button
                          size="small"
                          danger
                          icon={<X className="w-3.5 h-3.5" />}
                          onClick={() => handleReject(item.id)}
                          className="flex-1"
                        >
                          驳回
                        </Button>
                      </div>
                    )}
                  </div>
                </List.Item>
              )}
            />
          </Card>
        </Col>
      </Row>

      <Modal
        title={
          <div className="flex items-center gap-2">
            <ArrowRightLeft className="w-5 h-5 text-primary-600" />
            申请调班
          </div>
        }
        open={swapModalVisible}
        onOk={handleCreateSwapRequest}
        onCancel={() => setSwapModalVisible(false)}
        confirmLoading={loading}
        okText="提交申请"
        width={520}
      >
        {selectedShift && (
          <Form form={swapForm} layout="vertical" className="mt-4">
            <div className="bg-primary-50 rounded-xl p-4 mb-4">
              <div className="text-sm text-gray-600 mb-1">申请人信息</div>
              <div className="font-medium">
                {selectedShift.employee.name} - {selectedShift.employee.position}
              </div>
              <div className="text-sm text-gray-600 mt-1">
                原班次：{selectedShift.date} {selectedShift.shiftType}
              </div>
            </div>

            <Form.Item
              label="调班同事"
              name="targetEmployeeId"
              rules={[{ required: true, message: '请选择调班同事' }]}
            >
              <Select
                placeholder="请选择调班同事"
                size="large"
                options={employees
                  .filter((e) => e.id !== selectedShift.employee.id && e.status !== 'leave')
                  .map((e) => ({
                    value: e.id,
                    label: `${e.name} - ${e.position}`,
                  }))}
              />
            </Form.Item>

            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  label="目标日期"
                  name="targetDate"
                  rules={[{ required: true, message: '请选择日期' }]}
                >
                  <Select
                    placeholder="选择日期"
                    size="large"
                    options={weekDates.map((d) => ({
                      value: d,
                      label: `${d} (${weekDays[weekDates.indexOf(d)]})`,
                    }))}
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  label="目标班次"
                  name="targetShift"
                  rules={[{ required: true, message: '请选择班次' }]}
                >
                  <Select
                    placeholder="选择班次"
                    size="large"
                    options={[
                      { value: '早班', label: '早班 (07:00-15:00)' },
                      { value: '中班', label: '中班 (11:00-19:00)' },
                      { value: '晚班', label: '晚班 (14:00-22:00)' },
                    ]}
                  />
                </Form.Item>
              </Col>
            </Row>

            <Form.Item
              label="调班原因"
              name="reason"
              rules={[{ required: true, message: '请填写调班原因' }]}
            >
              <TextArea
                rows={3}
                placeholder="请说明调班原因..."
                maxLength={200}
                showCount
              />
            </Form.Item>
          </Form>
        )}
      </Modal>
    </div>
  );
}

import { useState, useEffect, useMemo } from 'react';
import {
  Table,
  Button,
  DatePicker,
  Select,
  Input,
  Drawer,
  Modal,
  Form,
  App as AntdApp,
  Space,
  Card,
  Tag,
  Divider,
  Descriptions,
  Row,
  Col,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  Search,
  Eye,
  RotateCcw,
  Calendar,
  Filter,
  Receipt,
  User,
  Store,
  Clock,
  Package,
  CreditCard,
  Banknote,
  QrCode,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useCheckoutStore } from '@/store/checkout.store';
import StatusBadge from '@/components/common/StatusBadge';
import type { Transaction } from '@/types';
import dayjs from 'dayjs';

const { RangePicker } = DatePicker;
const { TextArea } = Input;

const payMethodConfig: Record<string, { label: string; icon: React.ElementType; color: string }> = {
  cash: { label: '现金', icon: Banknote, color: 'text-green-600' },
  wechat: { label: '微信支付', icon: QrCode, color: 'text-green-500' },
  alipay: { label: '支付宝', icon: QrCode, color: 'text-blue-500' },
  card: { label: '银行卡', icon: CreditCard, color: 'text-purple-600' },
};

export default function TransactionRecords() {
  const { message } = AntdApp.useApp();
  const [dateRange, setDateRange] = useState<[dayjs.Dayjs | null, dayjs.Dayjs | null] | null>(null);
  const [payMethod, setPayMethod] = useState<string | undefined>();
  const [storeId, setStoreId] = useState<string | undefined>();
  const [searchKeyword, setSearchKeyword] = useState('');
  const [detailVisible, setDetailVisible] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const [refundVisible, setRefundVisible] = useState(false);
  const [refundForm] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const { transactions, fetchTransactions, refund } = useCheckoutStore();

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  const filteredTransactions = useMemo(() => {
    return transactions.filter((t) => {
      if (dateRange && dateRange[0] && dateRange[1]) {
        const tDate = dayjs(t.createTime);
        if (tDate.isBefore(dateRange[0], 'day') || tDate.isAfter(dateRange[1], 'day')) {
          return false;
        }
      }
      if (payMethod && t.payMethod !== payMethod) return false;
      if (storeId && t.storeId !== storeId) return false;
      if (searchKeyword) {
        const keyword = searchKeyword.toLowerCase();
        const matchId = t.id.toLowerCase().includes(keyword);
        const matchMember =
          (t.memberName && t.memberName.toLowerCase().includes(keyword)) ||
          (t.memberId && t.memberId.toLowerCase().includes(keyword));
        if (!matchId && !matchMember) return false;
      }
      return true;
    });
  }, [transactions, dateRange, payMethod, storeId, searchKeyword]);

  const handleViewDetail = (record: Transaction) => {
    setSelectedTransaction(record);
    setDetailVisible(true);
  };

  const handleRefund = (record: Transaction) => {
    setSelectedTransaction(record);
    refundForm.resetFields();
    setRefundVisible(true);
  };

  const confirmRefund = async () => {
    if (!selectedTransaction) return;
    try {
      await refundForm.validateFields();
      setLoading(true);
      const success = await refund(selectedTransaction.id);
      if (success) {
        message.success('退款成功');
        setRefundVisible(false);
      }
    } catch {
      // validation error
    } finally {
      setLoading(false);
    }
  };

  const columns: ColumnsType<Transaction> = [
    {
      title: '订单号',
      dataIndex: 'id',
      key: 'id',
      width: 140,
      render: (text: string) => <span className="font-mono text-sm">{text}</span>,
    },
    {
      title: '时间',
      dataIndex: 'createTime',
      key: 'createTime',
      width: 170,
      render: (text: string) => (
        <span className="text-gray-600">
          <Clock className="w-3.5 h-3.5 inline mr-1" />
          {text}
        </span>
      ),
    },
    {
      title: '门店',
      dataIndex: 'storeName',
      key: 'storeName',
      width: 100,
      render: (text: string) => (
        <span>
          <Store className="w-3.5 h-3.5 inline mr-1 text-gray-400" />
          {text}
        </span>
      ),
    },
    {
      title: '收银员',
      dataIndex: 'cashierName',
      key: 'cashierName',
      width: 90,
    },
    {
      title: '会员',
      dataIndex: 'memberName',
      key: 'memberName',
      width: 90,
      render: (text?: string) =>
        text ? (
          <span className="text-primary-600">
            <User className="w-3.5 h-3.5 inline mr-1" />
            {text}
          </span>
        ) : (
          <span className="text-gray-400">-</span>
        ),
    },
    {
      title: '商品数',
      key: 'itemCount',
      width: 80,
      align: 'center',
      render: (_, record) => (
        <span className="font-medium">
          {record.items.reduce((sum, item) => sum + item.quantity, 0)}
        </span>
      ),
    },
    {
      title: '金额',
      dataIndex: 'payAmount',
      key: 'payAmount',
      width: 110,
      align: 'right',
      render: (value: number, record) => (
        <div className="text-right">
          <div className="font-bold text-lg text-primary-600">¥{value.toFixed(2)}</div>
          {record.discountAmount > 0 && (
            <div className="text-xs text-orange-500">
              优惠 ¥{record.discountAmount.toFixed(2)}
            </div>
          )}
        </div>
      ),
    },
    {
      title: '支付方式',
      dataIndex: 'payMethod',
      key: 'payMethod',
      width: 110,
      render: (method: string) => {
        const config = payMethodConfig[method] || payMethodConfig.cash;
        const Icon = config.icon;
        return (
          <span className={config.color}>
            <Icon className="w-4 h-4 inline mr-1" />
            {config.label}
          </span>
        );
      },
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: string) => <StatusBadge status={status as any} size="sm" />,
    },
    {
      title: '操作',
      key: 'action',
      width: 160,
      fixed: 'right',
      render: (_, record) => (
        <Space size="small">
          <Button
            type="link"
            size="small"
            icon={<Eye className="w-4 h-4" />}
            onClick={() => handleViewDetail(record)}
          >
            详情
          </Button>
          {record.status === 'completed' && (
            <Button
              type="link"
              size="small"
              danger
              icon={<RotateCcw className="w-4 h-4" />}
              onClick={() => handleRefund(record)}
            >
              退款
            </Button>
          )}
        </Space>
      ),
    },
  ];

  const renderDetailContent = () => {
    if (!selectedTransaction) return null;
    const payConfig = payMethodConfig[selectedTransaction.payMethod] || payMethodConfig.cash;
    const PayIcon = payConfig.icon;

    return (
      <div className="space-y-6">
        <Card size="small" className="!rounded-xl">
          <Descriptions column={2} size="small">
            <Descriptions.Item label="订单号">
              <span className="font-mono">{selectedTransaction.id}</span>
            </Descriptions.Item>
            <Descriptions.Item label="状态">
              <StatusBadge status={selectedTransaction.status as any} size="sm" />
            </Descriptions.Item>
            <Descriptions.Item label="门店">
              <Store className="w-3.5 h-3.5 inline mr-1 text-gray-400" />
              {selectedTransaction.storeName}
            </Descriptions.Item>
            <Descriptions.Item label="收银员">
              {selectedTransaction.cashierName}
            </Descriptions.Item>
            <Descriptions.Item label="时间">
              <Clock className="w-3.5 h-3.5 inline mr-1 text-gray-400" />
              {selectedTransaction.createTime}
            </Descriptions.Item>
            <Descriptions.Item label="会员">
              {selectedTransaction.memberName ? (
                <span className="text-primary-600">
                  <User className="w-3.5 h-3.5 inline mr-1" />
                  {selectedTransaction.memberName}
                </span>
              ) : (
                <span className="text-gray-400">-</span>
              )}
            </Descriptions.Item>
          </Descriptions>
        </Card>

        <Card
          size="small"
          title={
            <div className="flex items-center gap-2">
              <Package className="w-4 h-4" />
              商品清单
            </div>
          }
          className="!rounded-xl"
        >
          <div className="space-y-2">
            {selectedTransaction.items.map((item) => (
              <div
                key={item.productId}
                className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0"
              >
                <div className="flex-1">
                  <div className="font-medium text-gray-800">{item.productName}</div>
                  <div className="text-sm text-gray-500 mt-0.5">
                    ¥{item.unitPrice.toFixed(2)} × {item.quantity}
                    {item.discount > 0 && (
                      <span className="ml-2 text-orange-500">
                        优惠 -¥{item.discount.toFixed(2)}
                      </span>
                    )}
                  </div>
                </div>
                <div className="font-semibold text-gray-900 ml-4">
                  ¥{item.subtotal.toFixed(2)}
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card
          size="small"
          title={
            <div className="flex items-center gap-2">
              <Receipt className="w-4 h-4" />
              费用明细
            </div>
          }
          className="!rounded-xl"
        >
          <div className="space-y-2">
            <Row justify="space-between">
              <Col span={12} className="text-gray-600">
                商品合计
              </Col>
              <Col span={12} className="text-right">
                ¥{selectedTransaction.totalAmount.toFixed(2)}
              </Col>
            </Row>
            {selectedTransaction.discountAmount > 0 && (
              <Row justify="space-between">
                <Col span={12} className="text-orange-600">
                  优惠金额
                </Col>
                <Col span={12} className="text-right text-orange-600">
                  -¥{selectedTransaction.discountAmount.toFixed(2)}
                </Col>
              </Row>
            )}
            <Divider className="my-2" />
            <Row justify="space-between" className="text-lg">
              <Col span={12} className="font-semibold">
                实付金额
              </Col>
              <Col span={12} className="text-right font-bold text-primary-600">
                ¥{selectedTransaction.payAmount.toFixed(2)}
              </Col>
            </Row>
            {selectedTransaction.pointsEarned > 0 && (
              <Row justify="space-between" className="mt-2">
                <Col span={12} className="text-primary-600">
                  获得积分
                </Col>
                <Col span={12} className="text-right text-primary-600">
                  +{selectedTransaction.pointsEarned}
                </Col>
              </Row>
            )}
          </div>
        </Card>

        <Card
          size="small"
          title={
            <div className="flex items-center gap-2">
              <CreditCard className="w-4 h-4" />
              支付信息
            </div>
          }
          className="!rounded-xl"
        >
          <div className={`${payConfig.color} font-medium`}>
            <PayIcon className="w-5 h-5 inline mr-2" />
            {payConfig.label}
          </div>
        </Card>
      </div>
    );
  };

  return (
    <div className="p-6 space-y-4 h-full flex flex-col">
      <Card className="!rounded-xl shadow-sm">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-gray-500" />
            <RangePicker
              value={dateRange as any}
              onChange={(dates) => setDateRange(dates as any)}
              size="large"
            />
          </div>

          <Select
            placeholder="支付方式"
            allowClear
            size="large"
            style={{ width: 140 }}
            value={payMethod}
            onChange={setPayMethod}
            options={[
              { value: 'cash', label: '现金' },
              { value: 'wechat', label: '微信支付' },
              { value: 'alipay', label: '支付宝' },
              { value: 'card', label: '银行卡' },
            ]}
          />

          <Select
            placeholder="门店"
            allowClear
            size="large"
            style={{ width: 140 }}
            value={storeId}
            onChange={setStoreId}
            options={[{ value: 'store001', label: '中心店' }]}
          />

          <Input
            prefix={<Search className="w-4 h-4 text-gray-400" />}
            placeholder="订单号/会员"
            size="large"
            style={{ width: 220 }}
            value={searchKeyword}
            onChange={(e) => setSearchKeyword(e.target.value)}
            allowClear
          />

          <Button
            type="primary"
            size="large"
            icon={<Filter className="w-4 h-4" />}
          >
            筛选
          </Button>

          <Button
            size="large"
            icon={<ChevronLeft className="w-4 h-4" />}
            onClick={() => setDateRange(null)}
          >
            重置
          </Button>
        </div>
      </Card>

      <Card className="!rounded-xl shadow-sm flex-1 flex flex-col !min-h-0">
        <Table
          columns={columns}
          dataSource={filteredTransactions}
          rowKey="id"
          loading={loading}
          scroll={{ x: 1100, y: 'calc(100vh - 340px)' }}
          pagination={{
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total) => `共 ${total} 条记录`,
            pageSize: 10,
          }}
        />
      </Card>

      <Drawer
        title={
          <div className="flex items-center gap-2">
            <Receipt className="w-5 h-5" />
            订单详情
          </div>
        }
        width={520}
        open={detailVisible}
        onClose={() => setDetailVisible(false)}
        extra={
          <Button onClick={() => setDetailVisible(false)} icon={<ChevronRight className="w-4 h-4" />}>
            关闭
          </Button>
        }
      >
        {renderDetailContent()}
      </Drawer>

      <Modal
        title={
          <div className="flex items-center gap-2">
            <RotateCcw className="w-5 h-5 text-red-500" />
            确认退款
          </div>
        }
        open={refundVisible}
        onOk={confirmRefund}
        onCancel={() => setRefundVisible(false)}
        confirmLoading={loading}
        okText="确认退款"
        okButtonProps={{ danger: true }}
      >
        {selectedTransaction && (
          <div className="space-y-4">
            <div className="bg-gray-50 rounded-xl p-4 space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">订单号：</span>
                <span className="font-mono">{selectedTransaction.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">实付金额：</span>
                <span className="font-bold text-lg text-primary-600">
                  ¥{selectedTransaction.payAmount.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">商品数量：</span>
                <span>
                  {selectedTransaction.items.reduce((sum, item) => sum + item.quantity, 0)} 件
                </span>
              </div>
            </div>

            <Form form={refundForm} layout="vertical">
              <Form.Item
                label="退款原因"
                name="reason"
                rules={[{ required: true, message: '请填写退款原因' }]}
              >
                <TextArea
                  rows={4}
                  placeholder="请填写退款原因..."
                  maxLength={200}
                  showCount
                />
              </Form.Item>
            </Form>
          </div>
        )}
      </Modal>
    </div>
  );
}

import { useState, useEffect } from 'react';
import {
  Card,
  Table,
  Button,
  Space,
  Descriptions,
  InputNumber,
  Input,
  Modal,
  Form,
  App as AntdApp,
  Spin,
  Row,
  Col,
} from 'antd';
import {
  ArrowLeft,
  CheckCircle2,
  XCircle,
  PackageCheck,
  Edit3,
  Save,
  User,
  Calendar,
  Store,
  FileText,
} from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import type { ColumnsType } from 'antd/es/table';
import StatusBadge from '@/components/common/StatusBadge';
import { useReplenishmentStore } from '@/store/replenishment.store';
import { useAuthStore } from '@/store/auth.store';
import type { ReplenishmentItem } from '@/types';

interface AdjustedItem {
  productId: string;
  newQuantity: number;
  reason: string;
}

export default function ReplenishmentDetail() {
  const { message } = AntdApp.useApp();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currentPlan, fetchPlan, approvePlan, rejectPlan, confirmPlan, adjustPlan } =
    useReplenishmentStore();
  const { user } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const [adjustedQuantities, setAdjustedQuantities] = useState<Record<string, number>>({});
  const [adjustedReasons, setAdjustedReasons] = useState<Record<string, string>>({});
  const [rejectModal, setRejectModal] = useState(false);
  const [adjustModal, setAdjustModal] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [rejectForm] = Form.useForm();
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);

  const isPurchase = user?.role === 'purchase' || user?.role === 'admin';
  const isWarehouse = user?.role === 'warehouse' || user?.role === 'admin';

  useEffect(() => {
    if (id) {
      loadPlan(id);
    }
  }, [id]);

  const loadPlan = async (planId: string) => {
    setLoading(true);
    try {
      await fetchPlan(planId);
    } finally {
      setLoading(false);
    }
  };

  const handleQuantityChange = (productId: string, value: number | null) => {
    if (value !== null) {
      setAdjustedQuantities((prev) => ({ ...prev, [productId]: value }));
    }
  };

  const handleApprove = async () => {
    if (!id) return;
    setActionLoading(true);
    try {
      const success = await approvePlan(id);
      if (success) {
        message.success('审批通过成功');
        setTimeout(() => navigate('/replenishment'), 800);
      }
    } catch {
      message.error('审批失败');
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async () => {
    try {
      const values = await rejectForm.validateFields();
      if (!id) return;
      setActionLoading(true);
      const success = await rejectPlan(id, values.comment);
      if (success) {
        message.success('已驳回');
        setRejectModal(false);
        rejectForm.resetFields();
        setTimeout(() => navigate('/replenishment'), 800);
      }
    } catch {
    } finally {
      setActionLoading(false);
    }
  };

  const handleConfirm = async () => {
    if (!id) return;
    setActionLoading(true);
    try {
      const success = await confirmPlan(id);
      if (success) {
        message.success('已确认补货');
        setTimeout(() => navigate('/replenishment'), 800);
      }
    } catch {
      message.error('确认失败');
    } finally {
      setActionLoading(false);
    }
  };

  const openAdjustModal = (productId: string) => {
    setSelectedProductId(productId);
    setAdjustModal(true);
  };

  const handleSubmitAdjust = async () => {
    if (!id || !selectedProductId) return;

    const adjustments: AdjustedItem[] = Object.entries(adjustedQuantities).map(
      ([productId, newQuantity]) => ({
        productId,
        newQuantity,
        reason: adjustedReasons[productId] || '',
      })
    );

    if (adjustments.length === 0) {
      message.warning('请至少调整一个商品数量');
      return;
    }

    setActionLoading(true);
    try {
      const success = await adjustPlan(
        id,
        adjustments.map((a) => ({ productId: a.productId, newQuantity: a.newQuantity }))
      );
      if (success) {
        message.success('调整申请已提交');
        setAdjustModal(false);
        setAdjustedQuantities({});
        setAdjustedReasons({});
      }
    } catch {
      message.error('调整失败');
    } finally {
      setActionLoading(false);
    }
  };

  const columns: ColumnsType<ReplenishmentItem> = [
    {
      title: '商品名称',
      dataIndex: 'productName',
      key: 'productName',
      width: 200,
      render: (text) => <span className="font-medium text-gray-800">{text}</span>,
    },
    {
      title: '建议数量',
      dataIndex: 'requestQuantity',
      key: 'requestQuantity',
      width: 120,
      align: 'center',
      render: (text, record) => (
        <div>
          <span className="text-gray-600">{text}</span>
          <div className="text-xs text-gray-400 mt-0.5">
            当前: {record.currentStock} / 安全: {record.safetyStock}
          </div>
        </div>
      ),
    },
    {
      title: '调整数量',
      key: 'adjustQuantity',
      width: 150,
      align: 'center',
      render: (_, record) => (
        <InputNumber
          min={0}
          value={adjustedQuantities[record.productId] ?? record.requestQuantity}
          onChange={(value) => handleQuantityChange(record.productId, value)}
          style={{ width: '100%' }}
          disabled={currentPlan?.status !== 'pending'}
        />
      ),
    },
    {
      title: '配送中心库存',
      key: 'dcStock',
      width: 120,
      align: 'center',
      render: (_, record) => {
        const mockStock = Math.floor(Math.random() * 200) + 50;
        const isLow = mockStock < record.safetyStock;
        return (
          <span className={isLow ? 'text-red-500 font-semibold' : 'text-gray-600'}>
            {mockStock}
          </span>
        );
      },
    },
    {
      title: '供应商交货周期(天)',
      key: 'leadTime',
      width: 140,
      align: 'center',
      render: () => <span className="text-gray-600">{Math.floor(Math.random() * 5) + 1}</span>,
    },
    {
      title: '调整原因',
      key: 'adjustReason',
      width: 200,
      render: (_, record) => (
        <Input
          placeholder="请输入调整原因"
          value={adjustedReasons[record.productId]}
          onChange={(e) =>
            setAdjustedReasons((prev) => ({ ...prev, [record.productId]: e.target.value }))
          }
          disabled={currentPlan?.status !== 'pending'}
        />
      ),
    },
    {
      title: '小计',
      key: 'subtotal',
      width: 120,
      align: 'right',
      render: (_, record) => {
        const qty = adjustedQuantities[record.productId] ?? record.requestQuantity;
        return (
          <span className="font-semibold text-primary-600">
            ¥{(qty * record.unitPrice).toFixed(2)}
          </span>
        );
      },
    },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <Spin size="large" tip="加载中..." />
      </div>
    );
  }

  if (!currentPlan) {
    return (
      <div className="p-6">
        <Card className="text-center py-12">
          <p className="text-gray-500">未找到该补货计划</p>
          <Button type="primary" className="mt-4" onClick={() => navigate('/replenishment')}>
            返回列表
          </Button>
        </Card>
      </div>
    );
  }

  const totalAdjustedAmount = currentPlan.items.reduce((sum, item) => {
    const qty = adjustedQuantities[item.productId] ?? item.requestQuantity;
    return sum + qty * item.unitPrice;
  }, 0);

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            icon={<ArrowLeft className="w-4 h-4" />}
            onClick={() => navigate('/replenishment')}
          >
            返回
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">补货计划详情</h1>
            <p className="text-sm text-gray-500 mt-1">计划编号：{currentPlan.id}</p>
          </div>
        </div>
        <StatusBadge status={currentPlan.status} />
      </div>

      <Card className="shadow-sm">
        <Descriptions column={2} bordered size="middle">
          <Descriptions.Item
            label={
              <span className="flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-gray-400" />
                计划编号
              </span>
            }
          >
            <span className="font-mono">{currentPlan.id}</span>
          </Descriptions.Item>
          <Descriptions.Item
            label={
              <span className="flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-gray-400" />
                计划日期
              </span>
            }
          >
            {currentPlan.createTime}
          </Descriptions.Item>
          <Descriptions.Item
            label={
              <span className="flex items-center gap-1.5">
                <Store className="w-4 h-4 text-gray-400" />
                门店
              </span>
            }
          >
            {currentPlan.storeName}
          </Descriptions.Item>
          <Descriptions.Item
            label={
              <span className="flex items-center gap-1.5">
                <User className="w-4 h-4 text-gray-400" />
                操作人
              </span>
            }
          >
            {currentPlan.operator}
          </Descriptions.Item>
          <Descriptions.Item label="供应商">{currentPlan.supplierName}</Descriptions.Item>
          <Descriptions.Item label="预计到货时间">{currentPlan.expectDeliveryTime}</Descriptions.Item>
          {currentPlan.actualDeliveryTime && (
            <Descriptions.Item label="实际到货时间" span={2}>
              {currentPlan.actualDeliveryTime}
            </Descriptions.Item>
          )}
          {currentPlan.remark && (
            <Descriptions.Item label="备注" span={2}>
              {currentPlan.remark}
            </Descriptions.Item>
          )}
        </Descriptions>
      </Card>

      <Card
        className="shadow-sm"
        title={
          <div className="flex items-center justify-between">
            <span>商品明细</span>
            <span className="text-sm font-normal text-gray-500">
              共 {currentPlan.items.length} 种商品
            </span>
          </div>
        }
      >
        <Table
          rowKey="productId"
          columns={columns}
          dataSource={currentPlan.items}
          pagination={false}
          scroll={{ x: 1100 }}
          summary={() => (
            <Table.Summary fixed>
              <Table.Summary.Row>
                <Table.Summary.Cell index={0} colSpan={6} align="right">
                  <span className="font-semibold">预计总金额：</span>
                </Table.Summary.Cell>
                <Table.Summary.Cell index={6} align="right">
                  <span className="text-lg font-bold text-primary-600">
                    ¥{totalAdjustedAmount.toFixed(2)}
                  </span>
                </Table.Summary.Cell>
              </Table.Summary.Row>
            </Table.Summary>
          )}
        />
      </Card>

      <Card className="shadow-sm bg-gray-50/50">
        <Row justify="end">
          <Space size="middle">
            {isPurchase && currentPlan.status === 'pending' && (
              <>
                <Button
                  danger
                  icon={<XCircle className="w-4 h-4" />}
                  onClick={() => setRejectModal(true)}
                  loading={actionLoading}
                >
                  驳回
                </Button>
                <Button
                  type="primary"
                  icon={<CheckCircle2 className="w-4 h-4" />}
                  onClick={handleApprove}
                  loading={actionLoading}
                >
                  审批通过
                </Button>
              </>
            )}
            {isWarehouse && currentPlan.status === 'pending' && (
              <Button
                icon={<Edit3 className="w-4 h-4" />}
                onClick={() => setAdjustModal(true)}
                loading={actionLoading}
              >
                申请调整
              </Button>
            )}
            {isWarehouse &&
              (currentPlan.status === 'approved' || currentPlan.status === 'shipped') && (
                <Button
                  type="primary"
                  icon={<PackageCheck className="w-4 h-4" />}
                  onClick={handleConfirm}
                  loading={actionLoading}
                >
                  确认补货
                </Button>
              )}
          </Space>
        </Row>
      </Card>

      <Modal
        title="驳回补货计划"
        open={rejectModal}
        onOk={handleReject}
        onCancel={() => {
          setRejectModal(false);
          rejectForm.resetFields();
        }}
        confirmLoading={actionLoading}
        okText="确认驳回"
        cancelText="取消"
        okButtonProps={{ danger: true }}
      >
        <Form form={rejectForm} layout="vertical">
          <Form.Item
            name="comment"
            label="驳回原因"
            rules={[{ required: true, message: '请输入驳回原因' }]}
          >
            <Input.TextArea rows={4} placeholder="请详细说明驳回原因..." />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="申请调整数量"
        open={adjustModal}
        onOk={handleSubmitAdjust}
        onCancel={() => {
          setAdjustModal(false);
          setSelectedProductId(null);
        }}
        confirmLoading={actionLoading}
        okText="提交调整"
        cancelText="取消"
        width={600}
      >
        <div className="space-y-4">
          <p className="text-sm text-gray-500">
            请在上方表格中修改需要调整的商品数量，并填写调整原因，确认无误后提交。
          </p>
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="text-sm space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-500">调整商品数：</span>
                <span className="font-semibold">{Object.keys(adjustedQuantities).length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">原总金额：</span>
                <span>¥{currentPlan.totalAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">调整后总金额：</span>
                <span className="font-bold text-primary-600">¥{totalAdjustedAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">差额：</span>
                <span
                  className={
                    totalAdjustedAmount - currentPlan.totalAmount >= 0
                      ? 'text-red-500'
                      : 'text-green-500'
                  }
                >
                  {totalAdjustedAmount - currentPlan.totalAmount >= 0 ? '+' : ''}
                  ¥{(totalAdjustedAmount - currentPlan.totalAmount).toFixed(2)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}

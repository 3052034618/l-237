import { useState, useMemo } from 'react';
import {
  Card,
  Steps,
  Button,
  Space,
  Form,
  Input,
  Radio,
  DatePicker,
  Slider,
  InputNumber,
  Table,
  Row,
  Col,
  Tag,
  App as AntdApp,
  Modal,
  Descriptions,
  Select,
  Divider,
} from 'antd';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Info,
  ShoppingCart,
  Percent,
  Tag as TagIcon,
  Clock,
  Gift,
  UserCheck,
  Calculator,
  Plus,
  Minus,
  AlertTriangle,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { ColumnsType } from 'antd/es/table';
import type { Dayjs } from 'dayjs';
import dayjs from 'dayjs';
import { usePromotionStore } from '@/store/promotion.store';
import type { Promotion, PromotionRule, Product } from '@/types';
import productsData from '@/mock/products.json';

const { RangePicker } = DatePicker;
const { Option } = Select;

interface FullReduceRule {
  condition: number;
  reduceAmount: number;
}

interface FormData {
  name: string;
  type: 'discount' | 'fullReduce' | 'bundle';
  dateRange: [Dayjs, Dayjs];
  minDiscountRate: number;
  discountRate?: number;
  fullReduceRules?: FullReduceRule[];
  bundleProducts?: string[];
  bundlePrice?: number;
  minPurchase?: number;
  maxDiscount?: number;
  selectedProducts: string[];
}

export default function PromotionCreate() {
  const { message } = AntdApp.useApp();
  const navigate = useNavigate();
  const { createPromotion, validatePromotion, calculateDiscount } = usePromotionStore();
  const [current, setCurrent] = useState(0);
  const [form] = Form.useForm<FormData>();
  const [formData, setFormData] = useState<Partial<FormData>>({
    type: 'discount',
    minDiscountRate: 90,
    fullReduceRules: [{ condition: 100, reduceAmount: 10 }],
    selectedProducts: [],
  });
  const [selectedProductIds, setSelectedProductIds] = useState<string[]>([]);
  const [productSearch, setProductSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string | undefined>();
  const [submitLoading, setSubmitLoading] = useState(false);
  const [validateModal, setValidateModal] = useState(false);
  const [validateMessage, setValidateMessage] = useState('');

  const steps = [
    { title: '基本信息', icon: <Info className="w-4 h-4" /> },
    { title: '规则设置', icon: <Gift className="w-4 h-4" /> },
    { title: '商品选择', icon: <ShoppingCart className="w-4 h-4" /> },
    { title: '预览确认', icon: <Check className="w-4 h-4" /> },
  ];

  const filteredProducts = useMemo(() => {
    return (productsData as Product[]).filter((p) => {
      if (productSearch && !p.name.toLowerCase().includes(productSearch.toLowerCase())) {
        return false;
      }
      if (categoryFilter && p.category !== categoryFilter) {
        return false;
      }
      return true;
    });
  }, [productSearch, categoryFilter]);

  const selectedProducts = useMemo(() => {
    return (productsData as Product[]).filter((p) => selectedProductIds.includes(p.id));
  }, [selectedProductIds]);

  const promotionTypeLabel: Record<string, string> = {
    discount: '折扣',
    fullReduce: '满减',
    bundle: '捆绑',
  };

  const handleFormValuesChange = (_: unknown, allValues: FormData) => {
    setFormData((prev) => ({ ...prev, ...allValues }));
  };

  const handleNext = async () => {
    try {
      if (current === 0) {
        await form.validateFields(['name', 'type', 'dateRange', 'minDiscountRate']);
      } else if (current === 1) {
        const values = await form.getFieldsValue();
        if (values.type === 'discount') {
          if (!values.discountRate || values.discountRate <= 0 || values.discountRate > 1) {
            message.error('请输入有效的折扣率（0-1之间）');
            return;
          }
        } else if (values.type === 'fullReduce') {
          if (!values.fullReduceRules || values.fullReduceRules.length === 0) {
            message.error('请至少添加一条满减规则');
            return;
          }
        } else if (values.type === 'bundle') {
          if (!values.bundleProducts || values.bundleProducts.length < 2) {
            message.error('请至少选择2个组合商品');
            return;
          }
          if (!values.bundlePrice || values.bundlePrice <= 0) {
            message.error('请输入有效的组合价格');
            return;
          }
        }
      } else if (current === 2) {
        if (selectedProductIds.length === 0) {
          message.error('请至少选择一个商品');
          return;
        }
        setFormData((prev) => ({ ...prev, selectedProducts: selectedProductIds }));
      }
      setCurrent(current + 1);
    } catch {
    }
  };

  const handlePrev = () => {
    setCurrent(current - 1);
  };

  const handleAddFullReduceRule = () => {
    const rules = formData.fullReduceRules || [];
    form.setFieldValue('fullReduceRules', [...rules, { condition: 0, reduceAmount: 0 }]);
    setFormData((prev) => ({
      ...prev,
      fullReduceRules: [...rules, { condition: 0, reduceAmount: 0 }],
    }));
  };

  const handleRemoveFullReduceRule = (index: number) => {
    const rules = formData.fullReduceRules || [];
    const newRules = rules.filter((_, i) => i !== index);
    form.setFieldValue('fullReduceRules', newRules);
    setFormData((prev) => ({ ...prev, fullReduceRules: newRules }));
  };

  const handleUpdateFullReduceRule = (index: number, field: 'condition' | 'reduceAmount', value: number | null) => {
    if (value === null) return;
    const rules = [...(formData.fullReduceRules || [])];
    rules[index] = { ...rules[index], [field]: value };
    form.setFieldValue('fullReduceRules', rules);
    setFormData((prev) => ({ ...prev, fullReduceRules: rules }));
  };

  const previewCalculation = useMemo(() => {
    if (selectedProducts.length === 0) return null;

    const sampleProduct = selectedProducts[0];
    const mockItems = [
      {
        productId: sampleProduct.id,
        productName: sampleProduct.name,
        quantity: 1,
        unitPrice: sampleProduct.price,
        discount: 0,
        subtotal: sampleProduct.price,
      },
    ];

    let mockPromotions: Promotion[] = [];
    let rules: PromotionRule;

    if (formData.type === 'discount') {
      rules = {
        type: 'discount',
        discountRate: formData.discountRate || 0.9,
        description: `全场${(formData.discountRate || 0.9) * 10}折`,
      };
    } else if (formData.type === 'fullReduce') {
      const firstRule = formData.fullReduceRules?.[0] || { condition: 100, reduceAmount: 10 };
      rules = {
        type: 'fullReduce',
        condition: firstRule.condition,
        reduceAmount: firstRule.reduceAmount,
        description: `满${firstRule.condition}减${firstRule.reduceAmount}`,
      };
    } else {
      rules = {
        type: 'bundle',
        bundleProducts: formData.bundleProducts || [],
        bundlePrice: formData.bundlePrice || 0,
        description: `组合价¥${formData.bundlePrice || 0}`,
      };
    }

    mockPromotions = [
      {
        id: 'preview',
        name: formData.name || '预览活动',
        type: formData.type || 'discount',
        rules,
        products: selectedProductIds,
        startTime: formData.dateRange?.[0]?.format('YYYY-MM-DD HH:mm:ss') || dayjs().format('YYYY-MM-DD HH:mm:ss'),
        endTime: formData.dateRange?.[1]?.format('YYYY-MM-DD HH:mm:ss') || dayjs().add(7, 'day').format('YYYY-MM-DD HH:mm:ss'),
        status: 'active',
        minPurchase: formData.minPurchase || 0,
        maxDiscount: formData.maxDiscount || 0,
      },
    ];

    const tempStore = { promotions: mockPromotions };
    const originalGet = () => tempStore;

    let subtotal = mockItems.reduce((sum, p) => sum + p.quantity * p.unitPrice, 0);
    let discountAmount = 0;
    const appliedPromotions: string[] = [];

    mockPromotions.forEach((promo) => {
      const applicableProducts = mockItems.filter((p) => promo.products.includes(p.productId));
      if (applicableProducts.length === 0) return;

      const applicableSubtotal = applicableProducts.reduce(
        (sum, p) => sum + p.quantity * p.unitPrice,
        0
      );

      if (promo.minPurchase > 0 && applicableSubtotal < promo.minPurchase) return;

      if (promo.type === 'discount' && promo.rules.discountRate) {
        const discount = applicableSubtotal * (1 - promo.rules.discountRate);
        const actualDiscount = promo.maxDiscount > 0 ? Math.min(discount, promo.maxDiscount) : discount;
        discountAmount += actualDiscount;
        appliedPromotions.push(promo.name);
      } else if (promo.type === 'fullReduce' && promo.rules.condition && promo.rules.reduceAmount) {
        const times = Math.floor(applicableSubtotal / promo.rules.condition);
        const discount = times * promo.rules.reduceAmount;
        const actualDiscount = promo.maxDiscount > 0 ? Math.min(discount, promo.maxDiscount) : discount;
        discountAmount += actualDiscount;
        appliedPromotions.push(promo.name);
      }
    });

    const goldMemberRate = 0.95;
    const afterPromoTotal = subtotal - discountAmount;
    const memberDiscount = afterPromoTotal * (1 - goldMemberRate);
    const memberDiscountAmount = memberDiscount;
    const finalTotalWithMember = Math.max(0, Math.round((afterPromoTotal - memberDiscount) * 100) / 100);

    return {
      originalPrice: subtotal,
      discountAmount: Math.round(discountAmount * 100) / 100,
      finalTotal: Math.round((subtotal - discountAmount) * 100) / 100,
      memberDiscountAmount: Math.round(memberDiscountAmount * 100) / 100,
      finalTotalWithMember,
      appliedPromotions,
    };
  }, [selectedProducts, formData, selectedProductIds]);

  const handleSubmit = async () => {
    if (!formData.name || !formData.type || !formData.dateRange) {
      message.error('请完善所有必要信息');
      return;
    }

    let rules: PromotionRule;
    if (formData.type === 'discount') {
      rules = {
        type: 'discount',
        discountRate: formData.discountRate,
        description: `全场${(formData.discountRate || 0.9) * 10}折`,
      };
    } else if (formData.type === 'fullReduce') {
      const firstRule = formData.fullReduceRules?.[0] || { condition: 100, reduceAmount: 10 };
      rules = {
        type: 'fullReduce',
        condition: firstRule.condition,
        reduceAmount: firstRule.reduceAmount,
        description: `满${firstRule.condition}减${firstRule.reduceAmount}`,
      };
    } else {
      rules = {
        type: 'bundle',
        bundleProducts: formData.bundleProducts,
        bundlePrice: formData.bundlePrice,
        description: `组合价¥${formData.bundlePrice || 0}`,
      };
    }

    setSubmitLoading(true);
    try {
      const newPromotion = await createPromotion({
        name: formData.name,
        type: formData.type,
        rules,
        products: selectedProductIds,
        startTime: formData.dateRange[0].format('YYYY-MM-DD HH:mm:ss'),
        endTime: formData.dateRange[1].format('YYYY-MM-DD HH:mm:ss'),
        minPurchase: formData.minPurchase,
        maxDiscount: formData.maxDiscount,
      });

      if (newPromotion) {
        const validation = await validatePromotion(newPromotion.id);
        if (!validation.valid) {
          setValidateMessage(validation.message || '促销校验失败');
          setValidateModal(true);
          setSubmitLoading(false);
          return;
        }

        if (formData.type === 'discount' && formData.discountRate) {
          const maxAllowedRate = (formData.minDiscountRate || 90) / 100;
          if (formData.discountRate < maxAllowedRate - 0.01) {
            setValidateMessage(
              `折扣率 ${(formData.discountRate * 10).toFixed(1)}折 低于最低限制 ${(maxAllowedRate * 10).toFixed(1)}折，请确认是否继续`
            );
            setValidateModal(true);
            setSubmitLoading(false);
            return;
          }
        }

        message.success('促销活动创建成功');
        setTimeout(() => navigate('/promotion'), 800);
      }
    } catch {
      message.error('创建失败，请重试');
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleConfirmSubmit = async () => {
    setValidateModal(false);
    message.success('促销活动创建成功');
    setTimeout(() => navigate('/promotion'), 800);
  };

  const productColumns: ColumnsType<Product> = [
    {
      title: '商品名称',
      dataIndex: 'name',
      key: 'name',
      render: (text, record) => (
        <div className="flex items-center gap-2">
          <TagIcon className="w-4 h-4 text-gray-400" />
          <span>{text}</span>
          <Tag color="blue">{record.category}</Tag>
        </div>
      ),
    },
    {
      title: '价格',
      dataIndex: 'price',
      key: 'price',
      width: 120,
      align: 'right',
      render: (text) => <span className="font-semibold text-red-500">¥{text.toFixed(2)}</span>,
    },
    {
      title: '库存',
      dataIndex: 'stock',
      key: 'stock',
      width: 100,
      align: 'center',
      render: (text, record) => (
        <span className={text < record.safetyStock ? 'text-red-500 font-semibold' : ''}>
          {text}
        </span>
      ),
    },
    {
      title: '供应商',
      dataIndex: 'supplier',
      key: 'supplier',
      width: 150,
    },
  ];

  const categories = Array.from(new Set((productsData as Product[]).map((p) => p.category)));

  const renderStepContent = () => {
    switch (current) {
      case 0:
        return (
          <Card className="shadow-sm animate-fade-in">
            <h3 className="text-lg font-semibold mb-6 flex items-center gap-2">
              <Info className="w-5 h-5 text-primary-500" />
              基本信息
            </h3>
            <Form
              form={form}
              layout="vertical"
              initialValues={formData}
              onValuesChange={handleFormValuesChange}
            >
              <Row gutter={24}>
                <Col xs={24} md={12}>
                  <Form.Item
                    label="活动名称"
                    name="name"
                    rules={[{ required: true, message: '请输入活动名称' }]}
                  >
                    <Input placeholder="请输入活动名称" size="large" prefix={<TagIcon className="w-4 h-4 text-gray-400" />} />
                  </Form.Item>
                </Col>
                <Col xs={24} md={12}>
                  <Form.Item
                    label="活动类型"
                    name="type"
                    rules={[{ required: true, message: '请选择活动类型' }]}
                  >
                    <Radio.Group size="large" className="w-full">
                      <Radio.Button value="discount" className="flex-1 text-center">
                        <Percent className="w-4 h-4 inline mr-1" />
                        折扣
                      </Radio.Button>
                      <Radio.Button value="fullReduce" className="flex-1 text-center">
                        <Gift className="w-4 h-4 inline mr-1" />
                        满减
                      </Radio.Button>
                      <Radio.Button value="bundle" className="flex-1 text-center">
                        <ShoppingCart className="w-4 h-4 inline mr-1" />
                        捆绑
                      </Radio.Button>
                    </Radio.Group>
                  </Form.Item>
                </Col>
              </Row>
              <Row gutter={24}>
                <Col xs={24} md={12}>
                  <Form.Item
                    label="活动时间"
                    name="dateRange"
                    rules={[{ required: true, message: '请选择活动时间' }]}
                  >
                    <RangePicker
                      showTime={{ format: 'HH:mm' }}
                      format="YYYY-MM-DD HH:mm"
                      style={{ width: '100%' }}
                      size="large"
                      suffixIcon={<Clock className="w-4 h-4 text-gray-400" />}
                    />
                  </Form.Item>
                </Col>
                <Col xs={24} md={12}>
                  <Form.Item
                    label={
                      <span className="flex items-center gap-1">
                        最低折扣率限制
                        <span className="text-xs text-gray-400">（{formData.minDiscountRate || 90}折以下需审批）</span>
                      </span>
                    }
                    name="minDiscountRate"
                  >
                    <Slider
                      min={50}
                      max={100}
                      marks={{
                        50: '5折',
                        70: '7折',
                        80: '8折',
                        90: '9折',
                        100: '原价',
                      }}
                      tooltip={{ formatter: (value) => `${value}折` }}
                    />
                  </Form.Item>
                </Col>
              </Row>
            </Form>
          </Card>
        );

      case 1:
        return (
          <Card className="shadow-sm animate-fade-in">
            <h3 className="text-lg font-semibold mb-6 flex items-center gap-2">
              <Gift className="w-5 h-5 text-primary-500" />
              规则设置 - {promotionTypeLabel[formData.type || 'discount']}
            </h3>
            <Form form={form} layout="vertical" initialValues={formData} onValuesChange={handleFormValuesChange}>
              {formData.type === 'discount' && (
                <Row gutter={24}>
                  <Col xs={24} md={12}>
                    <Form.Item
                      label="折扣率"
                      name="discountRate"
                      rules={[{ required: true, message: '请输入折扣率' }]}
                      extra="例如：8.5折 = 0.85"
                    >
                      <InputNumber
                        min={0.1}
                        max={1}
                        step={0.05}
                        style={{ width: '100%' }}
                        size="large"
                        placeholder="请输入折扣率（0-1）"
                        addonAfter={<Percent className="w-4 h-4" />}
                      />
                    </Form.Item>
                  </Col>
                  <Col xs={24} md={6}>
                    <Form.Item label="最低消费" name="minPurchase">
                      <InputNumber
                        min={0}
                        style={{ width: '100%' }}
                        size="large"
                        placeholder="0"
                        prefix="¥"
                      />
                    </Form.Item>
                  </Col>
                  <Col xs={24} md={6}>
                    <Form.Item label="最高优惠" name="maxDiscount">
                      <InputNumber
                        min={0}
                        style={{ width: '100%' }}
                        size="large"
                        placeholder="不限制"
                        prefix="¥"
                      />
                    </Form.Item>
                  </Col>
                </Row>
              )}

              {formData.type === 'fullReduce' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-sm font-medium text-gray-700">满减规则（可多级）</span>
                    <Button
                      type="dashed"
                      icon={<Plus className="w-4 h-4" />}
                      onClick={handleAddFullReduceRule}
                    >
                      添加规则
                    </Button>
                  </div>
                  {(formData.fullReduceRules || [{ condition: 100, reduceAmount: 10 }]).map((rule, index) => (
                    <Card key={index} size="small" className="bg-gray-50">
                      <Row gutter={16} align="middle">
                        <Col xs={24} sm={8}>
                          <div className="flex items-center gap-2">
                            <span className="text-sm text-gray-500 whitespace-nowrap">满</span>
                            <InputNumber
                              min={0}
                              value={rule.condition}
                              onChange={(v) => handleUpdateFullReduceRule(index, 'condition', v)}
                              style={{ width: '100%' }}
                              prefix="¥"
                            />
                            <span className="text-sm text-gray-500 whitespace-nowrap">元</span>
                          </div>
                        </Col>
                        <Col xs={24} sm={8}>
                          <div className="flex items-center gap-2">
                            <span className="text-sm text-gray-500 whitespace-nowrap">减</span>
                            <InputNumber
                              min={0}
                              value={rule.reduceAmount}
                              onChange={(v) => handleUpdateFullReduceRule(index, 'reduceAmount', v)}
                              style={{ width: '100%' }}
                              prefix="¥"
                            />
                            <span className="text-sm text-gray-500 whitespace-nowrap">元</span>
                          </div>
                        </Col>
                        <Col xs={24} sm={8}>
                          <Button
                            danger
                            type="text"
                            icon={<Minus className="w-4 h-4" />}
                            onClick={() => handleRemoveFullReduceRule(index)}
                            disabled={(formData.fullReduceRules?.length || 1) <= 1}
                          >
                            删除
                          </Button>
                        </Col>
                      </Row>
                    </Card>
                  ))}
                  <Row gutter={24} className="mt-4">
                    <Col xs={24} md={12}>
                      <Form.Item label="最高优惠金额" name="maxDiscount">
                        <InputNumber
                          min={0}
                          style={{ width: '100%' }}
                          size="large"
                          placeholder="不限制"
                          prefix="¥"
                        />
                      </Form.Item>
                    </Col>
                  </Row>
                </div>
              )}

              {formData.type === 'bundle' && (
                <div className="space-y-4">
                  <Form.Item
                    label="选择组合商品"
                    name="bundleProducts"
                    rules={[{ required: true, message: '请选择组合商品' }]}
                  >
                    <Select
                      mode="multiple"
                      placeholder="请选择至少2个商品"
                      style={{ width: '100%' }}
                      size="large"
                      onChange={(value) => setFormData((prev) => ({ ...prev, bundleProducts: value }))}
                    >
                      {(productsData as Product[]).map((p) => (
                        <Option key={p.id} value={p.id}>
                          {p.name} - ¥{p.price}
                        </Option>
                      ))}
                    </Select>
                  </Form.Item>
                  <Form.Item
                    label="组合价格"
                    name="bundlePrice"
                    rules={[{ required: true, message: '请输入组合价格' }]}
                  >
                    <InputNumber
                      min={0}
                      style={{ width: 300 }}
                      size="large"
                      placeholder="请输入组合价格"
                      prefix="¥"
                    />
                  </Form.Item>
                  {formData.bundleProducts && formData.bundleProducts.length > 0 && formData.bundlePrice && (
                    <div className="bg-blue-50 rounded-lg p-4">
                      <p className="text-sm text-blue-700">
                        原价合计：¥
                        {formData.bundleProducts
                          .map(
                            (id) => (productsData as Product[]).find((p) => p.id === id)?.price || 0
                          )
                          .reduce((a, b) => a + b, 0)
                          .toFixed(2)}
                      </p>
                      <p className="text-sm font-bold text-red-600 mt-1">
                        组合价：¥{formData.bundlePrice.toFixed(2)}，节省 ¥
                        {(
                          formData.bundleProducts
                            .map(
                              (id) => (productsData as Product[]).find((p) => p.id === id)?.price || 0
                            )
                            .reduce((a, b) => a + b, 0) - formData.bundlePrice
                        ).toFixed(2)}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </Form>
          </Card>
        );

      case 2:
        return (
          <Card className="shadow-sm animate-fade-in">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <ShoppingCart className="w-5 h-5 text-primary-500" />
                选择参与商品
              </h3>
              <Tag color="blue" className="text-sm">
                已选择 {selectedProductIds.length} 个商品
              </Tag>
            </div>
            <Row gutter={16} className="mb-4">
              <Col xs={24} sm={12} md={8}>
                <Input.Search
                  placeholder="搜索商品名称"
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  allowClear
                  size="large"
                />
              </Col>
              <Col xs={24} sm={12} md={8}>
                <Select
                  placeholder="按分类筛选"
                  value={categoryFilter}
                  onChange={setCategoryFilter}
                  allowClear
                  style={{ width: '100%' }}
                  size="large"
                >
                  {categories.map((c) => (
                    <Option key={c} value={c}>
                      {c}
                    </Option>
                  ))}
                </Select>
              </Col>
            </Row>
            <Table
              rowKey="id"
              columns={productColumns}
              dataSource={filteredProducts}
              rowSelection={{
                selectedRowKeys: selectedProductIds,
                onChange: (keys) => setSelectedProductIds(keys as string[]),
              }}
              pagination={{
                showSizeChanger: true,
                showQuickJumper: true,
                pageSize: 10,
              }}
              scroll={{ y: 400 }}
            />
          </Card>
        );

      case 3:
        return (
          <div className="space-y-6 animate-fade-in">
            <Row gutter={16}>
              <Col xs={24} lg={14}>
                <Card className="shadow-sm">
                  <h3 className="text-lg font-semibold mb-6 flex items-center gap-2">
                    <Check className="w-5 h-5 text-primary-500" />
                    活动信息预览
                  </h3>
                  <Descriptions column={1} bordered size="middle">
                    <Descriptions.Item label="活动名称">{formData.name}</Descriptions.Item>
                    <Descriptions.Item label="活动类型">
                      <Tag color={formData.type === 'discount' ? 'blue' : formData.type === 'fullReduce' ? 'orange' : 'purple'}>
                        {promotionTypeLabel[formData.type || 'discount']}
                      </Tag>
                    </Descriptions.Item>
                    <Descriptions.Item label="活动时间">
                      {formData.dateRange?.[0]?.format('YYYY-MM-DD HH:mm')} ~{' '}
                      {formData.dateRange?.[1]?.format('YYYY-MM-DD HH:mm')}
                    </Descriptions.Item>
                    <Descriptions.Item label="最低折扣率限制">
                      {formData.minDiscountRate || 90}折
                    </Descriptions.Item>
                    {formData.type === 'discount' && (
                      <Descriptions.Item label="折扣率">
                        <span className="font-bold text-red-500">
                          {(formData.discountRate || 0) * 10}折
                        </span>
                      </Descriptions.Item>
                    )}
                    {formData.type === 'fullReduce' && (
                      <Descriptions.Item label="满减规则">
                        <div className="space-y-1">
                          {formData.fullReduceRules?.map((r, i) => (
                            <div key={i} className="text-sm">
                              满¥{r.condition}减¥{r.reduceAmount}
                            </div>
                          ))}
                        </div>
                      </Descriptions.Item>
                    )}
                    {formData.type === 'bundle' && (
                      <>
                        <Descriptions.Item label="组合商品">
                          <div className="space-y-1">
                            {formData.bundleProducts?.map((id) => {
                              const p = (productsData as Product[]).find((x) => x.id === id);
                              return (
                                <div key={id} className="text-sm">
                                  {p?.name} - ¥{p?.price}
                                </div>
                              );
                            })}
                          </div>
                        </Descriptions.Item>
                        <Descriptions.Item label="组合价格">
                          <span className="font-bold text-red-500">¥{formData.bundlePrice?.toFixed(2)}</span>
                        </Descriptions.Item>
                      </>
                    )}
                    <Descriptions.Item label="参与商品数">
                      <span className="font-semibold">{selectedProducts.length} 个</span>
                    </Descriptions.Item>
                    {formData.minPurchase && formData.minPurchase > 0 && (
                      <Descriptions.Item label="最低消费">¥{formData.minPurchase}</Descriptions.Item>
                    )}
                    {formData.maxDiscount && formData.maxDiscount > 0 && (
                      <Descriptions.Item label="最高优惠">¥{formData.maxDiscount}</Descriptions.Item>
                    )}
                  </Descriptions>
                  <Divider />
                  <div>
                    <p className="text-sm font-medium text-gray-700 mb-3">参与商品列表：</p>
                    <div className="flex flex-wrap gap-2">
                      {selectedProducts.map((p) => (
                        <Tag key={p.id} color="blue">
                          {p.name}
                        </Tag>
                      ))}
                    </div>
                  </div>
                </Card>
              </Col>
              <Col xs={24} lg={10}>
                <Card className="shadow-sm sticky top-6">
                  <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <Calculator className="w-5 h-5 text-primary-500" />
                    优惠计算预览
                  </h3>
                  {previewCalculation ? (
                    <div className="space-y-4">
                      <div className="bg-gray-50 rounded-lg p-4">
                        <p className="text-xs text-gray-500 mb-2">模拟购买1件商品</p>
                        <p className="text-sm text-gray-600">
                          商品：{selectedProducts[0]?.name}
                        </p>
                      </div>
                      <div className="space-y-3">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-500">商品原价</span>
                          <span>¥{previewCalculation.originalPrice.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-500 flex items-center gap-1">
                            <Gift className="w-3.5 h-3.5" />
                            活动优惠
                          </span>
                          <span className="text-red-500 font-semibold">
                            -¥{previewCalculation.discountAmount.toFixed(2)}
                          </span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-500 flex items-center gap-1">
                            <UserCheck className="w-3.5 h-3.5" />
                            金卡会员叠加
                          </span>
                          <span className="text-orange-500 font-semibold">
                            -¥{previewCalculation.memberDiscountAmount.toFixed(2)}
                          </span>
                        </div>
                        <Divider className="my-2" />
                        <div className="flex justify-between">
                          <span className="font-medium text-gray-700">活动价</span>
                          <span className="text-lg font-bold text-primary-600">
                            ¥{previewCalculation.finalTotal.toFixed(2)}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="font-medium text-gray-700">会员叠加后</span>
                          <span className="text-xl font-bold text-red-500">
                            ¥{previewCalculation.finalTotalWithMember.toFixed(2)}
                          </span>
                        </div>
                      </div>
                      {previewCalculation.appliedPromotions.length > 0 && (
                        <div className="pt-3 border-t">
                          <p className="text-xs text-gray-500 mb-2">已应用优惠：</p>
                          <div className="flex flex-wrap gap-1">
                            {previewCalculation.appliedPromotions.map((name, i) => (
                              <Tag key={i} color="green" className="text-xs">
                                {name}
                              </Tag>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-gray-400">
                      <ShoppingCart className="w-12 h-12 mx-auto mb-2 opacity-50" />
                      <p>请先选择商品以预览优惠</p>
                    </div>
                  )}
                </Card>
              </Col>
            </Row>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button icon={<ArrowLeft className="w-4 h-4" />} onClick={() => navigate('/promotion')}>
            返回
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">创建促销活动</h1>
            <p className="text-sm text-gray-500 mt-1">按步骤完成活动配置</p>
          </div>
        </div>
      </div>

      <Card className="shadow-sm">
        <Steps current={current} items={steps} className="mb-8" />
      </Card>

      {renderStepContent()}

      <Card className="shadow-sm bg-gray-50/50">
        <div className="flex justify-between">
          <Button disabled={current === 0} onClick={handlePrev} icon={<ArrowLeft className="w-4 h-4" />}>
            上一步
          </Button>
          <Space>
            {current < steps.length - 1 ? (
              <Button type="primary" onClick={handleNext} icon={<ArrowRight className="w-4 h-4" />}>
                下一步
              </Button>
            ) : (
              <Button
                type="primary"
                onClick={handleSubmit}
                loading={submitLoading}
                icon={<Check className="w-4 h-4" />}
              >
                提交创建
              </Button>
            )}
          </Space>
        </div>
      </Card>

      <Modal
        title={
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-orange-500" />
            确认提示
          </div>
        }
        open={validateModal}
        onOk={handleConfirmSubmit}
        onCancel={() => setValidateModal(false)}
        okText="确认创建"
        cancelText="返回修改"
      >
        <p className="text-gray-700">{validateMessage}</p>
      </Modal>
    </div>
  );
}

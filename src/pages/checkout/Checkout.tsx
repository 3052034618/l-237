import { useState, useMemo } from 'react';
import {
  Input,
  Button,
  Card,
  Radio,
  Modal,
  App as AntdApp,
  Tag,
  Empty,
  Space,
  Divider,
} from 'antd';
import {
  ShoppingCart,
  Search,
  User,
  Minus,
  Plus,
  Trash2,
  CreditCard,
  Banknote,
  QrCode,
  Award,
  RefreshCw,
  Receipt,
  Package,
  Clock,
  Store,
  UserCheck,
} from 'lucide-react';
import { useCheckoutStore } from '@/store/checkout.store';
import { usePromotionStore } from '@/store/promotion.store';
import { mockProducts } from '@/data/mock/checkout';
import type { Product, Transaction } from '@/types';

const { Search: SearchInput } = Input;

const categories = ['全部', '生鲜', '食品', '饮料', '日用品', '调味品', '冷冻'];

const categoryColors: Record<string, string> = {
  生鲜: 'bg-green-100 text-green-700',
  食品: 'bg-blue-100 text-blue-700',
  饮料: 'bg-cyan-100 text-cyan-700',
  日用品: 'bg-purple-100 text-purple-700',
  调味品: 'bg-orange-100 text-orange-700',
  冷冻: 'bg-sky-100 text-sky-700',
};

const categoryBgColors: Record<string, string> = {
  生鲜: 'from-green-400 to-green-600',
  食品: 'from-blue-400 to-blue-600',
  饮料: 'from-cyan-400 to-cyan-600',
  日用品: 'from-purple-400 to-purple-600',
  调味品: 'from-orange-400 to-orange-600',
  冷冻: 'from-sky-400 to-sky-600',
};

const paymentMethodLabels: Record<string, string> = {
  cash: '现金',
  wechat: '微信支付',
  alipay: '支付宝',
  card: '银行卡',
};

export default function Checkout() {
  const { message } = AntdApp.useApp();
  const [searchKeyword, setSearchKeyword] = useState('');
  const [activeCategory, setActiveCategory] = useState('全部');
  const [memberPhone, setMemberPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'wechat' | 'alipay' | 'card'>('wechat');
  const [receiptVisible, setReceiptVisible] = useState(false);
  const [lastTransaction, setLastTransaction] = useState<Transaction | null>(null);
  const [loading, setLoading] = useState(false);

  const {
    cart,
    currentMember,
    cartTotal,
    cartCount,
    addToCart,
    removeFromCart,
    updateQty,
    clearCart,
    setMember,
    removeMember,
    checkout,
  } = useCheckoutStore();

  const { calculateDiscount } = usePromotionStore();

  const filteredProducts = useMemo(() => {
    return mockProducts.filter((product) => {
      const matchCategory = activeCategory === '全部' || product.category === activeCategory;
      const matchKeyword =
        !searchKeyword ||
        product.name.toLowerCase().includes(searchKeyword.toLowerCase()) ||
        product.barcode.includes(searchKeyword) ||
        product.id.toLowerCase().includes(searchKeyword.toLowerCase());
      return matchCategory && matchKeyword;
    });
  }, [activeCategory, searchKeyword]);

  const discountInfo = useMemo(() => {
    return calculateDiscount(cart, currentMember?.level);
  }, [cart, currentMember, calculateDiscount]);

  const handleSearchMember = async () => {
    if (!memberPhone.trim()) {
      message.warning('请输入会员手机号');
      return;
    }
    const success = await setMember(memberPhone.trim());
    if (success) {
      message.success('会员识别成功');
    } else {
      message.error('未找到该会员');
    }
  };

  const handleCheckout = async () => {
    if (cart.length === 0) {
      message.warning('购物车为空');
      return;
    }
    setLoading(true);
    try {
      const result = await checkout(paymentMethod);
      if (result) {
        setLastTransaction(result);
        setReceiptVisible(true);
        message.success('结算成功');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleProductClick = (product: Product) => {
    if (product.stock <= 0) {
      message.warning('库存不足');
      return;
    }
    addToCart(product);
  };

  const renderProductIcon = (category: string) => {
    const colorClass = categoryBgColors[category] || 'from-gray-400 to-gray-600';
    return (
      <div className={`w-full aspect-square rounded-xl bg-gradient-to-br ${colorClass} flex items-center justify-center`}>
        <Package className="w-10 h-10 text-white" />
      </div>
    );
  };

  return (
    <div className="h-full flex bg-gray-50">
      <div className="w-3/5 p-6 flex flex-col gap-4 overflow-hidden">
        <div className="flex gap-3">
          <div className="flex-1">
            <SearchInput
              prefix={<Search className="w-5 h-5 text-gray-400" />}
              placeholder="输入商品名称、SKU或扫码..."
              size="large"
              allowClear
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              className="!text-base"
            />
          </div>
        </div>

        <div className="flex gap-2 flex-wrap">
          {categories.map((cat) => (
            <Button
              key={cat}
              type={activeCategory === cat ? 'primary' : 'default'}
              size="large"
              onClick={() => setActiveCategory(cat)}
              className={activeCategory === cat ? '' : '!text-base'}
            >
              {cat}
            </Button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto">
          {filteredProducts.length === 0 ? (
            <div className="h-full flex items-center justify-center">
              <Empty description="暂无商品" />
            </div>
          ) : (
            <div className="grid grid-cols-4 gap-4">
              {filteredProducts.map((product) => (
                <Card
                  key={product.id}
                  hoverable
                  onClick={() => handleProductClick(product)}
                  className="cursor-pointer transition-all hover:!shadow-lg border-2 border-transparent hover:border-primary-400"
                  styles={{ body: { padding: 12 } }}
                >
                  <div className="space-y-3">
                    {renderProductIcon(product.category)}
                    <div>
                      <h4 className="font-medium text-gray-900 line-clamp-2 min-h-[48px]">
                        {product.name}
                      </h4>
                      <div className="flex items-center justify-between mt-2">
                        <span className="text-xl font-bold text-primary-600">
                          ¥{product.price.toFixed(2)}
                        </span>
                        <Tag
                          className={categoryColors[product.category] || 'bg-gray-100 text-gray-700'}
                          bordered={false}
                        >
                          {product.category}
                        </Tag>
                      </div>
                      <div className="mt-1 text-sm text-gray-500">
                        库存：{product.stock}{product.unit}
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="w-2/5 bg-white border-l border-gray-200 flex flex-col">
        <Card className="!rounded-none !border-x-0 !border-t-0" styles={{ body: { padding: 16 } }}>
          <div className="flex items-center gap-2 mb-3">
            <User className="w-5 h-5 text-gray-600" />
            <span className="font-semibold text-gray-800">会员识别</span>
          </div>
          {currentMember ? (
            <div className="bg-gradient-to-r from-primary-50 to-accent-50 rounded-xl p-4">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-primary-500 flex items-center justify-center">
                    <UserCheck className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <div className="font-semibold text-gray-900 text-lg">{currentMember.name}</div>
                    <div className="flex items-center gap-2 mt-1">
                      <Tag color="gold" icon={<Award className="w-3 h-3" />}>
                        {currentMember.level}会员
                      </Tag>
                      <span className="text-sm text-gray-600">
                        积分：<span className="font-semibold text-primary-600">{currentMember.points}</span>
                      </span>
                    </div>
                  </div>
                </div>
                <Button
                  type="text"
                  size="small"
                  icon={<RefreshCw className="w-4 h-4" />}
                  onClick={removeMember}
                >
                  更换
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex gap-2">
              <Input
                size="large"
                placeholder="输入会员手机号"
                value={memberPhone}
                onChange={(e) => setMemberPhone(e.target.value)}
                onPressEnter={handleSearchMember}
                className="flex-1"
              />
              <Button
                type="primary"
                size="large"
                icon={<Search className="w-5 h-5" />}
                onClick={handleSearchMember}
              >
                识别
              </Button>
              <div className="text-sm text-gray-500 mt-2 w-full">
                <User className="w-4 h-4 inline mr-1" />
                普通顾客（无会员折扣）
              </div>
            </div>
          )}
        </Card>

        <Card
          className="!rounded-none !border-x-0 !border-t-0 flex-1 flex flex-col !min-h-0"
          styles={{ body: { padding: 16, flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 } }}
          title={
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShoppingCart className="w-5 h-5 text-gray-600" />
                <span className="font-semibold">购物车</span>
                <Tag color="primary">{cartCount}件</Tag>
              </div>
              {cart.length > 0 && (
                <Button
                  type="text"
                  danger
                  size="small"
                  icon={<Trash2 className="w-4 h-4" />}
                  onClick={clearCart}
                >
                  清空
                </Button>
              )}
            </div>
          }
        >
          <div className="flex-1 overflow-y-auto -mx-4 px-4">
            {cart.length === 0 ? (
              <div className="h-full flex items-center justify-center">
                <Empty description="购物车为空，请添加商品" />
              </div>
            ) : (
              <div className="space-y-2">
                {cart.map((item) => (
                  <div
                    key={item.productId}
                    className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-gray-900 truncate">{item.productName}</div>
                      <div className="text-sm text-gray-500 mt-0.5">
                        ¥{item.unitPrice.toFixed(2)} × {item.quantity}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        type="text"
                        size="large"
                        shape="circle"
                        icon={<Minus className="w-4 h-4" />}
                        onClick={() => updateQty(item.productId, item.quantity - 1)}
                        className="!w-9 !h-9 !min-w-0 !p-0"
                      />
                      <span className="w-10 text-center font-semibold text-lg">{item.quantity}</span>
                      <Button
                        type="text"
                        size="large"
                        shape="circle"
                        icon={<Plus className="w-4 h-4" />}
                        onClick={() => updateQty(item.productId, item.quantity + 1)}
                        className="!w-9 !h-9 !min-w-0 !p-0"
                      />
                    </div>
                    <div className="w-24 text-right">
                      <div className="font-bold text-primary-600 text-lg">
                        ¥{item.subtotal.toFixed(2)}
                      </div>
                    </div>
                    <Button
                      type="text"
                      danger
                      size="small"
                      icon={<Trash2 className="w-4 h-4" />}
                      onClick={() => removeFromCart(item.productId)}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card>

        <div className="p-4 border-t border-gray-200 space-y-4">
          {(discountInfo.discountAmount > 0 || discountInfo.appliedPromotions.length > 0) && (
            <div className="bg-orange-50 rounded-xl p-3">
              <div className="text-sm font-medium text-orange-700 mb-1">优惠信息</div>
              {discountInfo.appliedPromotions.length > 0 && (
                <div className="flex flex-wrap gap-1 mb-2">
                  {discountInfo.appliedPromotions.map((promo, idx) => (
                    <Tag key={idx} color="orange" bordered={false}>
                      {promo}
                    </Tag>
                  ))}
                </div>
              )}
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">优惠金额</span>
                <span className="font-semibold text-orange-600">-¥{discountInfo.discountAmount.toFixed(2)}</span>
              </div>
            </div>
          )}

          <div className="space-y-2">
            <div className="flex justify-between text-gray-600">
              <span>商品合计</span>
              <span>¥{cartTotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>优惠合计</span>
              <span className="text-orange-600">-¥{discountInfo.discountAmount.toFixed(2)}</span>
            </div>
            <Divider className="my-2" />
            <div className="flex justify-between items-end">
              <span className="text-gray-700 font-medium">实付金额</span>
              <span className="text-4xl font-bold text-primary-600">
                ¥{discountInfo.finalTotal.toFixed(2)}
              </span>
            </div>
          </div>

          <div>
            <div className="text-sm text-gray-600 mb-2">支付方式</div>
            <Radio.Group
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
              className="w-full"
              optionType="button"
              buttonStyle="solid"
              size="large"
            >
              <Radio.Button value="cash" className="!flex-1 !text-center !py-3">
                <Space>
                  <Banknote className="w-5 h-5" />
                  现金
                </Space>
              </Radio.Button>
              <Radio.Button value="wechat" className="!flex-1 !text-center !py-3">
                <Space>
                  <QrCode className="w-5 h-5" />
                  扫码
                </Space>
              </Radio.Button>
              <Radio.Button value="card" className="!flex-1 !text-center !py-3">
                <Space>
                  <CreditCard className="w-5 h-5" />
                  银行卡
                </Space>
              </Radio.Button>
            </Radio.Group>
          </div>

          <Button
            type="primary"
            size="large"
            block
            icon={<ShoppingCart className="w-6 h-6" />}
            loading={loading}
            onClick={handleCheckout}
            disabled={cart.length === 0}
            className="!h-14 !text-xl font-semibold"
          >
            确认结算
          </Button>
        </div>
      </div>

      <Modal
        title={
          <div className="flex items-center gap-2">
            <Receipt className="w-5 h-5" />
            购物小票
          </div>
        }
        open={receiptVisible}
        onCancel={() => setReceiptVisible(false)}
        footer={[
          <Button key="close" onClick={() => setReceiptVisible(false)}>
            关闭
          </Button>,
        ]}
        width={420}
      >
        {lastTransaction && (
          <div className="bg-gray-50 rounded-xl p-5 font-mono text-sm">
            <div className="text-center mb-4">
              <div className="text-xl font-bold text-gray-900">智慧超市</div>
              <div className="text-gray-600 mt-1">购物小票</div>
            </div>

            <div className="space-y-1 text-gray-700 mb-4">
              <div className="flex justify-between">
                <span>订单号：</span>
                <span>{lastTransaction.id}</span>
              </div>
              <div className="flex justify-between">
                <span><Store className="w-3 h-3 inline mr-1" />门店：</span>
                <span>{lastTransaction.storeName}</span>
              </div>
              <div className="flex justify-between">
                <span>收银员：</span>
                <span>{lastTransaction.cashierName}</span>
              </div>
              <div className="flex justify-between">
                <span><Clock className="w-3 h-3 inline mr-1" />时间：</span>
                <span>{lastTransaction.createTime}</span>
              </div>
              {lastTransaction.memberName && (
                <div className="flex justify-between">
                  <span><User className="w-3 h-3 inline mr-1" />会员：</span>
                  <span>{lastTransaction.memberName}</span>
                </div>
              )}
            </div>

            <Divider className="my-3 border-dashed" />

            <div className="space-y-2 mb-4">
              {lastTransaction.items.map((item) => (
                <div key={item.productId}>
                  <div className="flex justify-between">
                    <span className="truncate max-w-[180px]">{item.productName}</span>
                  </div>
                  <div className="flex justify-between text-gray-600 text-xs">
                    <span>¥{item.unitPrice.toFixed(2)} × {item.quantity}</span>
                    <span>¥{item.subtotal.toFixed(2)}</span>
                  </div>
                </div>
              ))}
            </div>

            <Divider className="my-3 border-dashed" />

            <div className="space-y-1">
              <div className="flex justify-between">
                <span>商品合计：</span>
                <span>¥{lastTransaction.totalAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-orange-600">
                <span>优惠：</span>
                <span>-¥{lastTransaction.discountAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>支付方式：</span>
                <span>{paymentMethodLabels[lastTransaction.payMethod] || lastTransaction.payMethod}</span>
              </div>
              <Divider className="my-2 border-dashed" />
              <div className="flex justify-between text-lg font-bold">
                <span>实付：</span>
                <span className="text-primary-600">¥{lastTransaction.payAmount.toFixed(2)}</span>
              </div>
              {lastTransaction.pointsEarned > 0 && (
                <div className="flex justify-between text-sm text-primary-600 mt-2">
                  <span>本次获得积分：</span>
                  <span>+{lastTransaction.pointsEarned}</span>
                </div>
              )}
            </div>

            <div className="text-center mt-5 text-gray-500 text-xs">
              感谢光临，欢迎下次再来！
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

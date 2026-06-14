import { useState, useEffect } from 'react';
import { Form, Input, Button, Alert, App as AntdApp } from 'antd';
import { User, Lock, ShoppingCart, Package, Leaf, Store, Truck, DollarSign, Users, Eye, EyeOff } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/store/auth.store';

interface LoginForm {
  username: string;
  password: string;
}

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, isAuthenticated } = useAuthStore();
  const { message } = AntdApp.useApp();
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm<LoginForm>();

  useEffect(() => {
    if (isAuthenticated) {
      const from = ((location.state as any)?.from) as string | undefined;
      navigate(from || '/dashboard', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (values: LoginForm) => {
    setLoading(true);
    try {
      const success = await login(values.username, values.password);
      if (success) {
        message.success('登录成功！欢迎使用超市智慧运营系统');
        const from = ((location.state as any)?.from) as string | undefined;
        setTimeout(() => navigate(from || '/dashboard', { replace: true }), 300);
      } else {
        message.error('用户名或密码错误，请重试');
      }
    } catch {
      message.error('登录失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-primary-500 via-primary-600 to-primary-800 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-16 w-72 h-72 bg-white rounded-full blur-3xl animate-pulse-soft" />
          <div className="absolute bottom-24 right-20 w-96 h-96 bg-accent-400 rounded-full blur-3xl animate-pulse-soft" style={{ animationDelay: '1s' }} />
          <div className="absolute top-1/2 left-1/3 w-56 h-56 bg-cyan-300 rounded-full blur-3xl animate-pulse-soft" style={{ animationDelay: '0.5s' }} />
        </div>

        <div className="absolute top-16 left-12 w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
          <Store className="w-7 h-7 text-white" />
        </div>
        <div className="absolute top-32 right-24 w-12 h-12 bg-white/15 rounded-xl flex items-center justify-center animate-fade-in-up" style={{ animationDelay: '0.4s' }}>
          <ShoppingCart className="w-6 h-6 text-white" />
        </div>
        <div className="absolute bottom-40 left-20 w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center animate-fade-in-up" style={{ animationDelay: '0.6s' }}>
          <Package className="w-8 h-8 text-white" />
        </div>
        <div className="absolute bottom-24 right-32 w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center animate-fade-in-up" style={{ animationDelay: '0.8s' }}>
          <Leaf className="w-5 h-5 text-white" />
        </div>
        <div className="absolute top-1/2 left-8 w-12 h-12 bg-white/15 rounded-xl flex items-center justify-center animate-fade-in-up" style={{ animationDelay: '1s' }}>
          <Truck className="w-6 h-6 text-white" />
        </div>
        <div className="absolute top-1/3 right-12 w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center animate-fade-in-up" style={{ animationDelay: '1.2s' }}>
          <DollarSign className="w-5 h-5 text-white" />
        </div>

        <div className="relative z-10 flex flex-col justify-center px-16 animate-fade-in-up">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center shadow-lg">
              <Store className="w-8 h-8 text-primary-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white">智慧超市</h1>
              <p className="text-white/70 text-sm mt-0.5">Smart Supermarket System</p>
            </div>
          </div>

          <h2 className="text-4xl font-bold text-white mb-4 leading-tight">
            一站式智慧
            <br />
            运营管理平台
          </h2>
          <p className="text-white/80 text-lg mb-10 max-w-md leading-relaxed">
            实时数据监控 · 智能库存管理 · 精准营销分析
            <br />
            让超市运营更高效、更智能、更简单
          </p>

          <div className="space-y-5">
            {[
              { icon: DollarSign, title: '销售数据可视化', desc: '实时监控销售动态，洞察业务趋势' },
              { icon: Package, title: '智能库存预警', desc: '自动补货提醒，避免缺货与积压' },
              { icon: Users, title: '人员排班优化', desc: '智能预测客流，合理安排人力' },
            ].map((item, idx) => (
              <div key={idx} className="flex items-start gap-4 animate-fade-in-up" style={{ animationDelay: `${0.3 + idx * 0.2}s` }}>
                <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0 backdrop-blur-sm">
                  <item.icon className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h4 className="text-white font-semibold mb-0.5">{item.title}</h4>
                  <p className="text-white/60 text-sm">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="absolute bottom-8 left-16 right-16 flex items-center justify-between text-white/40 text-xs">
          <span>© 2024 智慧超市运营系统</span>
          <span>v1.0.0</span>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center px-6 py-12 bg-gray-50">
        <div className="w-full max-w-md animate-fade-in-up">
          <div className="lg:hidden flex items-center justify-center gap-3 mb-10">
            <div className="w-12 h-12 bg-primary-500 rounded-xl flex items-center justify-center shadow-lg">
              <Store className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">智慧超市</h1>
              <p className="text-gray-500 text-xs mt-0.5">Smart Supermarket System</p>
            </div>
          </div>

          <div className="bg-white rounded-3xl shadow-card-hover p-8 border border-gray-100">
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">欢迎回来 👋</h2>
              <p className="text-gray-500">请登录您的账户继续使用系统</p>
            </div>

            <Form<LoginForm>
              form={form}
              layout="vertical"
              onFinish={handleSubmit}
              autoComplete="off"
              requiredMark={false}
              size="large"
            >
              <Form.Item
                name="username"
                label="用户名"
                rules={[{ required: true, message: '请输入用户名' }]}
              >
                <Input
                  prefix={<User className="w-4 h-4 text-gray-400" />}
                  placeholder="请输入用户名"
                  className="h-12"
                />
              </Form.Item>

              <Form.Item
                name="password"
                label="密码"
                rules={[{ required: true, message: '请输入密码' }]}
              >
                <Input.Password
                  prefix={<Lock className="w-4 h-4 text-gray-400" />}
                  placeholder="请输入密码"
                  className="h-12"
                  iconRender={(visible) => (visible ? <Eye className="w-4 h-4 text-gray-400" /> : <EyeOff className="w-4 h-4 text-gray-400" />)}
                />
              </Form.Item>

              <Form.Item className="mb-2">
                <Button
                  type="primary"
                  htmlType="submit"
                  loading={loading}
                  block
                  size="large"
                  className="h-12 text-base font-medium rounded-xl mt-2"
                >
                  登 录
                </Button>
              </Form.Item>
            </Form>

            <Alert
              type="info"
              showIcon
              className="mt-6 border-0 bg-gray-50 rounded-xl text-sm"
              message={
                <div className="space-y-1.5">
                  <p className="font-medium text-gray-700 mb-2">测试账号：</p>
                  <div className="grid grid-cols-1 gap-1">
                    <p className="text-gray-600">
                      <span className="inline-block w-20 font-medium">管理员：</span>
                      admin / 123456
                    </p>
                    <p className="text-gray-600">
                      <span className="inline-block w-20 font-medium">采购主管：</span>
                      purchase / 123456
                    </p>
                    <p className="text-gray-600">
                      <span className="inline-block w-20 font-medium">收银员：</span>
                      cashier / 123456
                    </p>
                  </div>
                </div>
              }
            />
          </div>

          <p className="text-center text-gray-400 text-xs mt-8">
            登录即表示您同意我们的服务条款和隐私政策
          </p>
        </div>
      </div>
    </div>
  );
}

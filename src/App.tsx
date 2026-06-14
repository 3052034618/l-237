import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { App as AntdApp } from 'antd';
import MainLayout from '@/components/layout/MainLayout';
import ProtectedRoute from '@/components/layout/ProtectedRoute';
import Login from '@/pages/login/Login';
import Dashboard from '@/pages/dashboard/Dashboard';
import ReplenishmentList from '@/pages/replenishment/ReplenishmentList';
import ReplenishmentDetail from '@/pages/replenishment/ReplenishmentDetail';
import PromotionList from '@/pages/promotion/PromotionList';
import PromotionCreate from '@/pages/promotion/PromotionCreate';
import Checkout from '@/pages/checkout/Checkout';
import TransactionRecords from '@/pages/checkout/TransactionRecords';
import Scheduling from '@/pages/scheduling/Scheduling';
import VisitorForecast from '@/pages/scheduling/VisitorForecast';
import Reports from '@/pages/reports/Reports';
import ReportExport from '@/pages/reports/ReportExport';
import HeatmapView from '@/pages/reports/HeatmapView';

export default function App() {
  return (
    <AntdApp>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <MainLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="replenishment" element={<ReplenishmentList />} />
            <Route path="replenishment/:id" element={<ReplenishmentDetail />} />
            <Route path="promotion" element={<PromotionList />} />
            <Route path="promotion/create" element={<PromotionCreate />} />
            <Route path="checkout" element={<Checkout />} />
            <Route path="checkout/records" element={<TransactionRecords />} />
            <Route path="scheduling" element={<Scheduling />} />
            <Route path="scheduling/forecast" element={<VisitorForecast />} />
            <Route path="reports" element={<Reports />} />
            <Route path="reports/export" element={<ReportExport />} />
            <Route path="reports/heatmap" element={<HeatmapView />} />
          </Route>
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </Router>
    </AntdApp>
  );
}

import { lazy, Suspense } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Today from "./pages/Today.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import PublicOnly from "./components/PublicOnly.jsx";
import AppLayout from "./components/layout/AppLayout.jsx";

// остальные страницы грузятся по требованию — главная открывается быстрее
const ForgotPassword = lazy(() => import("./pages/ForgotPassword.jsx"));
const ResetPassword = lazy(() => import("./pages/ResetPassword.jsx"));
const Onboarding = lazy(() => import("./pages/Onboarding.jsx"));
const Checkup = lazy(() => import("./pages/Checkup.jsx"));
const Profile = lazy(() => import("./pages/Profile.jsx"));
const Medications = lazy(() => import("./pages/Medications.jsx"));
const Placeholder = lazy(() => import("./pages/Placeholder.jsx"));
const AllergyInfo = lazy(() => import("./pages/AllergyInfo.jsx"));
const SymptomMonitoring = lazy(() => import("./pages/SymptomMonitoring.jsx"));
const AsitSchedule = lazy(() => import("./pages/AsitSchedule.jsx"));
const Calendar = lazy(() => import("./pages/Calendar.jsx"));
const Statistics = lazy(() => import("./pages/Statistics.jsx"));
const Reminders = lazy(() => import("./pages/Reminders.jsx"));
const Settings = lazy(() => import("./pages/Settings.jsx"));
const Legal = lazy(() => import("./pages/Legal.jsx"));

const pageFallback = <div className="min-h-[50vh]" aria-busy="true" />;

export default function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<div className="min-h-screen bg-slate-50" aria-busy="true" />}>
        <Routes>
          {/* Вход и регистрация */}
          <Route path="/login" element={<PublicOnly><Login /></PublicOnly>} />
          <Route path="/register" element={<PublicOnly><Register /></PublicOnly>} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />

          {/* Публичные документы (нужны Google для входа через Google) */}
          <Route path="/privacy" element={<Legal type="privacy" />} />
          <Route path="/terms" element={<Legal type="terms" />} />

          {/* Полноэкранные шаги без меню */}
          <Route path="/onboarding" element={<ProtectedRoute><Onboarding /></ProtectedRoute>} />
          <Route path="/checkup" element={<ProtectedRoute><Checkup /></ProtectedRoute>} />

          {/* Приложение с меню */}
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <AppLayout pageFallback={pageFallback} />
              </ProtectedRoute>
            }
          >
            <Route index element={<Today />} />
            <Route path="dashboard" element={<Navigate to="/" replace />} />
            <Route path="profile" element={<Profile />} />
            <Route path="allergy-info" element={<AllergyInfo title="Информация об аллергии" />} />
            <Route path="allergies" element={<Navigate to="/allergy-info" replace />} />
            <Route path="symptom-monitoring" element={<SymptomMonitoring title="Мониторинг симптомов" />} />
            <Route path="daily-checkin" element={<Navigate to="/checkup" replace />} />
            <Route path="medications" element={<Medications title="Лекарства" />} />
            <Route path="asit-schedule" element={<AsitSchedule title="График АСИТ" />} />
            <Route path="asit" element={<Navigate to="/asit-schedule" replace />} />
            <Route path="calendar" element={<Calendar title="Календарь" />} />
            <Route path="results" element={<Statistics title="Мои результаты" />} />
            <Route path="reports" element={<Navigate to="/results" replace />} />
            <Route path="reminders" element={<Reminders title="Настройка напоминаний" />} />
            <Route path="settings" element={<Settings />} />
            <Route path="*" element={<Placeholder title="Страница в разработке" />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

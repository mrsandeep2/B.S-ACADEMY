import { Routes, Route, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import Index from "@/pages/Index";
import Login from "@/pages/Login";
import AdminDashboard from "@/pages/AdminDashboard";
import TeacherDashboard from "@/pages/TeacherDashboard";
import StudentDashboard from "@/pages/StudentDashboard";
import OurResults from "@/pages/OurResults";
import NotFound from "@/pages/NotFound";

import AdminOverview from "@/components/admin/AdminOverview";
import MessagesManager from "@/components/admin/MessagesManager";
import GalleryManager from "@/components/admin/GalleryManager";
import ResultsManager from "@/components/admin/ResultsManager";
import NoticeManager from "@/components/admin/NoticeManager";
import StudentsManager from "@/components/admin/StudentsManager";
import CompletedStudentsManager from "@/components/admin/CompletedStudentsManager";
import LeftStudentsManager from "@/components/admin/LeftStudentsManager";
import PromotionManager from "@/components/admin/PromotionManager";
import TeachersManager from "@/components/admin/TeachersManager";
import TeacherResultsReview from "@/components/admin/TeacherResultsReview";
import ExamManager from "@/components/admin/ExamManager";
import FullFeeManager from "@/components/admin/FullFeeManager";
import HomeworkManager from "@/components/admin/HomeworkManager";
import ReportsManager from "@/components/admin/ReportsManager";

const AnimatedRoutes = () => {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<Index />} />
        <Route path="/login" element={<Login />} />
        <Route path="/admin" element={<AdminDashboard />}>
          <Route index element={<AdminOverview />} />
          <Route path="notices" element={<NoticeManager />} />
          <Route path="messages" element={<MessagesManager />} />
          <Route path="gallery" element={<GalleryManager />} />
          <Route path="results" element={<ResultsManager />} />
          <Route path="students" element={<StudentsManager />} />
          <Route path="completed-students" element={<CompletedStudentsManager />} />
          <Route path="left-students" element={<LeftStudentsManager />} />
          <Route path="promotion" element={<PromotionManager />} />
          <Route path="teachers" element={<TeachersManager />} />
          <Route path="teacher-results" element={<TeacherResultsReview />} />
          <Route path="exams" element={<ExamManager />} />
          <Route path="fees" element={<FullFeeManager />} />
          <Route path="homework" element={<HomeworkManager />} />
          <Route path="reports" element={<ReportsManager />} />
        </Route>
        <Route path="/teacher" element={<TeacherDashboard />} />
        <Route path="/student" element={<StudentDashboard />} />
        <Route path="/our-results" element={<OurResults />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </AnimatePresence>
  );
};

export default AnimatedRoutes;

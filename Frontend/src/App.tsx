import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Suspense, lazy, useEffect } from "react";
import { useDispatch } from "react-redux";
import Loader from "./components/Loader";
import { Toaster } from "react-hot-toast";
import { login, setLoading } from "./app/features/authSlice";
import api from "./configs/api";

const Home = lazy(() => import("./pages/Home"));
const Layout = lazy(() => import("./pages/Layout"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const ResumeCreator = lazy(() => import("./pages/ResumeCreator"));
const ATScore = lazy(() => import("./pages/ATScore"));
const SkillGapAnalyzer = lazy(() => import("./pages/SkillGapAnalyzer"));
const InterviewPractice = lazy(() => import("./pages/InterviewPractice"));
const Login = lazy(() => import("./pages/Login"));
const GoogleSuccess = lazy(() => import("./pages/GoogleSuccess"));
const Preview = lazy(() => import("./pages/Preview"));
const UploadedResumeViewer = lazy(() => import("./pages/UploadedResumeViewer"));

function App() {
  const dispatch = useDispatch();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      dispatch(setLoading(false));
      return;
    }

    const getUserData = async () => {
      try {
        const { data } = await api.get("/api/users/data");
        if (data?.user) {
          dispatch(login({ token, user: data.user }));
        }
      } catch {
        localStorage.removeItem("token");
      } finally {
        dispatch(setLoading(false));
      }
    };

    void getUserData();
  }, [dispatch]);

  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            borderRadius: "18px",
            border: "1px solid rgba(226, 232, 240, 0.9)",
            background: "rgba(255,255,255,0.96)",
            color: "#0f172a",
            boxShadow: "0 20px 60px -36px rgba(15,23,42,0.55)",
          },
        }}
      />

      <Suspense fallback={<Loader />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/google-success" element={<GoogleSuccess />} />
          <Route path="/view/:resumeId" element={<Preview />} />

          <Route path="/app" element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="resume-creator/:resumeId" element={<ResumeCreator />} />
            <Route path="resume-viewer/:resumeId" element={<UploadedResumeViewer />} />
            <Route path="ats-score" element={<ATScore />} />
            <Route path="skill-gap-analyzer" element={<SkillGapAnalyzer />} />
            <Route path="job-matching" element={<SkillGapAnalyzer />} />
            <Route path="interview-practice" element={<InterviewPractice />} />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;

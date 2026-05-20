import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useDispatch } from "react-redux";
import toast from "react-hot-toast";
import api from "../configs/api";
import { login } from "../app/features/authSlice";

const GoogleSuccess = () => {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  useEffect(() => {
    const token = params.get("token");

    if (!token) {
      toast.error("Google login failed");
      navigate("/login", { replace: true });
      return;
    }

    localStorage.setItem("token", token);

    const fetchUser = async () => {
      try {
        const { data } = await api.get("/api/users/data", {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (!data?.user) {
          throw new Error("User fetch failed");
        }

        dispatch(login({ token, user: data.user }));
        navigate("/app", { replace: true });
      } catch {
        localStorage.removeItem("token");
        toast.error("Could not complete Google login");
        navigate("/login", { replace: true });
      }
    };

    void fetchUser();
  }, [dispatch, navigate, params]);

  return <p className="p-6 text-center">Logging you in...</p>;
};

export default GoogleSuccess;

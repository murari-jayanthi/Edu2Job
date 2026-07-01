import React, { useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import axios from "axios";
import { useSelector, useDispatch } from "react-redux";
import { hideLoading, showLoading } from "../redux/features/alertSlice";
import { setUser } from "../redux/features/userSlice";

export default function ProtectedRoute({ children }) {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.user);
  const [loading, setLoading] = useState(true);
  const [profileIncomplete, setProfileIncomplete] = useState(false);
  const location = useLocation();

  const getUser = async () => {
    try {
      dispatch(showLoading());
      const res = await axios.post(
        "/api/v1/user/getUserData",
        { token: localStorage.getItem("token") },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );
      dispatch(hideLoading());

      if (res.data.success) {
        dispatch(setUser(res.data.data));
        
        // Check if profile is incomplete and not already on profile page
        if (!res.data.profileComplete && location.pathname !== "/profile") {
          setProfileIncomplete(true);
        }
      } else {
        localStorage.clear();
      }
    } catch (error) {
      localStorage.clear();
      console.error("Error fetching user data:", error);
    } finally {
      setLoading(false);
      dispatch(hideLoading());
    }
  };

  useEffect(() => {
    if (localStorage.getItem("token") && !user) {
      getUser();
    } else {
      setLoading(false);
    }

  }, [user, location.pathname]);

  if (loading) return <div>Loading...</div>;

  if (!localStorage.getItem("token") || !user) {
    return <Navigate to="/login" />;
  }

  // Redirect to profile page with edit mode if profile is incomplete
  if (profileIncomplete && location.pathname !== "/profile") {
    return <Navigate to="/profile?edit=true&incomplete=true" replace />;
  }

  return children;
}

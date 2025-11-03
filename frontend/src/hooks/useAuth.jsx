import { useDispatch, useSelector } from "react-redux";
//eslint-disable-next-line
import { setAuth, clearAuth as clearAuthAction } from "../redux/authSlice";

export const useAuth = () => {
  const auth = useSelector((state) => state.auth);
  const dispatch = useDispatch();

  const setAuth = (authData) => dispatch(setAuth(authData));
  const clearAuth = () => dispatch(clearAuthAction());

  return { auth, setAuth, clearAuth };
};

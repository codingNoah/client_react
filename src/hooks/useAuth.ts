import {
  selectCurrentUser,
  selectCurrentToken,
  selectIsLoggedIn,
} from "@/redux/api/auth/userSlice";
import { useAppSelector } from "@/redux/hook";

export const useAuth = () => {
  const user = useAppSelector(selectCurrentUser);
  const token = useAppSelector(selectCurrentToken);
  const isLoggedIn = useAppSelector(selectIsLoggedIn);

  return { user, token, isLoggedIn };
};

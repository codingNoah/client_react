import React, { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { useSelector, useDispatch } from 'react-redux';
import { userApi } from '@/redux/api/user/userApi';
import { useGetUserCoreQuery, useGetCrmConnectionStatusQuery } from "@/redux/api/user/userApi";
import { useAppSelector } from "@/redux/hook";
import { selectCurrentUser } from "@/redux/api/auth/userSlice";
import { appToast } from "@/lib/appToast";

const CrmCallbackPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const user = useSelector(selectCurrentUser);
  const dispatch = useDispatch();
  // amazonq-ignore-next-line
  const { data: userCore } = useGetUserCoreQuery();

  useEffect(() => {
    // amazonq-ignore-next-line
    const handleCallback = async () => {
      const code = searchParams.get('code');
      const userId = user?.id || userCore?.data?.id;

      if (code) {
        try {
          const response = await fetch(`${import.meta.env.VITE_INTEGRATION_API_BASE_URL}/crm/callback_url?code=${code}&userId=${userId}`, {
            // amazonq-ignore-next-line
            method: 'GET',
            credentials: 'include'
          });

          if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
            // amazonq-ignore-next-line
          }

          // Invalidate CRM status cache to refresh the UI
          dispatch(userApi.util.invalidateTags([{ type: 'User', id: 'CRM_STATUS' }]));

          appToast.success('CRM Connected Successfully!');
          navigate('/');
        } catch (error) {
          const errorMsg =
            typeof error === "string"
              ? error
              : (error as any)?.message || "Unknown Error";

          appToast.error("Error connecting CRM:", {
            description: errorMsg,
          });



          navigate('/');
        }
      } else {
        navigate('/');
      }
    };

    handleCallback();
  }, [searchParams, navigate, user?.id, userCore?.data?.id, dispatch]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <h2 className="text-xl font-semibold text-gray-700">Connecting to CRM...</h2>
        <p className="text-gray-500 mt-2">Please wait while we establish the connection</p>
      </div>
    </div>
  );
};

export default CrmCallbackPage;
import React, { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { useSelector, useDispatch } from 'react-redux';
import { selectCurrentUser } from '@/redux/api/auth/userSlice';
import { userApi } from '@/redux/api/user/userApi';

const CrmCallbackPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const user = useSelector(selectCurrentUser);
  const dispatch = useDispatch();

  useEffect(() => {
    const handleCallback = async () => {
      const code = searchParams.get('code');
      const userId = user?.id || '456';

      if (code) {
        try {
          await fetch(`${import.meta.env.VITE_API_BASE_URL}/crm/callback_url?code=${code}&userId=${userId}`, {
            method: 'GET',
            credentials: 'include'
          });
          
          // Invalidate CRM status cache to refresh the UI
          dispatch(userApi.util.invalidateTags([{ type: 'User', id: 'CRM_STATUS' }]));
          
          alert('CRM Connected Successfully!');
          navigate('/');
        } catch (error) {
          console.error('Error connecting CRM:', error);
          navigate('/');
        }
      } else {
        navigate('/');
      }
    };

    handleCallback();
  }, [searchParams, navigate]);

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
import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';

const AdminToUserLogin = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  useEffect(() => {
    const token = searchParams.get('token');
    if (token) {
      localStorage.setItem('admin_token', token);
      navigate('/events');
    } else {
      alert('Invalid login link');
    }
  }, [searchParams, navigate]);

  return <p>Logging you in...</p>;
};

export default AdminToUserLogin;

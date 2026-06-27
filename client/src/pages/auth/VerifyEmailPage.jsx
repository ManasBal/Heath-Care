import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import api from '../../services/api';

const VerifyEmailPage = () => {
  const [params] = useSearchParams();
  const token = params.get('token');
  const [status, setStatus] = useState('loading');

  useEffect(() => {
    if (!token) { setStatus('error'); return; }
    api.get(`/auth/verify-email/${token}`)
      .then(() => setStatus('success'))
      .catch(() => setStatus('error'));
  }, [token]);

  if (status === 'loading') return <div className="flex justify-center py-20"><span className="spinner w-12 h-12" /></div>;

  return (
    <div className="text-center py-20 container-custom max-w-md mx-auto">
      {status === 'success' ? (
        <div>
          <div className="text-6xl mb-4">✅</div>
          <h2 className="text-2xl font-bold text-slate-800 mb-2">Email Verified!</h2>
          <p className="text-slate-500 mb-6">Your email has been verified. You can now login.</p>
          <Link to="/login" className="btn btn-primary btn-lg">Go to Login</Link>
        </div>
      ) : (
        <div>
          <div className="text-6xl mb-4">❌</div>
          <h2 className="text-2xl font-bold text-slate-800 mb-2">Verification Failed</h2>
          <p className="text-slate-500 mb-6">The verification link is invalid or has expired.</p>
          <Link to="/login" className="btn btn-primary btn-lg">Back to Login</Link>
        </div>
      )}
    </div>
  );
};

export default VerifyEmailPage;

import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { EmptyState } from '../components/Feedback.jsx';

export function NotFoundPage() {
  return (
    <div className="card" style={{ maxWidth: 520, margin: '40px auto' }}>
      <EmptyState
        icon={Compass}
        title="Page not found"
        description="The page you're looking for doesn't exist or has been moved."
        action={
          <Link to="/dashboard" className="btn btn-primary">
            Back to Dashboard
          </Link>
        }
      />
    </div>
  );
}


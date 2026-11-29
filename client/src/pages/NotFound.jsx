import { Link } from 'react-router-dom';
import { Button, Card } from '../components/ui';

function NotFound() {
  return (
    <Card className="mx-auto max-w-md py-10 text-center">
      <h1 className="text-3xl font-bold text-slate-900">404</h1>
      <p className="mt-2 text-sm text-slate-600">
        The page you are looking for does not exist.
      </p>
      <Link to="/" className="mt-5 inline-block">
        <Button>Back to Dashboard</Button>
      </Link>
    </Card>
  );
}

export default NotFound;

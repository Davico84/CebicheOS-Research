import { Layout } from './components/Layout';
import { ToastProvider } from './components/Toast';
import { Card, LinkButton } from './components/ui';
import { paths, useHashRoute } from './hooks/useHashRoute';
import { Backup } from './pages/Backup';
import { Dashboard } from './pages/Dashboard';
import { SurveyDetail } from './pages/SurveyDetail';
import { SurveyForm } from './pages/SurveyForm';
import { SurveyList } from './pages/SurveyList';

export default function App() {
  const route = useHashRoute();

  let page;
  switch (route.name) {
    case 'dashboard':
      page = <Dashboard />;
      break;
    case 'new':
      page = <SurveyForm key="new" />;
      break;
    case 'edit':
      page = <SurveyForm key={`edit-${route.id}`} surveyId={route.id} />;
      break;
    case 'list':
      page = <SurveyList />;
      break;
    case 'detail':
      page = <SurveyDetail id={route.id} />;
      break;
    case 'backup':
      page = <Backup />;
      break;
    default:
      page = (
        <Card>
          <p className="mb-4 text-lg font-semibold">Página no encontrada.</p>
          <LinkButton href={paths.dashboard}>Ir al inicio</LinkButton>
        </Card>
      );
  }

  return (
    <ToastProvider>
      <Layout route={route}>{page}</Layout>
    </ToastProvider>
  );
}

import { useNavigate } from 'react-router-dom';
import { Button } from '@cb/ui';
import { PageContainer } from '../layout/PageContainer';
import { EmptyState } from '../components/EmptyState';
import { paths } from '../lib/paths';

export function NotFound() {
  const navigate = useNavigate();
  return (
    <PageContainer className="pt-space-32">
      <EmptyState
        icon="warning"
        title="Diese Seite gibt es nicht"
        action={<Button onClick={() => navigate(paths.home)}>Zur Startseite</Button>}
      >
        Der Link ist veraltet oder das Angebot ist nicht mehr verfügbar.
      </EmptyState>
    </PageContainer>
  );
}

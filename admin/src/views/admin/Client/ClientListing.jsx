import Breadcrumb from 'src/layouts/full/shared/breadcrumb/Breadcrumb';
import PageContainer from 'src/components/container/PageContainer';
import BlankCard from 'src/components/shared/BlankCard';
import { CardContent } from '@mui/material';
import ListClient from '../../../components/admin/Client/ListClient';

const BCrumb = [
  {
    to: '/',
    title: 'Home',
  },
  {
    title: 'Client List',
  },
];

const ClientListing = () => {
  return (
    <PageContainer title="Client List" description="this is Client List">
      <Breadcrumb title="Client List" items={BCrumb} />
      <BlankCard>
        <CardContent>
          <ListClient />
        </CardContent>
      </BlankCard>
    </PageContainer>
  );
};
export default ClientListing;

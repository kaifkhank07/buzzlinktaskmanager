import Breadcrumb from 'src/layouts/full/shared/breadcrumb/Breadcrumb';
import PageContainer from 'src/components/container/PageContainer';
import BlankCard from 'src/components/shared/BlankCard';
import { CardContent } from '@mui/material';
import ListCredential from '../../../components/admin/Credential/ListCredential';

const BCrumb = [
  {
    to: '/',
    title: 'Home',
  },
  {
    title: 'Credential List',
  },
];

const CredentialListing = () => {
  return (
    <PageContainer title="Credential List" description="this is Credential List">
      <Breadcrumb title="Credential List" items={BCrumb} />
      <BlankCard>
        <CardContent>
          <ListCredential />
        </CardContent>
      </BlankCard>
    </PageContainer>
  );
};
export default CredentialListing;

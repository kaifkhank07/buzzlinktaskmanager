import Breadcrumb from 'src/layouts/full/shared/breadcrumb/Breadcrumb';
import PageContainer from 'src/components/container/PageContainer';
import BlankCard from 'src/components/shared/BlankCard';
import { CardContent } from '@mui/material';
import ListRole from '../../../components/admin/User/ListRole';

const BCrumb = [
  {
    to: '/',
    title: 'Home',
  },
  {
    title: 'Role List',
  },
];

const RoleListing = () => {
  return (
    <PageContainer title="Role List" description="this is Role List">
      <Breadcrumb title="Role List" items={BCrumb} />
      <BlankCard>
        <CardContent>
          <ListRole />
        </CardContent>
      </BlankCard>
    </PageContainer>
  );
};
export default RoleListing;

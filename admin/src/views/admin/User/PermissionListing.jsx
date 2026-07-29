import Breadcrumb from 'src/layouts/full/shared/breadcrumb/Breadcrumb';
import PageContainer from 'src/components/container/PageContainer';
import BlankCard from 'src/components/shared/BlankCard';
import { CardContent } from '@mui/material';
import ListPermission from '../../../components/admin/User/ListPermission';

const BCrumb = [
  {
    to: '/',
    title: 'Home',
  },
  {
    title: 'Permission List',
  },
];

const PermissionListing = () => {
  return (
    <PageContainer title="Permission List" description="this is Permission List">
      <Breadcrumb title="Permission List" items={BCrumb} />
      <BlankCard>
        <CardContent>
          <ListPermission />
        </CardContent>
      </BlankCard>
    </PageContainer>
  );
};
export default PermissionListing;

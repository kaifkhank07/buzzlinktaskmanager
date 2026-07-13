import Breadcrumb from 'src/layouts/full/shared/breadcrumb/Breadcrumb';
import PageContainer from 'src/components/container/PageContainer';
import BlankCard from 'src/components/shared/BlankCard';
import { CardContent } from '@mui/material';
import ListUser from '../../../components/admin/User/ListUser';

const BCrumb = [
  {
    to: '/',
    title: 'Home',
  },
  {
    title: 'User List',
  },
];

const UserListing = () => {
  return (
    <PageContainer title="User List" description="this is User List">
      <Breadcrumb title="User List" items={BCrumb} />
      <BlankCard>
        <CardContent>
          <ListUser />
        </CardContent>
      </BlankCard>
    </PageContainer>
  );
};
export default UserListing;

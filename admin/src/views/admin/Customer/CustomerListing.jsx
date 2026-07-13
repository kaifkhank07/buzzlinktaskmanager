import Breadcrumb from 'src/layouts/full/shared/breadcrumb/Breadcrumb';
import PageContainer from 'src/components/container/PageContainer';
import BlankCard from 'src/components/shared/BlankCard';
import { CardContent } from '@mui/material';
import ListCustomer from '../../../components/admin/Customer/ListCustomer';

const BCrumb = [
  {
    to: '/',
    title: 'Home',
  },
  {
    title: 'Customer List',
  },
];

const CustomerListing = () => {
  return (
    <PageContainer title="Customer List" description="this is Customer List">
      <Breadcrumb title="Customer List" items={BCrumb} />
      <BlankCard>
        <CardContent>
          <ListCustomer />
        </CardContent>
      </BlankCard>
    </PageContainer>
  );
};
export default CustomerListing;

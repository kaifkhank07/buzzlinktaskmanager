import Breadcrumb from 'src/layouts/full/shared/breadcrumb/Breadcrumb';
import PageContainer from 'src/components/container/PageContainer';
import BlankCard from 'src/components/shared/BlankCard';
import { CardContent } from '@mui/material';
import ListBooking from '../../../components/admin/Resource/ListBooking';

const BCrumb = [
  {
    to: '/',
    title: 'Home',
  },
  {
    title: 'Booking List',
  },
];

const BookingListing = () => {
  return (
    <PageContainer title="Booking List" description="this is Booking List">
      <Breadcrumb title="Booking List" items={BCrumb} />
      <BlankCard>
        <CardContent>
          <ListBooking />
        </CardContent>
      </BlankCard>
    </PageContainer>
  );
};
export default BookingListing;

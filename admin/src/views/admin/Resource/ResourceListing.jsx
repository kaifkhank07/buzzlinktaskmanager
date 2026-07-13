import Breadcrumb from 'src/layouts/full/shared/breadcrumb/Breadcrumb';
import PageContainer from 'src/components/container/PageContainer';
import BlankCard from 'src/components/shared/BlankCard';
import { CardContent } from '@mui/material';
import ListResource from '../../../components/admin/Resource/ListResource';

const BCrumb = [
  {
    to: '/',
    title: 'Home',
  },
  {
    title: 'Resource List',
  },
];

const ResourceListing = () => {
  return (
    <PageContainer title="Resource List" description="this is Resource List">
      <Breadcrumb title="Resource List" items={BCrumb} />
      <BlankCard>
        <CardContent>
          <ListResource />
        </CardContent>
      </BlankCard>
    </PageContainer>
  );
};
export default ResourceListing;

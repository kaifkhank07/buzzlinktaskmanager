import Breadcrumb from 'src/layouts/full/shared/breadcrumb/Breadcrumb';
import PageContainer from 'src/components/container/PageContainer';
import BlankCard from 'src/components/shared/BlankCard';
import { CardContent } from '@mui/material';
import ListProject from '../../../components/admin/Project/ListProject';

const BCrumb = [
  {
    to: '/',
    title: 'Home',
  },
  {
    title: 'Project List',
  },
];

const ProjectListing = () => {
  return (
    <PageContainer title="Project List" description="this is Project List">
      <Breadcrumb title="Project List" items={BCrumb} />
      <BlankCard>
        <CardContent>
          <ListProject />
        </CardContent>
      </BlankCard>
    </PageContainer>
  );
};
export default ProjectListing;

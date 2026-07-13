import Breadcrumb from 'src/layouts/full/shared/breadcrumb/Breadcrumb';
import PageContainer from 'src/components/container/PageContainer';
import BlankCard from 'src/components/shared/BlankCard';
import { CardContent } from '@mui/material';
import ListTask from '../../../components/admin/Task/ListTask';

const BCrumb = [
  {
    to: '/',
    title: 'Home',
  },
  {
    title: 'Task List',
  },
];

const TaskListing = () => {
  return (
    <PageContainer title="Task List" description="this is Task List">
      <Breadcrumb title="Task List" items={BCrumb} />
      <BlankCard>
        <CardContent>
          <ListTask />
        </CardContent>
      </BlankCard>
    </PageContainer>
  );
};
export default TaskListing;

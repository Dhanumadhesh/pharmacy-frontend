import PageHeader from '../../components/common/PageHeader.jsx';
import SalesHistoryTable from '../../components/sales/SalesHistoryTable.jsx';
import { useData } from '../../context/DataContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

export default function History() {
  const { sales } = useData();
  const { userId } = useAuth();
  return (
    <>
      <PageHeader title="Sales History" subtitle="Invoices you have raised" />
      <SalesHistoryTable sales={sales.filter((s) => s.staffId === userId)} />
    </>
  );
}

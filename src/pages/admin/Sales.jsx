import { ReceiptText, IndianRupee, Calculator } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader.jsx';
import StatCard from '../../components/common/StatCard.jsx';
import SalesHistoryTable from '../../components/sales/SalesHistoryTable.jsx';
import { useData } from '../../context/DataContext.jsx';
import { todaySummary } from '../../utils/analytics.js';
import { formatMoney } from '../../utils/format.js';

export default function Sales() {
  const { sales, purchases } = useData();
  const t = todaySummary(sales, purchases);
  return (
    <>
      <PageHeader title="Sales" subtitle="All invoices raised at the counter" />
      <div className="stats stats-3">
        <StatCard label="Today's invoices" value={t.salesCount} icon={ReceiptText} />
        <StatCard label="Today's revenue" value={formatMoney(t.salesAmount)} icon={IndianRupee} />
        <StatCard label="Average bill today" value={formatMoney(t.salesCount ? t.salesAmount / t.salesCount : 0)} icon={Calculator} />
      </div>
      <SalesHistoryTable sales={sales} showStaff />
    </>
  );
}

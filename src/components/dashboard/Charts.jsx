import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { formatMoneyShort } from '../../utils/format.js';

/** series: [{ key, name, color }] */
export default function BarsChart({ data, series, money, height = 260, layout = 'horizontal', label }) {
  const vertical = layout === 'vertical';
  const fmt = (v) => (money ? formatMoneyShort(v) : v);
  const compact = (v) => new Intl.NumberFormat('en-IN', { notation: 'compact' }).format(v);
  const numberAxis = { type: 'number', tickFormatter: compact, tickLine: false, axisLine: false, fontSize: 12 };
  const nameAxis = { type: 'category', dataKey: 'name', tickLine: false, axisLine: false, fontSize: 12 };
  return (
    <div role="img" aria-label={label}>
      <ResponsiveContainer width="100%" height={height}>
        <BarChart data={data} layout={vertical ? 'vertical' : 'horizontal'} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid stroke="#e8edf2" vertical={vertical} horizontal={!vertical} />
          {vertical ? <><XAxis {...numberAxis} /><YAxis {...nameAxis} width={92} /></> : <><XAxis {...nameAxis} minTickGap={8} /><YAxis {...numberAxis} width={44} /></>}
          <Tooltip formatter={fmt} cursor={{ fill: '#f1f5f9' }} />
          {series.length > 1 && <Legend iconType="circle" iconSize={8} />}
          {series.map((s) => <Bar key={s.key} dataKey={s.key} name={s.name} fill={s.color} radius={vertical ? [0, 3, 3, 0] : [3, 3, 0, 0]} maxBarSize={22} isAnimationActive={false} />)}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

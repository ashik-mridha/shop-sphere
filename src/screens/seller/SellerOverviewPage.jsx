import { AlertTriangle, DollarSign, Package, ShoppingBag } from "lucide-react";
import { LinkButton } from "../../components/ui/Button";
import useFetch from "../../hooks/useFetch";
import usePageMeta from "../../hooks/usePageMeta";
import PageHeader from "../../components/ui/PageHeader";
import Card from "../../components/ui/Card";
import LazyImage from "../../components/ui/LazyImage";
import Skeleton from "../../components/ui/Skeleton";
import { ErrorState } from "../../components/ui/EmptyState";
import { Table, THead, TBody, Tr, Th, Td } from "../../components/ui/Table";
import { OrderStatusBadge, PaymentStatusBadge } from "../../components/ui/StatusBadge";
import LineChart from "../../components/charts/LineChart";
import { formatDate, formatMoney, formatNumber } from "../../lib/format";

const cards = [
    ["productCount", "Products", Package, (value) => formatNumber(value)],
    ["activeProducts", "Active products", Package, (value) => formatNumber(value)],
    ["outOfStock", "Out of stock", AlertTriangle, (value) => formatNumber(value)],
    ["orderCount", "Orders containing your products", ShoppingBag, (value) => formatNumber(value)],
    ["unitsSold", "Units sold", Package, (value) => formatNumber(value)],
    ["revenue", "Paid product sales", DollarSign, (value) => formatMoney(value)],
];

export default function SellerOverviewPage() {
    usePageMeta("Seller overview", "Your ShopSphere product inventory and sales performance.");
    const { data, loading, error, refetch } = useFetch("/seller/stats");

    if (error && !data) return <><PageHeader title="Overview" /><ErrorState message={error.message} onRetry={refetch} /></>;
    const stats = data?.data;

    return (
        <>
            <PageHeader title="Overview" description="Your products, inventory and sales at a glance." />
            <div className="mb-6 flex flex-wrap gap-2">
                <LinkButton to="/seller/products" variant="primary">Manage products</LinkButton>
                <LinkButton to="/seller/orders" variant="outline">View orders</LinkButton>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {cards.map(([key, label, Icon, format]) => (
                    <Card key={key} className="flex items-center gap-4">
                        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
                            <Icon size={22} aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                            <p className="text-sm text-muted">{label}</p>
                            {loading && !stats ? <Skeleton className="mt-1 h-8 w-24" /> : <p className="truncate text-2xl font-bold">{format(stats?.[key] || 0)}</p>}
                        </div>
                    </Card>
                ))}
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <Card className="flex items-center gap-3">
                    <AlertTriangle size={20} className="text-accent" aria-hidden="true" />
                    <p className="text-sm"><strong>{stats?.lowStock || 0}</strong> products have 5 or fewer units in stock.</p>
                </Card>
                <Card className="flex items-center gap-3">
                    <Package size={20} className="text-danger" aria-hidden="true" />
                    <p className="text-sm"><strong>{stats?.outOfStock || 0}</strong> products are currently out of stock.</p>
                </Card>
            </div>
            <Card className="mt-6">
                <h2 className="mb-4 text-lg font-bold">Sales overview · last 30 days</h2>
                {stats?.revenueByDay?.some((day) => day.revenue > 0) ? (
                    <LineChart
                        data={stats.revenueByDay.map((day) => ({
                            label: day.date.slice(5).replace("-", "/"),
                            fullLabel: formatDate(day.date),
                            value: day.revenue,
                        }))}
                        ariaLabel="Daily seller revenue for the last 30 days"
                        formatValue={formatMoney}
                        formatTick={(value) => value >= 1000 ? `$${Math.round(value / 100) / 10}k` : `$${Math.round(value)}`}
                    />
                ) : (
                    <p className="py-10 text-center text-sm text-muted">{loading ? "Loading sales…" : "No paid product sales in the last 30 days."}</p>
                )}
            </Card>
            <Card className="mt-6">
                <h2 className="mb-4 text-lg font-bold">Product performance</h2>
                {stats?.productPerformance?.length ? (
                    <ol className="space-y-3">
                        {stats.productPerformance.map((product, index) => (
                            <li key={String(product._id)} className="flex items-center gap-3">
                                <span className="w-5 text-sm font-bold text-muted">{index + 1}</span>
                                <LazyImage src={product.image} alt="" className="h-11 w-11 shrink-0 rounded-lg bg-surface-2 object-cover" />
                                <div className="min-w-0 flex-1">
                                    <p className="truncate text-sm font-semibold">{product.title}</p>
                                    <p className="text-xs text-muted">{formatNumber(product.unitsSold)} units sold</p>
                                </div>
                                <span className="whitespace-nowrap text-sm font-bold">{formatMoney(product.revenue)}</span>
                            </li>
                        ))}
                    </ol>
                ) : (
                    <p className="py-8 text-center text-sm text-muted">{loading ? "Loading product sales…" : "Product performance will appear after your first paid order."}</p>
                )}
            </Card>
            <Card className="mt-6">
                <div className="mb-4 flex items-center justify-between gap-3">
                    <h2 className="text-lg font-bold">Recent orders</h2>
                    <LinkButton to="/seller/orders" variant="outline" size="sm">All orders</LinkButton>
                </div>
                {stats?.recentOrders?.length ? (
                    <Table>
                        <THead><Tr><Th>Order</Th><Th>Your products</Th><Th>Your sales</Th><Th>Status</Th><Th>Date</Th></Tr></THead>
                        <TBody>
                            {stats.recentOrders.map((order) => (
                                <Tr key={order._id}>
                                    <Td className="font-semibold">{order.orderNumber}</Td>
                                    <Td className="min-w-48">
                                        {order.items.map((item) => <p key={String(item.productId)}>{item.title} × {item.quantity}</p>)}
                                    </Td>
                                    <Td className="whitespace-nowrap font-semibold">{formatMoney(order.sellerSubtotal)}</Td>
                                    <Td><div className="flex flex-wrap gap-1"><PaymentStatusBadge status={order.paymentStatus} /><OrderStatusBadge status={order.status} /></div></Td>
                                    <Td className="whitespace-nowrap text-muted">{formatDate(order.createdAt)}</Td>
                                </Tr>
                            ))}
                        </TBody>
                    </Table>
                ) : (
                    <p className="py-8 text-center text-sm text-muted">{loading ? "Loading orders…" : "Orders containing your products will appear here."}</p>
                )}
            </Card>
        </>
    );
}

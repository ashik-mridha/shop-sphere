import { Link } from "../../lib/router";
import { CreditCard, Heart, MapPin, PackageSearch, ShoppingBag, Star, UserRound, Wallet } from "lucide-react";
import Card from "../../components/ui/Card";
import EmptyState, { ErrorState } from "../../components/ui/EmptyState";
import Skeleton from "../../components/ui/Skeleton";
import { LinkButton } from "../../components/ui/Button";
import PageHeader from "../../components/ui/PageHeader";
import { OrderStatusBadge, PaymentStatusBadge } from "../../components/ui/StatusBadge";
import useAuth from "../../hooks/useAuth";
import useFetch from "../../hooks/useFetch";
import usePageMeta from "../../hooks/usePageMeta";
import { formatDate, formatDateTime, formatMoney, formatNumber } from "../../lib/format";

function Stat({ icon: Icon, label, value, to, loading }) {
    return (
        <Link to={to} className="rounded-xl border border-line bg-surface p-5 transition-shadow hover:shadow-md">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-soft text-primary">
                <Icon size={20} aria-hidden="true" />
            </span>
            <p className="mt-4 text-sm text-muted">{label}</p>
            {loading ? <Skeleton className="mt-1 h-8 w-20" /> : <p className="mt-0.5 truncate text-2xl font-bold">{value}</p>}
        </Link>
    );
}

function RecentOrders({ orders, loading }) {
    if (loading) return <div className="space-y-3">{[0, 1, 2].map((index) => <Skeleton key={index} className="h-24" />)}</div>;
    if (!orders.length) {
        return (
            <EmptyState
                icon={ShoppingBag}
                title="No orders yet"
                description="When you place an order it will show up here with live tracking."
                action={<LinkButton to="/shop">Start shopping</LinkButton>}
            />
        );
    }
    return (
        <ul className="space-y-3">
            {orders.map((order) => (
                <li key={order._id}>
                    <Link to={`/user/orders/${order._id}`} className="block rounded-xl border border-line bg-surface p-4 transition-shadow hover:shadow-md">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="font-semibold">{order.orderNumber}</p>
                            <div className="flex flex-wrap gap-1.5">
                                <OrderStatusBadge status={order.status} />
                                <PaymentStatusBadge status={order.paymentStatus} />
                            </div>
                        </div>
                        <p className="mt-1 truncate text-sm text-muted">
                            {order.items.map((item) => `${item.title} × ${item.quantity}`).join(", ")}
                        </p>
                        <p className="mt-2 text-sm text-muted">
                            {formatDate(order.createdAt)} · <span className="font-semibold text-fg">{formatMoney(order.total)}</span>
                        </p>
                    </Link>
                </li>
            ))}
        </ul>
    );
}

export default function UserOverviewPage() {
    usePageMeta("My account", "Your ShopSphere account overview: recent orders, payments, saved items and reviews.");
    const { user } = useAuth();
    const { data, loading, error, refetch } = useFetch("/account/stats");
    const stats = data?.data;

    return (
        <div>
            <PageHeader
                title={`Hello, ${user?.name?.split(" ")[0] || "there"}`}
                description="Here’s what’s happening with your account."
                actions={<LinkButton to="/shop" variant="outline" size="sm">Continue shopping</LinkButton>}
            />

            {error && !stats ? (
                <ErrorState message={error.message} onRetry={refetch} />
            ) : (
                <>
                    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 2xl:grid-cols-5">
                        <Stat icon={ShoppingBag} label="Total orders" value={formatNumber(stats?.totalOrders || 0)} to="/user/orders" loading={loading && !stats} />
                        <Stat icon={Wallet} label="Total spent" value={formatMoney(stats?.totalSpent || 0)} to="/user/orders" loading={loading && !stats} />
                        <Stat icon={Heart} label="Wishlist items" value={formatNumber(stats?.wishlistCount || 0)} to="/user/wishlist" loading={loading && !stats} />
                        <Stat icon={MapPin} label="Saved addresses" value={formatNumber(stats?.addressCount || 0)} to="/user/addresses" loading={loading && !stats} />
                        <Stat icon={Star} label="Product reviews" value={formatNumber(stats?.reviewCount || 0)} to="/user/reviews" loading={loading && !stats} />
                    </div>

                    <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_280px]">
                        <section aria-labelledby="recent-orders">
                            <div className="mb-3 flex items-center justify-between">
                                <h2 id="recent-orders" className="text-lg font-bold">Recent orders</h2>
                                <Link to="/user/orders" className="text-sm font-semibold text-primary hover:underline">Order history</Link>
                            </div>
                            {error ? <ErrorState message={error.message} onRetry={refetch} /> : <RecentOrders orders={stats?.recentOrders || []} loading={loading && !stats} />}
                        </section>

                        <aside aria-label="Quick links">
                            <h2 className="mb-3 text-lg font-bold">Quick links</h2>
                            <Card padded={false} className="divide-y divide-line">
                                {[
                                    [ShoppingBag, "Continue shopping", "/shop"],
                                    [PackageSearch, "Track an order", "/track-order"],
                                    [UserRound, "Edit profile", "/user/profile"],
                                    [MapPin, "Manage addresses", "/user/addresses"],
                                    [Heart, "My wishlist", "/user/wishlist"],
                                    [Star, "My product reviews", "/user/reviews"],
                                ].map(([Icon, label, to]) => (
                                    <Link key={to} to={to} className="flex items-center gap-3 px-4 py-3.5 text-sm font-semibold hover:bg-surface-2">
                                        <Icon size={18} className="text-primary" aria-hidden="true" /> {label}
                                    </Link>
                                ))}
                            </Card>
                        </aside>
                    </div>

                    <Card className="mt-6">
                        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                            <h2 className="flex items-center gap-2 text-lg font-bold"><CreditCard size={19} className="text-primary" aria-hidden="true" /> Payment history</h2>
                            <Link to="/user/orders" className="text-sm font-semibold text-primary hover:underline">View orders</Link>
                        </div>
                        {loading && !stats ? (
                            <div className="space-y-3">{[0, 1, 2].map((index) => <Skeleton key={index} className="h-12" />)}</div>
                        ) : stats?.paymentHistory?.length ? (
                            <div className="space-y-3">
                                {stats.paymentHistory.map((payment) => (
                                    <Link
                                        key={payment._id}
                                        to={`/user/orders/${payment._id}`}
                                        className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line p-3 hover:bg-surface-2"
                                    >
                                        <div className="min-w-32">
                                            <p className="font-semibold">{payment.orderNumber}</p>
                                            <p className="text-xs text-muted">{formatDateTime(payment.paidAt || payment.createdAt)}</p>
                                            {payment.amountRefunded > 0 && (
                                                <p className="text-xs text-muted">Refunded {formatMoney(payment.amountRefunded)}</p>
                                            )}
                                        </div>
                                        <PaymentStatusBadge status={payment.paymentStatus} />
                                        <span className="font-bold">{formatMoney(payment.total)}</span>
                                    </Link>
                                ))}
                            </div>
                        ) : (
                            <EmptyState
                                icon={CreditCard}
                                title="No payment activity"
                                description="Your order payment activity will appear here."
                            />
                        )}
                    </Card>
                </>
            )}
        </div>
    );
}

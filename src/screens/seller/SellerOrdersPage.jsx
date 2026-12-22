import { useState } from "react";
import toast from "react-hot-toast";
import Button from "../../components/ui/Button";
import { Select } from "../../components/ui/Input";
import { OrderStatusBadge, PaymentStatusBadge } from "../../components/ui/StatusBadge";
import useFetch from "../../hooks/useFetch";
import usePageMeta from "../../hooks/usePageMeta";
import PageHeader from "../../components/ui/PageHeader";
import { Table, THead, TBody, Tr, Th, Td } from "../../components/ui/Table";
import { TableSkeleton } from "../../components/ui/Skeleton";
import EmptyState, { ErrorState } from "../../components/ui/EmptyState";
import { api, errorMessage } from "../../lib/api";
import { formatDate, formatMoney, ORDER_STATUS } from "../../lib/format";

const SELLER_NEXT = {
    processing: ["approved"],
    approved: ["shipped"],
    shipped: ["completed"],
};

function FulfillmentControl({ order, item, onChanged }) {
    const current = item.fulfillmentStatus || "processing";
    const next = SELLER_NEXT[current] || [];
    const [selectedStatus, setSelectedStatus] = useState("");
    const status = next.includes(selectedStatus) ? selectedStatus : next[0] || "";
    const [saving, setSaving] = useState(false);
    const canUpdate = order.paymentStatus === "paid" && !["cancelled", "delivered", "completed"].includes(order.status);

    async function updateStatus() {
        setSaving(true);
        try {
            await api.patch(`/seller/orders/${order._id}/items/${item.productId}/status`, { status });
            toast.success("Product fulfillment updated");
            onChanged();
        } catch (error) {
            toast.error(errorMessage(error));
        } finally {
            setSaving(false);
        }
    }

    if (!canUpdate || !next.length) {
        return <OrderStatusBadge status={current} />;
    }

    return (
        <div className="mt-2 flex flex-wrap items-center gap-2">
            <OrderStatusBadge status={current} />
            <Select aria-label={`Next fulfillment status for ${item.title}`} value={status} onChange={(event) => setSelectedStatus(event.target.value)} className="h-9 min-w-32">
                {next.map((value) => <option key={value} value={value}>{ORDER_STATUS[value].label}</option>)}
            </Select>
            <Button size="sm" loading={saving} onClick={updateStatus}>Update</Button>
        </div>
    );
}

export default function SellerOrdersPage() {
    usePageMeta("My sales orders", "Orders that contain products from your ShopSphere store.");
    const { data, loading, error, refetch } = useFetch("/seller/orders", { params: { limit: 50, sort: "newest" } });
    const orders = data?.data || [];

    return (
        <>
            <PageHeader title="Orders" description="Customer orders that include your products." />
            {error && !data ? (
                <ErrorState message={error.message} onRetry={refetch} />
            ) : loading && !data ? (
                <TableSkeleton rows={7} cols={6} />
            ) : orders.length === 0 ? (
                <EmptyState title="No orders yet" description="Orders containing your products will appear here." />
            ) : (
                <Table>
                    <THead><Tr><Th>Order</Th><Th>Customer</Th><Th>Your items</Th><Th>Your sales</Th><Th>Payment / status</Th><Th>Date</Th></Tr></THead>
                    <TBody>
                        {orders.map((order) => (
                            <Tr key={order._id}>
                                <Td className="font-semibold">{order.orderNumber}</Td>
                                <Td>
                                    <p>{order.customer?.name}</p>
                                    <p className="text-xs text-muted">{order.customer?.email}</p>
                                </Td>
                                <Td className="min-w-48">
                                    {order.items.map((item, index) => (
                                        <div key={`${item.productId}-${index}`} className="mb-3 last:mb-0">
                                            <p className="text-sm">{item.title} × {item.quantity}</p>
                                            <FulfillmentControl order={order} item={item} onChanged={refetch} />
                                        </div>
                                    ))}
                                </Td>
                                <Td className="whitespace-nowrap font-semibold">{formatMoney(order.sellerSubtotal)}</Td>
                                <Td><div className="flex flex-wrap gap-1"><PaymentStatusBadge status={order.paymentStatus} /><OrderStatusBadge status={order.status} /></div></Td>
                                <Td className="whitespace-nowrap text-muted">{formatDate(order.createdAt)}</Td>
                            </Tr>
                        ))}
                    </TBody>
                </Table>
            )}
        </>
    );
}

import { useState } from "react";
import { Mail, Search, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import usePageMeta from "../../hooks/usePageMeta";
import useFetch from "../../hooks/useFetch";
import useDebounce from "../../hooks/useDebounce";
import { api, errorMessage } from "../../lib/api";
import { formatDate } from "../../lib/format";
import PageHeader from "../../components/ui/PageHeader";
import Button from "../../components/ui/Button";
import { Input, Select } from "../../components/ui/Input";
import { Table, THead, TBody, Tr, Th, Td } from "../../components/ui/Table";
import { TableSkeleton } from "../../components/ui/Skeleton";
import EmptyState, { ErrorState } from "../../components/ui/EmptyState";
import Pagination from "../../components/ui/Pagination";
import ConfirmDialog from "../../components/ui/ConfirmDialog";

export default function AdminNewsletterPage() {
    usePageMeta("Newsletter subscribers", "Search and remove ShopSphere newsletter subscriptions.");
    const [q, setQ] = useState("");
    const [sort, setSort] = useState("newest");
    const [page, setPage] = useState(1);
    const [deleting, setDeleting] = useState(null);
    const [busy, setBusy] = useState(false);
    const debouncedQ = useDebounce(q);
    const { data, loading, error, refetch } = useFetch("/admin/newsletter", {
        params: { q: debouncedQ, sort, page, limit: 10 },
    });
    const subscriptions = data?.data || [];
    const pagination = data?.pagination;

    function updateSort(event) {
        setSort(event.target.value);
        setPage(1);
    }

    async function remove() {
        setBusy(true);
        try {
            await api.del(`/admin/newsletter/${deleting._id}`);
            toast.success("Subscription removed");
            setDeleting(null);
            if (subscriptions.length === 1 && page > 1) setPage(page - 1);
            else refetch();
        } catch (err) {
            toast.error(errorMessage(err));
            setDeleting(null);
        } finally {
            setBusy(false);
        }
    }

    return (
        <>
            <PageHeader
                title="Newsletter"
                description={pagination ? `${pagination.total} subscriber${pagination.total === 1 ? "" : "s"}` : "Manage email subscriptions."}
            />
            <div className="mb-4 grid gap-3 sm:grid-cols-2">
                <Input label="Search email" icon={Search} type="search" value={q} onChange={(event) => { setQ(event.target.value); setPage(1); }} placeholder="name@example.com" />
                <Select label="Sort by" value={sort} onChange={updateSort}>
                    <option value="newest">Newest first</option>
                    <option value="oldest">Oldest first</option>
                </Select>
            </div>
            {error ? (
                <ErrorState message={error.message} onRetry={refetch} />
            ) : loading && !data ? (
                <TableSkeleton rows={6} cols={3} />
            ) : subscriptions.length === 0 ? (
                <EmptyState icon={Mail} title={q ? "No subscribers found" : "No subscribers yet"} description={q ? "Try another email search." : "Newsletter signups from the storefront will appear here."} />
            ) : (
                <div className={loading ? "opacity-60 transition-opacity" : ""}>
                    <Table>
                        <THead><Tr><Th>Email</Th><Th>Subscribed</Th><Th className="text-right">Actions</Th></Tr></THead>
                        <TBody>
                            {subscriptions.map((subscription) => (
                                <Tr key={subscription._id}>
                                    <Td className="font-semibold">{subscription.email}</Td>
                                    <Td className="whitespace-nowrap text-muted">{formatDate(subscription.createdAt)}</Td>
                                    <Td>
                                        <div className="flex justify-end">
                                            <Button size="icon" variant="ghost" className="text-danger" aria-label={`Remove ${subscription.email}`} onClick={() => setDeleting(subscription)}>
                                                <Trash2 size={17} />
                                            </Button>
                                        </div>
                                    </Td>
                                </Tr>
                            ))}
                        </TBody>
                    </Table>
                    {pagination && <Pagination page={pagination.page} pages={pagination.pages} onChange={setPage} className="mt-5" />}
                </div>
            )}
            <ConfirmDialog
                open={Boolean(deleting)}
                title="Remove newsletter subscription?"
                message={deleting ? `${deleting.email} will be removed from the subscriber list.` : ""}
                confirmLabel="Remove"
                danger
                loading={busy}
                onConfirm={remove}
                onCancel={() => setDeleting(null)}
            />
        </>
    );
}

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link } from "../../lib/router";
import { Pencil, Star, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import useFetch from "../../hooks/useFetch";
import usePageMeta from "../../hooks/usePageMeta";
import { api, errorMessage } from "../../lib/api";
import { formatDate } from "../../lib/format";
import PageHeader from "../../components/ui/PageHeader";
import Button, { LinkButton } from "../../components/ui/Button";
import Badge from "../../components/ui/Badge";
import Card from "../../components/ui/Card";
import { Input, Select, Textarea } from "../../components/ui/Input";
import StarRating from "../../components/ui/StarRating";
import Skeleton from "../../components/ui/Skeleton";
import EmptyState, { ErrorState } from "../../components/ui/EmptyState";
import Pagination from "../../components/ui/Pagination";
import Modal from "../../components/ui/Modal";
import ConfirmDialog from "../../components/ui/ConfirmDialog";

const schema = z.object({
    rating: z.number().int().min(1).max(5),
    title: z.string().trim().max(100),
    comment: z.string().trim().min(10, "Please write at least 10 characters").max(2000),
});

function ReviewForm({ review, onClose, onSaved }) {
    const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
        resolver: zodResolver(schema),
        defaultValues: { rating: review.rating, title: review.title || "", comment: review.comment },
    });

    async function submit(values) {
        try {
            await api.patch(`/my/reviews/${review._id}`, values);
            toast.success("Review updated");
            onSaved();
        } catch (error) {
            toast.error(errorMessage(error));
        }
    }

    return (
        <Modal
            open
            onClose={onClose}
            title="Edit your review"
            footer={(
                <>
                    <Button variant="outline" onClick={onClose} disabled={isSubmitting}>Cancel</Button>
                    <Button type="submit" form="customer-review-form" loading={isSubmitting}>Save review</Button>
                </>
            )}
        >
            <form id="customer-review-form" onSubmit={handleSubmit(submit)} noValidate className="space-y-4">
                <Select label="Rating" required error={errors.rating?.message} {...register("rating", { valueAsNumber: true })}>
                    {[5, 4, 3, 2, 1].map((rating) => <option key={rating} value={rating}>{rating} star{rating === 1 ? "" : "s"}</option>)}
                </Select>
                <Input label="Title" error={errors.title?.message} {...register("title")} />
                <Textarea label="Review" rows={5} required error={errors.comment?.message} {...register("comment")} />
            </form>
        </Modal>
    );
}

export default function UserReviewsPage() {
    usePageMeta("My reviews", "Manage the product reviews you have written.");
    const [page, setPage] = useState(1);
    const [editing, setEditing] = useState(null);
    const [deleting, setDeleting] = useState(null);
    const [busy, setBusy] = useState(false);
    const { data, loading, error, refetch } = useFetch("/my/reviews", { params: { page, limit: 8, sort: "newest" } });
    const reviews = data?.data || [];
    const pagination = data?.pagination;

    async function removeReview() {
        setBusy(true);
        try {
            await api.del(`/my/reviews/${deleting._id}`);
            toast.success("Review deleted");
            setDeleting(null);
            if (reviews.length === 1 && page > 1) setPage(page - 1);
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
            <PageHeader title="My reviews" description="Reviews you have shared for products you purchased." />
            {error ? (
                <ErrorState message={error.message} onRetry={refetch} />
            ) : loading && !data ? (
                <div className="space-y-3">{[0, 1, 2].map((index) => <Skeleton key={index} className="h-36" />)}</div>
            ) : reviews.length === 0 ? (
                <EmptyState
                    icon={Star}
                    title="No reviews yet"
                    description="After a paid order, you can review its products from the order details page."
                    action={<LinkButton to="/user/orders">View my orders</LinkButton>}
                />
            ) : (
                <div className={loading ? "space-y-3 opacity-60 transition-opacity" : "space-y-3"}>
                    {reviews.map((review) => (
                        <Card key={review._id} className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                            <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                    <StarRating value={review.rating} size={16} />
                                    <Badge tone={review.status === "approved" ? "success" : "neutral"}>{review.status === "approved" ? "Published" : "Hidden"}</Badge>
                                </div>
                                {review.title && <p className="mt-2 font-semibold">{review.title}</p>}
                                <p className="mt-1 break-words text-sm text-fg/90">{review.comment}</p>
                                <p className="mt-2 text-xs text-muted">
                                    On <Link to={`/shop/${review.productId}`} className="font-semibold text-primary hover:underline">{review.productTitle}</Link>
                                    {" · "}{formatDate(review.updatedAt || review.createdAt)}
                                </p>
                            </div>
                            <div className="flex shrink-0 gap-2">
                                <Button size="sm" variant="outline" onClick={() => setEditing(review)}><Pencil size={15} aria-hidden="true" /> Edit</Button>
                                <Button size="sm" variant="danger-soft" onClick={() => setDeleting(review)}><Trash2 size={15} aria-hidden="true" /> Delete</Button>
                            </div>
                        </Card>
                    ))}
                    {pagination && <Pagination page={pagination.page} pages={pagination.pages} onChange={setPage} className="pt-2" />}
                </div>
            )}

            {editing && (
                <ReviewForm
                    key={editing._id}
                    review={editing}
                    onClose={() => setEditing(null)}
                    onSaved={() => {
                        setEditing(null);
                        refetch();
                    }}
                />
            )}

            <ConfirmDialog
                open={Boolean(deleting)}
                title="Delete your review?"
                message={deleting ? `Your review of ${deleting.productTitle} will be permanently removed.` : ""}
                confirmLabel="Delete review"
                danger
                loading={busy}
                onConfirm={removeReview}
                onCancel={() => setDeleting(null)}
            />
        </>
    );
}

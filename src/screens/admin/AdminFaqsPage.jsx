import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CircleHelp, Pencil, Plus, Search, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import usePageMeta from "../../hooks/usePageMeta";
import useFetch from "../../hooks/useFetch";
import useDebounce from "../../hooks/useDebounce";
import { api, errorMessage } from "../../lib/api";
import PageHeader from "../../components/ui/PageHeader";
import Button from "../../components/ui/Button";
import Badge from "../../components/ui/Badge";
import { Checkbox, Input, Select, Textarea } from "../../components/ui/Input";
import { Table, THead, TBody, Tr, Th, Td } from "../../components/ui/Table";
import { TableSkeleton } from "../../components/ui/Skeleton";
import EmptyState, { ErrorState } from "../../components/ui/EmptyState";
import Pagination from "../../components/ui/Pagination";
import Modal from "../../components/ui/Modal";
import ConfirmDialog from "../../components/ui/ConfirmDialog";

const schema = z.object({
    group: z.string().trim().min(2, "Enter a category").max(60),
    question: z.string().trim().min(5, "Question must be at least 5 characters").max(180),
    answer: z.string().trim().min(10, "Answer must be at least 10 characters").max(3000),
    order: z.number().int().min(0),
    active: z.boolean(),
});

function FaqFormModal({ faq, onClose, onSaved }) {
    const editing = Boolean(faq?._id);
    const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
        resolver: zodResolver(schema),
        defaultValues: {
            group: faq?.group || "General",
            question: faq?.question || "",
            answer: faq?.answer || "",
            order: faq?.order ?? 0,
            active: faq?.active !== false,
        },
    });

    async function submit(values) {
        try {
            if (editing) await api.patch(`/admin/faqs/${faq._id}`, values);
            else await api.post("/admin/faqs", values);
            toast.success(editing ? "FAQ updated" : "FAQ created");
            onSaved();
        } catch (error) {
            toast.error(errorMessage(error));
        }
    }

    return (
        <Modal
            open
            onClose={onClose}
            title={editing ? "Edit FAQ" : "New FAQ"}
            footer={(
                <>
                    <Button variant="outline" onClick={onClose} disabled={isSubmitting}>Cancel</Button>
                    <Button type="submit" form="faq-form" loading={isSubmitting}>{editing ? "Save changes" : "Create FAQ"}</Button>
                </>
            )}
        >
            <form id="faq-form" onSubmit={handleSubmit(submit)} noValidate className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-[1fr_8rem]">
                    <Input label="Category" required error={errors.group?.message} {...register("group")} />
                    <Input label="Display order" type="number" min="0" step="1" required error={errors.order?.message} {...register("order", { valueAsNumber: true })} />
                </div>
                <Input label="Question" required error={errors.question?.message} {...register("question")} />
                <Textarea label="Answer" rows={6} required error={errors.answer?.message} {...register("answer")} />
                <Checkbox label="Visible on the storefront" {...register("active")} />
            </form>
        </Modal>
    );
}

export default function AdminFaqsPage() {
    usePageMeta("Manage FAQs", "Create, edit and publish frequently asked questions.");
    const [q, setQ] = useState("");
    const [status, setStatus] = useState("all");
    const [sort, setSort] = useState("order");
    const [page, setPage] = useState(1);
    const [editing, setEditing] = useState(null);
    const [deleting, setDeleting] = useState(null);
    const [busy, setBusy] = useState(false);
    const debouncedQ = useDebounce(q);
    const { data, loading, error, refetch } = useFetch("/admin/faqs", {
        params: { q: debouncedQ, status, sort, page, limit: 10 },
    });
    const faqs = data?.data || [];
    const pagination = data?.pagination;
    const reset = (setter) => (event) => {
        setter(event.target.value);
        setPage(1);
    };

    async function remove() {
        setBusy(true);
        try {
            await api.del(`/admin/faqs/${deleting._id}`);
            toast.success("FAQ deleted");
            setDeleting(null);
            if (faqs.length === 1 && page > 1) setPage(page - 1);
            else refetch();
        } catch (error) {
            toast.error(errorMessage(error));
            setDeleting(null);
        } finally {
            setBusy(false);
        }
    }

    return (
        <>
            <PageHeader
                title="FAQs"
                description={pagination ? `${pagination.total} question${pagination.total === 1 ? "" : "s"}` : "Manage help content shown on the storefront."}
                actions={<Button onClick={() => setEditing({})}><Plus size={16} aria-hidden="true" /> New FAQ</Button>}
            />
            <div className="mb-4 grid gap-3 sm:grid-cols-3">
                <Input label="Search" icon={Search} type="search" value={q} onChange={reset(setQ)} placeholder="Question, answer or category" />
                <Select label="Visibility" value={status} onChange={reset(setStatus)}>
                    <option value="all">All FAQs</option>
                    <option value="active">Published</option>
                    <option value="inactive">Hidden</option>
                </Select>
                <Select label="Sort by" value={sort} onChange={reset(setSort)}>
                    <option value="order">Display order</option>
                    <option value="newest">Recently added</option>
                </Select>
            </div>
            {error ? (
                <ErrorState message={error.message} onRetry={refetch} />
            ) : loading && !data ? (
                <TableSkeleton rows={6} cols={4} />
            ) : faqs.length === 0 ? (
                <EmptyState icon={CircleHelp} title="No FAQs found" description={q || status !== "all" ? "Try clearing your search or filters." : "Create the first answer for your shoppers."} action={!q && status === "all" && <Button onClick={() => setEditing({})}>New FAQ</Button>} />
            ) : (
                <div className={loading ? "opacity-60 transition-opacity" : ""}>
                    <Table>
                        <THead><Tr><Th>FAQ</Th><Th>Category</Th><Th>Order</Th><Th>Status</Th><Th className="text-right">Actions</Th></Tr></THead>
                        <TBody>
                            {faqs.map((faq) => (
                                <Tr key={faq._id}>
                                    <Td className="max-w-xl">
                                        <p className="font-semibold">{faq.question}</p>
                                        <p className="mt-1 line-clamp-2 text-xs text-muted">{faq.answer}</p>
                                    </Td>
                                    <Td>{faq.group}</Td>
                                    <Td>{faq.order ?? 0}</Td>
                                    <Td><Badge tone={faq.active === false ? "neutral" : "success"}>{faq.active === false ? "Hidden" : "Published"}</Badge></Td>
                                    <Td>
                                        <div className="flex justify-end gap-1">
                                            <Button size="icon" variant="ghost" aria-label={`Edit ${faq.question}`} onClick={() => setEditing(faq)}><Pencil size={17} /></Button>
                                            <Button size="icon" variant="ghost" className="text-danger" aria-label={`Delete ${faq.question}`} onClick={() => setDeleting(faq)}><Trash2 size={17} /></Button>
                                        </div>
                                    </Td>
                                </Tr>
                            ))}
                        </TBody>
                    </Table>
                    {pagination && <Pagination page={pagination.page} pages={pagination.pages} onChange={setPage} className="mt-5" />}
                </div>
            )}

            {editing && <FaqFormModal key={editing._id || "new"} faq={editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); refetch(); }} />}
            <ConfirmDialog
                open={Boolean(deleting)}
                title="Delete FAQ?"
                message={deleting ? `“${deleting.question}” will be permanently removed.` : ""}
                confirmLabel="Delete"
                danger
                loading={busy}
                onConfirm={remove}
                onCancel={() => setDeleting(null)}
            />
        </>
    );
}

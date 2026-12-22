import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import useFetch from "../../hooks/useFetch";
import useDebounce from "../../hooks/useDebounce";
import usePageMeta from "../../hooks/usePageMeta";
import { api, errorMessage } from "../../lib/api";
import { formatMoney } from "../../lib/format";
import PageHeader from "../../components/ui/PageHeader";
import Button from "../../components/ui/Button";
import Badge from "../../components/ui/Badge";
import { Input, Select } from "../../components/ui/Input";
import { Table, THead, TBody, Tr, Th, Td } from "../../components/ui/Table";
import Pagination from "../../components/ui/Pagination";
import { TableSkeleton } from "../../components/ui/Skeleton";
import EmptyState, { ErrorState } from "../../components/ui/EmptyState";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import LazyImage from "../../components/ui/LazyImage";
import ProductForm from "../../components/admin/ProductForm";

export default function SellerProductsPage() {
    usePageMeta("My products", "Manage your ShopSphere product listings and inventory.");
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("");
    const [status, setStatus] = useState("all");
    const [sort, setSort] = useState("newest");
    const [page, setPage] = useState(1);
    const [form, setForm] = useState(null);
    const [toDelete, setToDelete] = useState(null);
    const [deleting, setDeleting] = useState(false);
    const q = useDebounce(search.trim());
    const { data, loading, error, refetch } = useFetch("/seller/products", { params: { q, category, status, sort, page, limit: 10 } });
    const { data: categoriesResponse } = useFetch("/categories");
    const products = data?.data || [];
    const categories = categoriesResponse?.data || [];
    const pagination = data?.pagination;
    const reset = (setter) => (value) => { setter(value); setPage(1); };

    async function confirmDelete() {
        setDeleting(true);
        try {
            await api.del(`/seller/products/${toDelete._id}`);
            toast.success("Product deleted");
            setToDelete(null);
            refetch();
        } catch (err) {
            toast.error(errorMessage(err));
        } finally {
            setDeleting(false);
        }
    }

    return (
        <>
            <PageHeader
                title="My products"
                description={pagination ? `${pagination.total} product${pagination.total === 1 ? "" : "s"}` : "Manage your listings and stock."}
                actions={<Button onClick={() => setForm({ product: null })}><Plus size={16} aria-hidden="true" /> Add product</Button>}
            />
            <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr]">
                <Input label="Search" type="search" placeholder="Title, brand, SKU…" value={search} onChange={(event) => reset(setSearch)(event.target.value)} />
                <Select label="Category" value={category} onChange={(event) => reset(setCategory)(event.target.value)}>
                    <option value="">All categories</option>
                    {categories.map((item) => <option key={item._id} value={item.slug}>{item.name}</option>)}
                </Select>
                <Select label="Status" value={status} onChange={(event) => reset(setStatus)(event.target.value)}>
                    <option value="all">All statuses</option>
                    <option value="active">Active</option>
                    <option value="draft">Draft</option>
                    <option value="archived">Archived</option>
                </Select>
                <Select label="Sort by" value={sort} onChange={(event) => reset(setSort)(event.target.value)}>
                    <option value="newest">Newest first</option>
                    <option value="title">Title A–Z</option>
                    <option value="price-asc">Price: low to high</option>
                    <option value="price-desc">Price: high to low</option>
                    <option value="stock-asc">Stock: low to high</option>
                    <option value="stock-desc">Stock: high to low</option>
                </Select>
            </div>
            {error && !data ? (
                <ErrorState message={error.message} onRetry={refetch} />
            ) : loading && !data ? (
                <TableSkeleton rows={7} cols={5} />
            ) : products.length === 0 ? (
                <EmptyState
                    title={q || category || status !== "all" ? "No products found" : "No products yet"}
                    description={q || category || status !== "all" ? "Try changing or clearing the filters." : "Add your first product to start selling."}
                    action={q || category || status !== "all"
                        ? <Button variant="outline" onClick={() => { setSearch(""); setCategory(""); setStatus("all"); setPage(1); }}>Clear filters</Button>
                        : <Button onClick={() => setForm({ product: null })}>Add product</Button>}
                />
            ) : (
                <div className={loading ? "opacity-60 transition-opacity" : ""}>
                    <Table>
                        <THead><Tr><Th>Product</Th><Th>Category</Th><Th>Price</Th><Th>Inventory</Th><Th>Status</Th><Th className="text-right">Actions</Th></Tr></THead>
                        <TBody>
                            {products.map((product) => (
                                <Tr key={product._id}>
                                    <Td>
                                        <div className="flex items-center gap-3">
                                            <LazyImage src={product.image} alt={product.title} className="h-11 w-11 rounded-lg object-cover" />
                                            <span className="max-w-56 truncate font-semibold">{product.title}</span>
                                        </div>
                                    </Td>
                                    <Td>{product.category}</Td>
                                    <Td className="whitespace-nowrap">{formatMoney(product.price)}</Td>
                                    <Td>{product.stock <= 0 ? <Badge tone="danger">Out of stock</Badge> : product.stock <= 5 ? <Badge tone="warning">Low · {product.stock}</Badge> : product.stock}</Td>
                                    <Td><Badge tone={product.status === "active" ? "success" : product.status === "draft" ? "warning" : "neutral"}>{product.status}</Badge></Td>
                                    <Td>
                                        <div className="flex justify-end gap-1">
                                            <Button variant="ghost" size="icon" aria-label={`Edit ${product.title}`} onClick={() => setForm({ product })}><Pencil size={17} /></Button>
                                            <Button variant="ghost" size="icon" aria-label={`Delete ${product.title}`} className="text-danger" onClick={() => setToDelete(product)}><Trash2 size={17} /></Button>
                                        </div>
                                    </Td>
                                </Tr>
                            ))}
                        </TBody>
                    </Table>
                    <Pagination page={pagination.page} pages={pagination.pages} onChange={setPage} className="mt-5" />
                </div>
            )}
            {form && <ProductForm product={form.product} categories={categories} apiBase="/seller/products" onClose={() => setForm(null)} onSaved={() => { setForm(null); refetch(); }} />}
            <ConfirmDialog
                open={Boolean(toDelete)}
                danger
                loading={deleting}
                title="Delete product?"
                message={toDelete ? `“${toDelete.title}” will be permanently removed.` : ""}
                confirmLabel="Delete"
                onConfirm={confirmDelete}
                onCancel={() => setToDelete(null)}
            />
        </>
    );
}

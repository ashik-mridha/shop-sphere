import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "../../lib/router";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Mail, ShoppingBag, Store, UserRound } from "lucide-react";
import toast from "react-hot-toast";
import AuthShell from "../../components/auth/AuthShell";
import GoogleButton from "../../components/auth/GoogleButton";
import PasswordInput from "../../components/auth/PasswordInput";
import Button from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import useAuth from "../../hooks/useAuth";
import usePageMeta from "../../hooks/usePageMeta";
import { authClient } from "../../lib/auth-client";
import { authErrorMessage } from "../../lib/authErrors";
import { locationPath, resolveDestination } from "../../lib/authRedirect";
import { clearAuthToken } from "../../lib/auth-token";

const schema = z
    .object({
        name: z.string().trim().min(2, "Enter your full name").max(80),
        email: z.string().trim().email("Enter a valid email address"),
        accountType: z.enum(["customer", "seller"], { error: "Select an account type" }),
        password: z.string().min(8, "Use at least 8 characters").max(128),
        confirm: z.string(),
    })
    .refine((v) => v.password === v.confirm, { message: "Passwords do not match", path: ["confirm"] });

export default function RegisterPage() {
    usePageMeta("Create account", "Create a free ShopSphere account to order securely, track deliveries and review products you buy.");
    const { user, isLoggedIn, isPending } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();
    const [error, setError] = useState("");
    const [googleBusy, setGoogleBusy] = useState(false);
    const fromPath = locationPath(location.state?.from);

    const { register, handleSubmit, control, formState: { errors, isSubmitting } } = useForm({
        resolver: zodResolver(schema),
        defaultValues: { name: "", email: "", accountType: "", password: "", confirm: "" },
    });
    const selectedAccountType = useWatch({ control, name: "accountType" });

    if (!isPending && isLoggedIn) return <Navigate to={resolveDestination(user.role, fromPath)} replace />;

    async function onSubmit(values) {
        setError("");
        try {
            const res = await authClient.signUp.email({
                name: values.name,
                email: values.email,
                password: values.password,
                accountType: values.accountType,
            });
            if (res?.error) {
                setError(authErrorMessage(res.error, "We could not create your account. Please try again."));
                return;
            }
            clearAuthToken();
            // Use the server-issued session role for the post-registration destination.
            const session = await authClient.getSession({ query: { disableCookieCache: true } });
            if (!session?.data?.user) {
                toast("Account created. Please sign in.");
                navigate("/login", { replace: true, state: location.state });
                return;
            }
            toast.success("Account created. Welcome to ShopSphere!");
            navigate(resolveDestination(session.data.user.role, fromPath), { replace: true });
        } catch (err) {
            setError(authErrorMessage(err, "We could not reach the server. Please try again."));
        }
    }

    return (
        <AuthShell
            title="Create your account"
            subtitle="Order securely, track deliveries and save your favourites"
            footer={<>Already have an account? <Link to="/login" state={location.state} className="font-semibold text-primary hover:underline">Sign in</Link></>}
        >
            {!selectedAccountType && <p className="mb-2 text-center text-xs text-muted">Choose an account type below to enable Google registration.</p>}
            <GoogleButton from={fromPath} registrationRole={selectedAccountType} disabled={isSubmitting || !selectedAccountType} onError={setError} onBusyChange={setGoogleBusy} />
            <div className="my-5 flex items-center gap-3 text-xs text-muted" aria-hidden="true">
                <span className="h-px flex-1 bg-line" /> or register with email <span className="h-px flex-1 bg-line" />
            </div>

            <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
                {error && (
                    <div role="alert" className="rounded-lg border border-danger/30 bg-danger-soft px-4 py-3 text-sm font-medium text-danger">
                        {error}
                    </div>
                )}
                <Input label="Full name" icon={UserRound} autoComplete="name" placeholder="Your full name" error={errors.name?.message} {...register("name")} />
                <Input label="Email" type="email" icon={Mail} autoComplete="email" placeholder="you@example.com" error={errors.email?.message} {...register("email")} />
                <fieldset>
                    <legend className="mb-1.5 text-sm font-medium text-fg">Account type <span className="text-danger" aria-hidden="true">*</span></legend>
                    <div className="grid gap-3 sm:grid-cols-2">
                        {[
                            { value: "customer", label: "Customer", description: "I want to shop and purchase products.", Icon: ShoppingBag },
                            { value: "seller", label: "Seller", description: "I want to sell and manage my products.", Icon: Store },
                        ].map(({ value, label, description, Icon }) => (
                            <label
                                key={value}
                                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-colors ${
                                    selectedAccountType === value ? "border-primary bg-primary-soft" : "border-line bg-surface hover:bg-surface-2"
                                }`}
                            >
                                <input
                                    type="radio"
                                    value={value}
                                    aria-describedby={errors.accountType ? "account-type-error" : undefined}
                                    className="mt-1 h-4 w-4 shrink-0 accent-[var(--primary)]"
                                    {...register("accountType")}
                                />
                                <Icon size={18} aria-hidden="true" className="mt-0.5 shrink-0 text-primary" />
                                <span>
                                    <span className="block text-sm font-semibold">{label}</span>
                                    <span className="mt-1 block text-xs leading-relaxed text-muted">{description}</span>
                                </span>
                            </label>
                        ))}
                    </div>
                    {errors.accountType?.message && <p id="account-type-error" role="alert" className="mt-1.5 text-xs font-medium text-danger">{errors.accountType.message}</p>}
                </fieldset>
                <PasswordInput label="Password" autoComplete="new-password" hint="At least 8 characters" error={errors.password?.message} {...register("password")} />
                <PasswordInput label="Confirm password" autoComplete="new-password" error={errors.confirm?.message} {...register("confirm")} />
                <Button type="submit" size="lg" className="w-full" loading={isSubmitting} disabled={googleBusy}>
                    {isSubmitting ? "Creating account…" : "Create account"}
                </Button>
                <p className="text-center text-xs text-muted">
                    By creating an account you agree to our <Link to="/terms" className="font-semibold text-primary hover:underline">Terms</Link> and{" "}
                    <Link to="/privacy" className="font-semibold text-primary hover:underline">Privacy Policy</Link>.
                </p>
            </form>
        </AuthShell>
    );
}

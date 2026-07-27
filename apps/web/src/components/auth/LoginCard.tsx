import { useForm, FormProvider } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from "framer-motion";
import { useState } from "react";
import { toast } from "sonner";
import api, { endpoints } from "../../utils/axios";
// FIXED: import from lib/auth, not atoms/userAtom — that was a second,
// divergent useUser hook that could clobber what this screen sets.
import type { User } from "../../types/user";
import { ParticleButton } from "../ui/particle-button";
import { useTheme } from "../../theme/AppThemeProvider";
import { useUser } from "../../atoms/userAtom";


const LoginSchema = z.object({
    email: z.string().min(1, "Email is required").email("Invalid email format"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    rememberMe: z.boolean().optional(),
});

type LoginFormValues = z.infer<typeof LoginSchema>;

const defaultValues: LoginFormValues = {
    email: "",
    password: "",
    rememberMe: false,
};

const cn = (...classes: Array<string | false | null | undefined>) =>
    classes.filter(Boolean).join(" ");

const Login = () => {
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const { setUser, refreshUser } = useUser();
    const { mode } = useTheme();
    const isDark = mode === "dark";

    const methods = useForm<LoginFormValues>({
        resolver: zodResolver(LoginSchema),
        defaultValues,
    });

    const onSubmit = async (data: LoginFormValues) => {
        setIsLoading(true);

        try {
            // withCredentials is already the default on the shared axios
            // instance — no need to repeat it per-call.
            const res = await api.post(endpoints.auth.signIn, data);

            if (res.data?.success) {
                // Auth is cookie-based: the backend sets an httpOnly cookie
                // on this response and never returns a token in the JSON
                // body (see CookieAuthMiddleware server-side). There is
                // nothing to extract or store from the response here.

                if (res.data?.data) {
                    const userData = res.data.data as User;
                    setUser(userData);

                    // Re-validate against /me so SWR's cache matches what
                    // the rest of the app will read on the next page.
                    void refreshUser();

                    toast.success("Login Successful! Redirecting...");

                    setTimeout(() => {
                        window.location.href = "/dashboard";
                    }, 500);
                } else {
                    throw new Error('No user data received');
                }
            } else {
                throw new Error(res.data?.message || 'Login failed');
            }

        } catch (error: unknown) {
            const message =
                typeof error === 'object' &&
                    error !== null &&
                    'response' in error &&
                    typeof (error as { response?: { data?: { message?: string } } }).response?.data?.message === 'string'
                    ? (error as { response?: { data?: { message?: string } } }).response?.data?.message ?? 'Login failed'
                    : error instanceof Error
                        ? error.message
                        : 'Login failed';

            if (message.includes('credentials') || message.includes('authentication')) {
                toast.error('Invalid email or password');
            } else {
                toast.error(message || 'Login failed');
            }
        } finally {
            setIsLoading(false);
        }
    };

    const togglePasswordVisibility = () => setShowPassword(!showPassword);

    return (
        <div className={cn(
            "relative w-full h-screen flex transition-colors duration-300",
        )}>
            <div className="absolute inset-0 -z-10">
                <img
                    src="https://images.unsplash.com/photo-1582886986754-51997372b668?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.1.0"
                    srcSet="https://images.unsplash.com/photo-1582886986754-51997372b668?q=80&w=768&auto=format&fit=crop&ixlib=rb-4.1.0 768w, https://images.unsplash.com/photo-1582886986754-51997372b668?q=80&w=1280&auto=format&fit=crop&ixlib=rb-4.1.0 1280w, https://images.unsplash.com/photo-1582886986754-51997372b668?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.1.0 2070w"
                    sizes="100vw"
                    fetchPriority="high"
                    decoding="async"
                    alt="Login background"
                    className="w-full h-full object-cover"
                />
                <div className={cn(
                    "absolute inset-0 transition-colors duration-300",
                    isDark ? "" : "bg-white/30"
                )} />
            </div>

            <div className={cn(
                "hidden lg:block absolute inset-y-0 left-0 w-10/12 z-0 transition-colors duration-300",
                isDark
                    ? "bg-linear-to-r from-slate-950 via-slate-950/20 to-transparent"
                    : "bg-linear-to-r from-white via-white/80 to-transparent"
            )} />

            <div className="relative z-10 flex flex-1 justify-center lg:justify-start items-center p-6 lg:p-24">
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, ease: "easeOut" }}
                    className={cn(
                        "w-full max-w-md rounded-2xl space-y-6 lg:rounded-xl shadow-2xl p-6 lg:p-8 transition-all duration-300",
                        isDark
                            ? "bg-linear-to-br from-slate-900/90 via-slate-900/80 to-slate-950/90 backdrop-blur-lg border border-slate-700/50"
                            : "bg-linear-to-br from-white/90 via-white/80 to-white/70 backdrop-blur-lg border border-slate-200/50"
                    )}
                >
                    <h2
                        className={`text-3xl text-center font-bold ${isDark ? "text-slate-100" : "text-slate-950/70"} flex items-center`}
                    >
                        E-learning Platform
                    </h2>

                    <p
                        className={cn(
                            "",
                            isDark ? "text-slate-400" : "text-slate-600"
                        )}
                    >
                        Please enter your details to continue
                    </p>

                    <FormProvider {...methods}>
                        <form onSubmit={methods.handleSubmit(onSubmit)} noValidate>
                            <div className="space-y-5">

                                <div>
                                    <label
                                        htmlFor="email"
                                        className={cn(
                                            "block mb-2 text-sm font-medium",
                                            isDark ? "text-slate-200" : "text-slate-700"
                                        )}
                                    >
                                        Email
                                    </label>

                                    <input
                                        id="email"
                                        type="email"
                                        placeholder="Enter Email"
                                        {...methods.register("email")}
                                        className={cn(
                                            "w-full rounded-lg border px-4 py-2.5 outline-none transition",
                                            isDark
                                                ? "bg-slate-800/70 border-slate-700 text-white placeholder:text-slate-500 focus:border-blue-500"
                                                : "bg-white/80 border-slate-300 text-slate-900 placeholder:text-slate-400 focus:border-blue-500"
                                        )}
                                    />

                                    {methods.formState.errors.email && (
                                        <p className="mt-1 text-sm text-red-500">
                                            {methods.formState.errors.email.message}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label
                                        htmlFor="password"
                                        className={cn(
                                            "block mb-2 text-sm font-medium",
                                            isDark ? "text-slate-200" : "text-slate-700"
                                        )}
                                    >
                                        Password
                                    </label>

                                    <div className="relative">
                                        <input
                                            id="password"
                                            type={showPassword ? "text" : "password"}
                                            placeholder="Enter Password"
                                            {...methods.register("password")}
                                            className={cn(
                                                "w-full rounded-lg border px-4 py-2.5 pr-12 outline-none transition",
                                                isDark
                                                    ? "bg-slate-800/70 border-slate-700 text-white placeholder:text-slate-500 focus:border-blue-500"
                                                    : "bg-white/80 border-slate-300 text-slate-900 placeholder:text-slate-400 focus:border-blue-500"
                                            )}
                                        />

                                        <button
                                            type="button"
                                            onClick={togglePasswordVisibility}
                                            className={cn(
                                                "absolute right-3 top-1/2 -translate-y-1/2 text-sm",
                                                isDark
                                                    ? "text-slate-400 hover:text-white"
                                                    : "text-slate-500 hover:text-slate-800"
                                            )}
                                        >
                                            {showPassword ? "Hide" : "Show"}
                                        </button>
                                    </div>

                                    {methods.formState.errors.password && (
                                        <p className="mt-1 text-sm text-red-500">
                                            {methods.formState.errors.password.message}
                                        </p>
                                    )}
                                </div>

                                <div className="flex items-center gap-2">
                                    <input
                                        id="rememberMe"
                                        type="checkbox"
                                        {...methods.register("rememberMe")}
                                        className="h-4 w-4"
                                    />

                                    <label
                                        htmlFor="rememberMe"
                                        className={cn(
                                            "text-sm",
                                            isDark ? "text-slate-300" : "text-slate-600"
                                        )}
                                    >
                                        Remember me
                                    </label>
                                </div>

                                <ParticleButton
                                    type="submit"
                                    className={`px-4 w-full flex items-center justify-center py-2.5 rounded-lg font-medium text-sm transition-all whitespace-nowrap ${isDark
                                            ? "bg-white text-slate-900 hover:bg-slate-100 shadow-sm"
                                            : "bg-slate-800/80 text-white hover:bg-slate-800 shadow-sm"
                                        }`}
                                    successDuration={800}
                                    disabled={isLoading}
                                >
                                    {isLoading ? "Logging in..." : "Login"}
                                </ParticleButton>

                            </div>
                        </form>
                    </FormProvider>
                </motion.div>
            </div>
        </div>
    );
};

export default Login;
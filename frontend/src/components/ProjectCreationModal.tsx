import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { createProject } from "@/lib/api";

const formSchema = z.object({
    title: z.string().min(2, "Title must be at least 2 characters"),
    infraType: z.string().min(2, "Infrastructure type is required"),
    year: z.string(),
    budget: z.string(),
});

interface ProjectCreationModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
}

import { useUser } from "@clerk/clerk-react";
import { useSubscription } from "@/hooks/useSubscription";

export default function ProjectCreationModal({
    isOpen,
    onClose,
    onSuccess,
}: ProjectCreationModalProps) {
    const [loading, setLoading] = useState(false);
    const { user } = useUser();
    const { showSubscriptionModal } = useSubscription();

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            title: "",
            infraType: "",
            year: "2030",
            budget: "",
            // ...
        },
    });

    async function onSubmit(values: z.infer<typeof formSchema>) {
        setLoading(true);
        try {
            const projectData: any = {
                title: values.title,
                infraType: values.infraType,
                year: parseInt(values.year),
                budget: parseFloat(values.budget),
                location: { city: "Global", state: "Earth" },
                status: "Active",
                userEmail: user?.primaryEmailAddress?.emailAddress,
            };
            await createProject(projectData, user?.id);
            toast.success("Project created successfuly!");
            onSuccess();
            onClose();
            form.reset();
        } catch (error: any) {
            if (error.message?.toLowerCase().includes('limit')) {
                showSubscriptionModal('pro');
                toast.error(error.message);
                onClose(); // Close the creation modal so they can see the upgrade modal
            } else {
                toast.error("Failed to create project");
                console.error(error);
            }
        } finally {
            setLoading(false);
        }
    }

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[425px] glass-panel-strong border-white/10 dark">
                <DialogHeader>
                    <DialogTitle className="text-xl font-bold text-white">New Climate Project</DialogTitle>
                    <DialogDescription className="text-white/60">
                        Define basic infrastructure details to start risk assessment.
                    </DialogDescription>
                </DialogHeader>

                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
                        <FormField
                            control={form.control}
                            name="title"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel className="text-white/80">Project Title</FormLabel>
                                    <FormControl>
                                        <Input placeholder="Coastal Terminal Upgrade" {...field} className="bg-white/5 border-white/10 text-white" />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="infraType"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel className="text-white/80">Infrastructure Type</FormLabel>
                                    <FormControl>
                                        <Input placeholder="Sea Wall, Power Grid, etc." {...field} className="bg-white/5 border-white/10 text-white" />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <div className="grid grid-cols-2 gap-4">
                            <FormField
                                control={form.control}
                                name="year"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel className="text-white/80">Target Year</FormLabel>
                                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                                            <FormControl>
                                                <SelectTrigger className="bg-white/5 border-white/10 text-white">
                                                    <SelectValue placeholder="Year" />
                                                </SelectTrigger>
                                            </FormControl>
                                            <SelectContent className="bg-[#0A0A0B] border-white/10 text-white">
                                                <SelectItem value="2030">2030</SelectItem>
                                                <SelectItem value="2040">2040</SelectItem>
                                                <SelectItem value="2050">2050</SelectItem>
                                                <SelectItem value="2100">2100</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name="budget"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel className="text-white/80">Budget (₹L)</FormLabel>
                                        <FormControl>
                                            <Input type="number" placeholder="50" {...field} className="bg-white/5 border-white/10 text-white" />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>

                        <Button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-white text-black hover:bg-white/90 font-bold transition-all duration-300 mt-2"
                        >
                            {loading ? "Creating..." : "Create Project"}
                        </Button>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
}

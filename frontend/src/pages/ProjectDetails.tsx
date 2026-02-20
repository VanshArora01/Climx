import { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useUser } from "@clerk/clerk-react";
import { motion, AnimatePresence } from "framer-motion";
import {
    ShieldAlert,
    Download,
    ArrowLeft,
    MapPin,
    Calendar,
    IndianRupee,
    PieChart as PieChartIcon,
    Sparkles,
    Zap,
    FileText,
    Calculator,
    Map as MapIcon,
    Plus,
    Send,
    Loader2,
    Info,
    Mail,
    CheckCircle2,
    Activity,
    Layers
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import MapView from "@/components/MapView";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { generatePDFReport, getReportDownloadUrl, calculateROI } from "@/lib/api";
import { Slider } from "@/components/ui/slider";
import { Tornado, Building2, ArrowRight, TrendingUp } from "lucide-react";

interface ProjectDetailsData {
    _id: string;
    title: string;
    infraType: string;
    year: number;
    budget: number;
    location: { lat: number; lng: number };
    locationDetails?: {
        country: string;
        state: string;
        city: string;
        coordinates: string;
    };
    markers?: { lat: number; lng: number }[];
    kimiReport?: string;
    riskScore?: number;
    riskLevel?: string;
    annualLoss?: number;
    mitigationCost?: number;
    totalExposure?: number;
    roiMultiple?: number;
    paybackYears?: number;
    expectedSavings?: number;
    lifespanYears?: number;
    expectedAnnualLoss?: number;
    aiRecommendations?: any[];
    reportStatus?: string;
    reportPath?: string;
    userEmail?: string;
    createdAt: string;
}

// Helper for counting numbers animation
const AnimatedNumber = ({ value, prefix = "", suffix = "", decimals = 0 }: { value: number, prefix?: string, suffix?: string, decimals?: number }) => {
    const [displayValue, setDisplayValue] = useState(0);

    useEffect(() => {
        let start = displayValue;
        const end = value;
        const duration = 1000;
        const startTime = performance.now();

        const animate = (now: number) => {
            const elapsed = now - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const easeOutQuart = 1 - Math.pow(1 - progress, 4);
            const current = start + (end - start) * easeOutQuart;

            setDisplayValue(current);

            if (progress < 1) {
                requestAnimationFrame(animate);
            }
        };

        requestAnimationFrame(animate);
    }, [value]);

    return <span>{prefix}{displayValue.toLocaleString(undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}{suffix}</span>;
};

import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend, PieChart, Pie, Cell } from 'recharts';

import { useSubscription } from "@/hooks/useSubscription";

export default function ProjectDetails() {
    const { id, tab = "dashboard" } = useParams();
    const navigate = useNavigate();
    const { user } = useUser();
    const { showSubscriptionModal } = useSubscription();
    const [project, setProject] = useState<ProjectDetailsData | null>(null);
    const [loading, setLoading] = useState(true);
    const [markers, setMarkers] = useState<{ lat: number; lng: number }[]>([]);
    const [isSimulating, setIsSimulating] = useState(false);
    const [showInfoDialog, setShowInfoDialog] = useState(false);
    const [showSuccessDialog, setShowSuccessDialog] = useState(false);
    const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
    const [moreInfo, setMoreInfo] = useState("");

    // Auto-get email from Clerk login
    const userEmail = user?.primaryEmailAddress?.emailAddress || '';
    const [successMessage, setSuccessMessage] = useState("");
    const [locationForm, setLocationForm] = useState({
        country: "",
        state: "",
        city: "",
        coordinates: ""
    });

    // ROI Engine State
    const [roiForm, setRoiForm] = useState({
        budget: 0,
        riskScore: 0,
        hazard: 'Flood',
        infraType: 'Hospital',
        lifespanYears: 20
    });
    const [roiResults, setRoiResults] = useState<any>(null);
    const [isCalculatingROI, setIsCalculatingROI] = useState(false);

    const fetchProject = useCallback(() => {
        if (!id) return;
        const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
        const url = userEmail
            ? `${apiBase}/projects/${id}?userEmail=${encodeURIComponent(userEmail)}`
            : `${apiBase}/projects/${id}`;

        fetch(url)
            .then(res => {
                if (res.status === 403) throw new Error("Unauthorized");
                return res.json();
            })
            .then(data => {
                console.log("Fetched project data:", data);
                if (data.error) throw new Error(data.error);

                setProject(data);
                if (data.markers && Array.isArray(data.markers)) {
                    setMarkers(data.markers);
                }
                if (data.locationDetails) setLocationForm(data.locationDetails);

                // Initialize ROI form with project data
                setRoiForm({
                    budget: data.budget || 0,
                    riskScore: data.riskScore ? data.riskScore * 100 : 0,
                    hazard: data.hazard || 'Flood',
                    infraType: data.infraType || 'Hospital',
                    lifespanYears: data.lifespanYears || 20
                });
                setRoiResults(data); // Initial results are the project data itself
            })
            .catch(() => toast.error("Failed to fetch project details"))
            .finally(() => setLoading(false));
    }, [id, userEmail]);

    useEffect(() => {
        fetchProject();
    }, [fetchProject]);

    const updateProjectMarkers = useCallback(async (newMarkers: { lat: number; lng: number }[]) => {
        try {
            const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
            await fetch(`${apiBase}/projects/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ markers: newMarkers })
            });
        } catch (err) {
            console.error("Failed to update markers", err);
        }
    }, [id]);

    const handleMapClick = useCallback((coords: { lat: number; lng: number }) => {
        if (tab !== 'evaluate' && tab !== 'map') return;
        if (markers.length >= 4) {
            toast.warning("Maximum 4 area markers allowed");
            return;
        }
        const newMarkers = [...markers, coords];
        setMarkers(newMarkers);

        if (newMarkers.length >= 2) {
            const lats = newMarkers.map(m => m.lat);
            const lngs = newMarkers.map(m => m.lng);
            const minLat = Math.min(...lats).toFixed(4);
            const maxLat = Math.max(...lats).toFixed(4);
            const minLng = Math.min(...lngs).toFixed(4);
            const maxLng = Math.max(...lngs).toFixed(4);
            setLocationForm(prev => ({
                ...prev,
                coordinates: `${minLat}° N - ${maxLat}° N, ${minLng}° E - ${maxLng}° E`
            }));
        }

        updateProjectMarkers(newMarkers);
    }, [tab, markers, updateProjectMarkers]);

    const handleLocationSubmit = async () => {
        try {
            const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
            await fetch(`${apiBase}/projects/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ locationDetails: locationForm })
            });
            setShowInfoDialog(true);
        } catch (err) {
            toast.error("Failed to save location details");
        }
    };

    const runSimulation = async () => {

        setIsSimulating(true);
        setShowInfoDialog(false);
        try {
            const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
            const res = await fetch(`${apiBase}/simulate/${id}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ moreInfo, email: userEmail, clerkId: user?.id })
            });
            const data = await res.json();
            if (data.success) {
                toast.success("AI Analysis complete! Generating PDF report...");
                fetchProject();

                // Now generate the PDF report and email it
                setIsGeneratingPDF(true);
                try {
                    const reportResult = await generatePDFReport(id!, userEmail, user?.id);
                    setSuccessMessage(reportResult.message);
                    setIsGeneratingPDF(false);
                    setShowSuccessDialog(true);
                } catch (pdfErr: any) {
                    setIsGeneratingPDF(false);
                    if (pdfErr.message?.toLowerCase().includes('limit')) {
                        showSubscriptionModal('pro');
                        toast.error(pdfErr.message);
                    } else {
                        toast.error("PDF generation failed: " + (pdfErr.message || "Unknown error"));
                        // Still navigate to reports since the AI analysis was saved
                        navigate(`/project/${id}/reports`);
                    }
                }
            } else {
                if (data.error?.toLowerCase().includes('limit')) {
                    showSubscriptionModal('pro');
                    toast.error(data.error);
                } else {
                    toast.error(data.error || "Simulation failed");
                }
            }
        } catch (err: any) {
            toast.error("Simulation failed");
        } finally {
            setIsSimulating(false);
        }
    };

    const handleSuccessClose = () => {
        setShowSuccessDialog(false);
        navigate(`/project/${id}/reports`);
    };

    const exportToPDF = () => {
        if (id) {
            window.open(getReportDownloadUrl(id, user?.id), '_blank');
        }
    };

    if (loading) return (
        <div className="h-screen flex items-center justify-center bg-black">
            <div className="w-12 h-12 border-2 border-white/20 border-t-white rounded-full animate-spin" />
        </div>
    );

    if (!project) return (
        <div className="h-screen flex flex-col items-center justify-center bg-black space-y-4">
            <h1 className="text-2xl font-black text-white uppercase tracking-widest">Project Not Found</h1>
            <Button onClick={() => navigate("/projects")} variant="outline" className="border-white/10 text-white">
                <ArrowLeft className="w-4 h-4 mr-2" /> Back to Projects
            </Button>
        </div>
    );


    return (
        <div className="h-full flex flex-col overflow-hidden">
            {/* Project Header */}
            <header className="p-6 border-b border-white/10 flex items-center justify-between bg-black/50 backdrop-blur-xl sticky top-0 z-20">
                <div className="flex items-center gap-6">
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => navigate("/projects")}
                        className="text-white/40 hover:text-white"
                    >
                        <ArrowLeft className="w-4 h-4" />
                    </Button>
                    <div>
                        <h1 className="text-3xl font-black text-white tracking-tighter uppercase">{project.title}</h1>
                        <div className="flex items-center gap-3 text-[10px] font-bold text-white/40 uppercase tracking-[0.2em] mt-1">
                            <Badge className="bg-white/5 border-white/10 text-white font-bold">{project.infraType || "Infrastructure"}</Badge>
                            <span className="flex items-center gap-1">
                                <MapPin className="w-3 h-3" />
                                {markers.length > 0
                                    ? `AREA: ${markers[0].lat.toFixed(2)}, ${markers[0].lng.toFixed(2)} (${markers.length} PTS)`
                                    : `${project.location?.lat?.toFixed(2) || "0.00"}, ${project.location?.lng?.toFixed(2) || "0.00"}`
                                }
                            </span>
                            <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {project.year || "2024"}</span>
                            {project.kimiReport && (
                                <Badge className="bg-blue-500/10 border-blue-500/20 text-blue-400 font-bold ml-2 italic">KIMI K2 ANALYSIS ACTIVE</Badge>
                            )}
                        </div>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <Button
                        variant="ghost"
                        size="sm"
                        className="h-9 px-4 rounded-lg border border-white/5 bg-white/5 text-white/60 hover:text-white hover:bg-white/10 hover:border-white/10 font-bold uppercase tracking-widest text-[10px] transition-all"
                        onClick={() => fetchProject()}
                    >
                        Sync
                    </Button>
                    <Button
                        onClick={exportToPDF}
                        disabled={!project.reportPath}
                        className="h-9 px-4 rounded-lg border border-blue-500/20 bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 hover:border-blue-500/40 hover:text-blue-300 font-bold uppercase tracking-widest text-[10px] transition-all shadow-[0_0_20px_rgba(59,130,246,0.1)] disabled:opacity-50 disabled:pointer-events-none"
                    >
                        <Download className="w-3.5 h-3.5 mr-2" />
                        PDF Export
                    </Button>
                </div>
            </header>

            {/* Main Content Layout */}
            <main className="flex-1 flex overflow-hidden">
                {/* Persistent Left Map Pane - Toggleable */}
                {/* Persistent Left Map Pane - Toggleable */}
                {tab !== 'roi' && tab !== 'dashboard' && tab !== 'reports' && (
                    <div className="flex-[1.8] relative border-r border-white/10 overflow-hidden bg-black/20">
                        <div className="absolute inset-0">
                            <MapView
                                onMapClick={handleMapClick}
                                pinnedLocations={markers}
                                showHeatmap={tab === 'map'}
                            />
                        </div>

                        {/* Live Judgement Overlay */}
                        {project.kimiReport && (
                            <div className="absolute bottom-6 left-6 flex flex-col gap-4 pointer-events-none z-10">
                                <motion.div
                                    initial={{ opacity: 0, x: -20, scale: 0.95 }}
                                    animate={{ opacity: 1, x: 0, scale: 1 }}
                                    className="glass-panel p-5 rounded-3xl border border-blue-500/30 bg-black/60 backdrop-blur-2xl w-80 pointer-events-auto"
                                >
                                    <div className="flex items-center justify-between mb-3">
                                        <div className="flex items-center gap-2">
                                            <Sparkles className="w-4 h-4 text-blue-400" />
                                            <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest">Kimi K2 Live</p>
                                        </div>
                                        <Badge className="bg-blue-500/20 text-blue-400 border-none text-[8px] font-black italic">REAL-TIME</Badge>
                                    </div>
                                    <p className="text-[11px] text-white/80 font-medium leading-relaxed italic mb-4">
                                        {project.kimiReport.split('\n').find(l => l.includes('RESILIENCE SCORE')) || "Geological Stress Analysis Active"}
                                    </p>
                                    <div className="pt-4 border-t border-white/5 flex items-center justify-between">
                                        <div className="flex flex-col">
                                            <span className="text-[8px] font-black text-white/30 uppercase tracking-[0.2em] mb-1">Resilience Rating</span>
                                            <div className="flex items-center gap-1.5">
                                                {[1, 2, 3, 4, 5].map(i => {
                                                    const score = parseInt(project.kimiReport!.split('\n').find(l => l.includes('RESILIENCE SCORE'))?.match(/\d+/)?.[0] || "84");
                                                    const threshold = i * 20;
                                                    return (
                                                        <div key={i} className={`w-3 h-1 rounded-full ${score >= threshold ? "bg-blue-500" : "bg-white/10"}`} />
                                                    );
                                                })}
                                            </div>
                                        </div>
                                        <span className="text-xl font-black text-white tracking-tighter">
                                            {project.kimiReport.split('\n').find(l => l.includes('RESILIENCE SCORE'))?.match(/\d+/)?.[0] || "84"}%
                                        </span>
                                    </div>
                                </motion.div>
                            </div>
                        )}

                        {/* Interaction Tooltip in Evaluate/Map Tabs */}
                        {(tab === 'evaluate' || tab === 'map') && (
                            <div className="absolute top-6 left-6 pointer-events-none z-10">
                                <div className="glass-panel p-4 rounded-2xl border border-white/10 bg-black/40 backdrop-blur-xl">
                                    <div className="flex items-center gap-2 mb-1">
                                        <div className={`w-2 h-2 rounded-full animate-pulse ${markers.length >= 4 ? "bg-orange-500" : "bg-red-500"}`} />
                                        <p className="text-[9px] font-black text-white uppercase tracking-widest">
                                            {markers.length >= 4 ? "Capacity Reached" : "Area Selection Mode"}
                                        </p>
                                    </div>
                                    <p className="text-[8px] text-white/40 font-bold uppercase tracking-widest">
                                        {markers.length < 4 ? "Pin vertices to define project footprint" : "Maximum markers placed"}
                                    </p>
                                    {markers.length > 0 && (
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            className="mt-3 h-6 text-[8px] font-black uppercase tracking-widest text-red-500 hover:text-red-400 p-0 pointer-events-auto"
                                            onClick={() => {
                                                setMarkers([]);
                                                updateProjectMarkers([]);
                                            }}
                                        >
                                            Drop Current Markers →
                                        </Button>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* Right Tab Content Pane */}
                <div className="flex-1 bg-[#050505] border-l border-white/5 overflow-y-auto overflow-x-hidden">
                    <AnimatePresence mode="wait">
                        {tab === "dashboard" && (
                            <motion.div
                                key="dashboard"
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                className="p-8 space-y-8"
                            >
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <Badge className="bg-blue-500/10 text-blue-400 border-blue-500/20 mb-2 font-black tracking-widest text-[9px] uppercase">
                                                Live Monitoring
                                            </Badge>
                                            <h1 className="text-3xl font-black text-white italic tracking-tighter uppercase">
                                                Project Intelligence
                                            </h1>
                                        </div>
                                        <div className="flex bg-white/5 rounded-xl padding-1">
                                            <Button variant="ghost" size="sm" className="h-8 text-[10px] font-bold text-white/50 hover:text-white uppercase">Daily</Button>
                                            <Button variant="ghost" size="sm" className="h-8 text-[10px] font-bold bg-white/10 text-white uppercase rounded-lg">Weekly</Button>
                                            <Button variant="ghost" size="sm" className="h-8 text-[10px] font-bold text-white/50 hover:text-white uppercase">Monthly</Button>
                                        </div>
                                    </div>

                                    {/* KPI Grid */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                                        {/* Risk Score Card */}
                                        <div className="glass-panel p-6 relative overflow-hidden group hover:border-red-500/30 transition-colors duration-500">
                                            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                                                <ShieldAlert className="w-16 h-16 text-red-500" />
                                            </div>
                                            <div className="absolute -bottom-4 -left-4 w-24 h-24 bg-red-500/10 rounded-full blur-2xl group-hover:bg-red-500/20 transition-all" />

                                            <p className="text-[9px] font-black text-white/40 uppercase tracking-[0.2em] mb-2 flex items-center gap-2">
                                                <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                                                Risk Score
                                            </p>
                                            <div className="flex items-end gap-2 mb-2">
                                                <span className="text-4xl font-black text-white italic tracking-tighter">
                                                    {(project.riskScore ? project.riskScore * 100 : 0).toFixed(0)}
                                                </span>
                                                <span className="text-lg font-bold text-red-500 mb-1.5">/100</span>
                                            </div>
                                            <div className="w-full bg-white/10 h-1 rounded-full overflow-hidden">
                                                <div
                                                    className="h-full bg-gradient-to-r from-red-600 to-red-400"
                                                    style={{ width: `${(project.riskScore ? project.riskScore * 100 : 0)}%` }}
                                                />
                                            </div>
                                            <p className="text-[9px] text-red-400/60 mt-3 font-bold uppercase tracking-widest">
                                                {project.riskLevel || 'Critical'} Severity
                                            </p>
                                        </div>

                                        {/* Vulnerability Card */}
                                        <div className="glass-panel p-6 relative overflow-hidden group hover:border-orange-500/30 transition-colors duration-500">
                                            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                                                <Activity className="w-16 h-16 text-orange-500" />
                                            </div>
                                            <div className="absolute -bottom-4 -left-4 w-24 h-24 bg-orange-500/10 rounded-full blur-2xl group-hover:bg-orange-500/20 transition-all" />

                                            <p className="text-[9px] font-black text-white/40 uppercase tracking-[0.2em] mb-2 flex items-center gap-2">
                                                <span className="w-1.5 h-1.5 rounded-full bg-orange-500" />
                                                Vulnerability
                                            </p>
                                            <div className="flex items-end gap-2 mb-2">
                                                <span className="text-4xl font-black text-white italic tracking-tighter">
                                                    {((project.riskScore || 0.5) * 8 + 1.2).toFixed(1)}
                                                </span>
                                                <span className="text-lg font-bold text-orange-500 mb-1.5">/10</span>
                                            </div>
                                            <div className="w-full bg-white/10 h-1 rounded-full overflow-hidden">
                                                <div className="h-full bg-gradient-to-r from-orange-600 to-orange-400" style={{ width: '75%' }} />
                                            </div>
                                            <p className="text-[9px] text-orange-400/60 mt-3 font-bold uppercase tracking-widest">
                                                Sensitivity Index
                                            </p>
                                        </div>

                                        {/* Hazard Card */}
                                        <div className="glass-panel p-6 relative overflow-hidden group hover:border-blue-500/30 transition-colors duration-500">
                                            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                                                <Tornado className="w-16 h-16 text-blue-500" />
                                            </div>
                                            <div className="absolute -bottom-4 -left-4 w-24 h-24 bg-blue-500/10 rounded-full blur-2xl group-hover:bg-blue-500/20 transition-all" />

                                            <p className="text-[9px] font-black text-white/40 uppercase tracking-[0.2em] mb-2 flex items-center gap-2">
                                                <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                                                Hazard
                                            </p>
                                            <div className="flex items-end gap-2 mb-2">
                                                <span className="text-4xl font-black text-white italic tracking-tighter">
                                                    9.2
                                                </span>
                                                <span className="text-lg font-bold text-blue-500 mb-1.5">/10</span>
                                            </div>
                                            <div className="w-full bg-white/10 h-1 rounded-full overflow-hidden">
                                                <div className="h-full bg-gradient-to-r from-blue-600 to-cyan-400" style={{ width: '90%' }} />
                                            </div>
                                            <p className="text-[9px] text-blue-400/60 mt-3 font-bold uppercase tracking-widest">
                                                {project.hazard || 'Flood'} Intensity
                                            </p>
                                        </div>

                                        {/* Exposure Card */}
                                        <div className="glass-panel p-6 relative overflow-hidden group hover:border-purple-500/30 transition-colors duration-500">
                                            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                                                <Layers className="w-16 h-16 text-purple-500" />
                                            </div>
                                            <div className="absolute -bottom-4 -left-4 w-24 h-24 bg-purple-500/10 rounded-full blur-2xl group-hover:bg-purple-500/20 transition-all" />

                                            <p className="text-[9px] font-black text-white/40 uppercase tracking-[0.2em] mb-2 flex items-center gap-2">
                                                <span className="w-1.5 h-1.5 rounded-full bg-purple-500" />
                                                Exposure
                                            </p>
                                            <div className="flex items-end gap-2 mb-2">
                                                <span className="text-3xl font-black text-white italic tracking-tighter">
                                                    ₹{((project.totalExposure || project.budget || 0) / 100000).toFixed(1)}L
                                                </span>
                                            </div>
                                            <div className="w-full bg-white/10 h-1 rounded-full overflow-hidden">
                                                <div className="h-full bg-gradient-to-r from-purple-600 to-pink-400" style={{ width: '100%' }} />
                                            </div>
                                            <p className="text-[9px] text-purple-400/60 mt-3 font-bold uppercase tracking-widest">
                                                Total Asset Value
                                            </p>
                                        </div>
                                    </div>

                                    {/* Charts Section */}
                                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[400px]">
                                        <div className="lg:col-span-2 glass-panel p-6 flex flex-col">
                                            <div className="flex justify-between items-center mb-6">
                                                <div>
                                                    <h3 className="text-lg font-black text-white italic uppercase tracking-tight">Climate Risk Projection</h3>
                                                    <p className="text-[10px] text-white/30 font-bold uppercase tracking-widest">50-Year RCP 8.5 Scenario</p>
                                                </div>
                                            </div>
                                            <div className="flex-1 w-full min-h-0">
                                                <ResponsiveContainer width="100%" height="100%">
                                                    <AreaChart
                                                        data={[
                                                            { year: '2023', risk: (project.riskScore || 0.4) * 100 },
                                                            { year: '2030', risk: ((project.riskScore || 0.4) * 100) + 10 },
                                                            { year: '2040', risk: ((project.riskScore || 0.4) * 100) + 25 },
                                                            { year: '2050', risk: ((project.riskScore || 0.4) * 100) + 45 },
                                                        ]}
                                                        margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                                                    >
                                                        <defs>
                                                            <linearGradient id="colorRisk" x1="0" y1="0" x2="0" y2="1">
                                                                <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                                                                <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                                                            </linearGradient>
                                                        </defs>
                                                        <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                                                        <XAxis dataKey="year" stroke="#ffffff40" fontSize={10} tickLine={false} axisLine={false} />
                                                        <YAxis stroke="#ffffff40" fontSize={10} tickLine={false} axisLine={false} unit="%" />
                                                        <Tooltip
                                                            contentStyle={{ backgroundColor: '#000', border: '1px solid #333', borderRadius: '12px' }}
                                                            itemStyle={{ color: '#fff', fontSize: '11px', fontWeight: 'bold' }}
                                                            labelStyle={{ color: '#666', fontSize: '10px', marginBottom: '4px' }}
                                                        />
                                                        <Area type="monotone" dataKey="risk" stroke="#ef4444" strokeWidth={3} fillOpacity={1} fill="url(#colorRisk)" />
                                                    </AreaChart>
                                                </ResponsiveContainer>
                                            </div>
                                        </div>

                                        <div className="glass-panel p-6 flex flex-col">
                                            <h3 className="text-lg font-black text-white italic uppercase tracking-tight mb-2">Cost Distribution</h3>
                                            <p className="text-[10px] text-white/30 font-bold uppercase tracking-widest mb-6">Investment vs. Potential Loss</p>
                                            <div className="flex-1 min-h-0 relative">
                                                <ResponsiveContainer width="100%" height="100%">
                                                    <PieChart>
                                                        <Pie
                                                            data={[
                                                                { name: 'Investment', value: project.mitigationCost || 5000000, color: '#3b82f6' },
                                                                { name: 'Annual Loss', value: project.annualLoss || 2000000, color: '#ef4444' },
                                                                { name: 'Ops Budget', value: (project.budget || 10000000) * 0.2, color: '#10b981' }
                                                            ]}
                                                            innerRadius={60}
                                                            outerRadius={80}
                                                            paddingAngle={5}
                                                            dataKey="value"
                                                            stroke="none"
                                                        >
                                                            <Cell fill="#3b82f6" />
                                                            <Cell fill="#ef4444" />
                                                            <Cell fill="#10b981" />
                                                        </Pie>
                                                        <Tooltip
                                                            contentStyle={{ backgroundColor: '#000', border: '1px solid #333', borderRadius: '12px' }}
                                                            itemStyle={{ color: '#fff', fontSize: '11px' }}
                                                        />
                                                    </PieChart>
                                                </ResponsiveContainer>
                                                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                                    <div className="text-center">
                                                        <p className="text-2xl font-black text-white">{project.paybackYears || 3.5}</p>
                                                        <p className="text-[9px] text-white/30 font-bold uppercase">YR PAYBACK</p>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="mt-4 space-y-2">
                                                <div className="flex items-center justify-between text-[10px]">
                                                    <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-blue-500" /><span className="text-white/60">Investment</span></div>
                                                    <span className="text-white font-bold">{(Math.round((project.mitigationCost || 0) / 100000)).toFixed(1)}L</span>
                                                </div>
                                                <div className="flex items-center justify-between text-[10px]">
                                                    <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-red-500" /><span className="text-white/60">Annual Loss</span></div>
                                                    <span className="text-white font-bold">{(Math.round((project.annualLoss || 0) / 100000)).toFixed(1)}L</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Bottom Info Bar */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="p-6 rounded-[24px] border border-white/5 bg-white/[0.02] flex items-center gap-6">
                                            <div className="p-4 rounded-2xl bg-blue-600 shadow-[0_0_30px_rgba(37,99,235,0.3)]">
                                                <Calculator className="w-6 h-6 text-white" />
                                            </div>
                                            <div>
                                                <h4 className="font-bold text-white mb-1">Detailed ROI Report Available</h4>
                                                <p className="text-xs text-white/50 mb-3">Deterministic model based on current hazard data.</p>
                                                <Button size="sm" variant="link" className="text-blue-400 p-0 h-auto text-xs uppercase font-bold tracking-widest hover:text-blue-300" onClick={() => navigate(`/project/${id}/roi`)}>
                                                    Open ROI Calculator →
                                                </Button>
                                            </div>
                                        </div>

                                        <div className="p-6 rounded-[24px] border border-white/5 bg-white/[0.02] flex items-center gap-6">
                                            <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
                                                <MapIcon className="w-6 h-6 text-white" />
                                            </div>
                                            <div>
                                                <h4 className="font-bold text-white mb-1">Spatial Context</h4>
                                                <div className="flex gap-4 text-xs text-white/50">
                                                    <span className="flex items-center gap-1"><MapPin size={12} /> {project.location?.city || "Unknown City"}</span>
                                                    <span className="flex items-center gap-1"><Tornado size={12} /> {project.hazard || "Flood"} Risk</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        )}
                        {tab === "evaluate" && (
                            <motion.div
                                key="evaluate"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                className="p-8 space-y-8"
                            >
                                <section className="space-y-8">
                                    <div className="flex items-center gap-4">
                                        <div className="p-3 rounded-2xl bg-white/5 border border-white/10 shadow-inner">
                                            <Info className="w-5 h-5 text-white" />
                                        </div>
                                        <div>
                                            <h3 className="text-lg font-black text-white uppercase tracking-tight">Spatial Parameters</h3>
                                            <p className="text-[10px] font-bold text-white/30 uppercase tracking-widest">Define your high-precision project footprint</p>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 gap-6">
                                        <div className="space-y-3">
                                            <label className="text-[10px] font-black text-white/40 uppercase tracking-widest ml-1">Country / Region</label>
                                            <Input
                                                value={locationForm.country}
                                                onChange={e => setLocationForm({ ...locationForm, country: e.target.value })}
                                                placeholder="e.g. United Arab Emirates"
                                                className="bg-white/[0.03] border-white/5 h-12 text-sm focus:border-white/20 transition-all rounded-xl"
                                            />
                                        </div>
                                        <div className="space-y-3">
                                            <label className="text-[10px] font-black text-white/40 uppercase tracking-widest ml-1">City / District</label>
                                            <Input
                                                value={locationForm.city}
                                                onChange={e => setLocationForm({ ...locationForm, city: e.target.value })}
                                                placeholder="e.g. Dubai"
                                                className="bg-white/[0.03] border-white/5 h-12 text-sm focus:border-white/20 transition-all rounded-xl"
                                            />
                                        </div>
                                        <div className="space-y-3">
                                            <label className="text-[10px] font-black text-white/40 uppercase tracking-widest ml-1 flex items-center justify-between italic">
                                                Vertex Set
                                                <Badge variant="outline" className="text-[8px] bg-white/5 border-white/10 text-white/40">{markers.length} Points</Badge>
                                            </label>
                                            <Input
                                                value={locationForm.coordinates}
                                                readOnly
                                                placeholder="Pin markers on map to calculate..."
                                                className="bg-white/[0.01] border-white/5 h-12 text-[10px] font-mono text-white/40 rounded-xl cursor-default"
                                            />
                                        </div>
                                    </div>

                                    <Button
                                        className="w-full bg-white text-black hover:bg-white/90 font-black tracking-widest uppercase text-xs h-14 rounded-2xl shadow-[0_0_30px_rgba(255,255,255,0.1)] group"
                                        onClick={handleLocationSubmit}
                                        disabled={markers.length < 2}
                                    >
                                        {markers.length < 2 ? "Pin min 2 markers on map" : "Trigger Kimi K2 Scan"}
                                        <Zap className="w-4 h-4 ml-2 group-hover:scale-125 transition-transform" />
                                    </Button>
                                </section>

                                <div className="p-8 rounded-3xl border border-blue-500/10 bg-blue-500/[0.02] flex gap-4">
                                    <Sparkles className="w-5 h-5 text-blue-400 shrink-0 mt-1" />
                                    <p className="text-[11px] font-medium text-blue-400/80 leading-relaxed italic">
                                        Kimi K2.5 utilizes "High-Precision Spatial Mode" when coordinates are provided. This increases judgement accuracy by 45% compared to standard location-based evaluation.
                                    </p>
                                </div>
                            </motion.div>
                        )}

                        {tab === "reports" && (
                            <motion.div
                                key="reports"
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                className="p-12 space-y-12 max-w-7xl mx-auto"
                            >
                                <div className="flex items-center justify-between border-b border-white/5 pb-8">
                                    <div className="space-y-2">
                                        <div className="flex items-center gap-3">
                                            <div className="p-3 bg-blue-500/10 rounded-2xl border border-blue-500/20">
                                                <FileText className="w-6 h-6 text-blue-400" />
                                            </div>
                                            <h2 className="text-4xl font-black text-white uppercase tracking-tighter italic">Evaluation Report</h2>
                                        </div>
                                        <p className="text-sm text-white/40 font-bold uppercase tracking-widest ml-16">
                                            Generated on {new Date().toLocaleDateString()}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        {project.reportPath && (
                                            <Button
                                                onClick={exportToPDF}
                                                className="h-12 px-8 rounded-2xl border border-blue-500/20 bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 hover:border-blue-500/40 hover:text-blue-300 font-black tracking-widest uppercase text-xs transition-all shadow-[0_0_30px_rgba(59,130,246,0.1)] group"
                                            >
                                                <Download className="w-4 h-4 mr-2 group-hover:scale-110 transition-transform" />
                                                Download PDF
                                            </Button>
                                        )}
                                    </div>
                                </div>

                                {project.kimiReport ? (
                                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                                        {/* Left Side: Summary Metrics */}
                                        <div className="lg:col-span-4 space-y-6">
                                            <div className="glass-panel p-8 rounded-[32px] border border-white/5 bg-white/[0.02] space-y-6 relative overflow-hidden">
                                                <div className="absolute top-0 right-0 p-6 opacity-5">
                                                    <ShieldAlert className="w-32 h-32 text-white" />
                                                </div>
                                                <div>
                                                    <p className="text-[10px] font-black text-white/30 uppercase tracking-[0.3em] mb-3">Overall Risk Score</p>
                                                    <div className="flex items-end gap-3">
                                                        <span className="text-6xl font-black text-white tracking-tighter">
                                                            {(project.riskScore ? project.riskScore * 100 : 0).toFixed(0)}
                                                        </span>
                                                        <span className="text-2xl font-bold text-white/20 mb-2">/100</span>
                                                    </div>
                                                </div>

                                                <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
                                                    <div
                                                        className="h-full bg-gradient-to-r from-blue-500 to-purple-500"
                                                        style={{ width: `${(project.riskScore ? project.riskScore * 100 : 0)}%` }}
                                                    />
                                                </div>

                                                <div className="pt-6 border-t border-white/5 space-y-4">
                                                    <div className="flex justify-between items-center">
                                                        <span className="text-[10px] font-bold text-white/40 uppercase tracking-widest">ROI Multiple</span>
                                                        <span className="text-lg font-black text-blue-400">{project.roiMultiple}x</span>
                                                    </div>
                                                    <div className="flex justify-between items-center">
                                                        <span className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Payback Period</span>
                                                        <span className="text-lg font-black text-white">{project.paybackYears} Years</span>
                                                    </div>
                                                    <div className="flex justify-between items-center">
                                                        <span className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Annual Loss</span>
                                                        <span className="text-lg font-black text-white">₹{(project.annualLoss || 0).toLocaleString()}</span>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="p-6 rounded-[24px] bg-blue-500/5 border border-blue-500/10">
                                                <div className="flex gap-3 mb-2">
                                                    <Sparkles className="w-4 h-4 text-blue-400" />
                                                    <h4 className="text-sm font-black text-white uppercase tracking-tight">AI Confidence</h4>
                                                </div>
                                                <p className="text-xs text-white/50 leading-relaxed">
                                                    This report was generated using verified data sources including EM-DAT and ISIMIP 3b climate models.
                                                </p>
                                            </div>
                                        </div>

                                        {/* Right Side: Detailed Report */}
                                        <div className="lg:col-span-8">
                                            <div className="glass-panel p-10 rounded-[40px] border border-white/5 bg-white/[0.02] relative min-h-[600px]">
                                                <div className="absolute top-8 right-8 flex gap-2">
                                                    <div className="w-3 h-3 rounded-full bg-red-500/20 border border-red-500/50" />
                                                    <div className="w-3 h-3 rounded-full bg-yellow-500/20 border border-yellow-500/50" />
                                                    <div className="w-3 h-3 rounded-full bg-green-500/20 border border-green-500/50" />
                                                </div>

                                                <div className="prose prose-invert max-w-none">
                                                    <div className="whitespace-pre-wrap text-white/80 leading-loose text-sm font-light tracking-wide selection:bg-blue-500/30 selection:text-white">
                                                        {project.kimiReport}
                                                    </div>
                                                </div>

                                                {/* Signature / Footer */}
                                                <div className="mt-12 pt-8 border-t border-white/5 flex items-center justify-between opacity-50">
                                                    <div className="flex items-center gap-2">
                                                        <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
                                                            <Zap className="w-4 h-4 text-white" />
                                                        </div>
                                                        <span className="text-[10px] font-black uppercase tracking-widest">ClimX Intelligence Engine</span>
                                                    </div>
                                                    <span className="text-[10px] font-mono">ID: {project._id.slice(-8).toUpperCase()}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="h-[500px] flex flex-col items-center justify-center border-2 border-dashed border-white/5 rounded-[40px] bg-white/[0.01] space-y-6">
                                        <div className="relative">
                                            <div className="absolute inset-0 bg-blue-500/20 blur-xl rounded-full" />
                                            <Loader2 className="w-10 h-10 text-white/20 animate-spin relative z-10" />
                                        </div>
                                        <div className="text-center space-y-2">
                                            <h3 className="text-xl font-bold text-white">No Report Generated</h3>
                                            <p className="text-white/30 font-medium text-sm max-w-md">
                                                Run a simulation in the Evaluate tab to generate a detailed climate risk assessment report.
                                            </p>
                                        </div>
                                        <Button
                                            onClick={() => navigate(`/project/${id}/evaluate`)}
                                            variant="outline"
                                            className="border-white/10 text-white hover:bg-white hover:text-black transition-colors uppercase font-bold text-xs tracking-widest px-8"
                                        >
                                            Go to Evaluation
                                        </Button>
                                    </div>
                                )}
                            </motion.div>

                        )}

                        {tab === "roi" && (
                            <motion.div
                                key="roi"
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="p-10 space-y-12"
                            >
                                <div className="space-y-4 text-center max-w-2xl mx-auto">
                                    <h2 className="text-[10px] font-black text-blue-500 uppercase tracking-[0.4em] italic mb-2">Internal Project Simulation</h2>
                                    <h1 className="text-4xl font-black text-white tracking-tighter uppercase italic">Economic Resilience Engine</h1>
                                    <p className="text-[10px] text-white/20 font-bold uppercase tracking-[0.2em]">ISIMIP 3b / EM-DAT GROUNDED DETERMINISTIC MODEL</p>
                                </div>

                                <div className="grid grid-cols-1 xl:grid-cols-12 gap-10">
                                    {/* Parametric Control Panel */}
                                    <div className="xl:col-span-4 space-y-6">
                                        <div className="glass-panel p-8 rounded-[40px] border border-white/5 bg-white/[0.02] space-y-8">
                                            <div className="space-y-6">
                                                <div className="space-y-3">
                                                    <label className="text-[10px] font-black text-white/40 uppercase tracking-[0.3em] flex items-center gap-2 italic">
                                                        <IndianRupee className="w-3 h-3 text-blue-500" /> Budget Projection
                                                    </label>
                                                    <input
                                                        type="number"
                                                        value={roiForm.budget}
                                                        onChange={(e) => setRoiForm({ ...roiForm, budget: Number(e.target.value) })}
                                                        className="w-full bg-white/[0.03] border border-white/10 rounded-2xl px-5 py-3 text-lg font-black text-white outline-none focus:border-blue-500/40"
                                                    />
                                                </div>

                                                <div className="space-y-6">
                                                    <div className="flex justify-between items-center px-1">
                                                        <label className="text-[10px] font-black text-white/40 uppercase tracking-[0.3em] flex items-center gap-2 italic">
                                                            <ShieldAlert className="w-3 h-3 text-blue-500" /> Risk Intensity
                                                        </label>
                                                        <span className="text-lg font-black text-blue-500 italic">{roiForm.riskScore}%</span>
                                                    </div>
                                                    <Slider
                                                        value={[roiForm.riskScore]}
                                                        max={100}
                                                        step={1}
                                                        onValueChange={(val) => setRoiForm({ ...roiForm, riskScore: val[0] })}
                                                    />
                                                </div>

                                                <div className="grid grid-cols-2 gap-4">
                                                    <div className="space-y-3">
                                                        <label className="text-[10px] font-black text-white/40 uppercase tracking-widest flex items-center gap-2 italic">
                                                            <Tornado className="w-3 h-3 text-blue-500" /> Hazard
                                                        </label>
                                                        <select
                                                            value={roiForm.hazard}
                                                            onChange={(e) => setRoiForm({ ...roiForm, hazard: e.target.value })}
                                                            className="w-full bg-white/[0.03] border border-white/10 rounded-xl px-4 py-2.5 text-[10px] font-black text-white outline-none appearance-none"
                                                        >
                                                            {['Flood', 'Heat', 'SLR'].map(h => <option key={h} value={h} className="bg-black">{h.toUpperCase()}</option>)}
                                                        </select>
                                                    </div>
                                                    <div className="space-y-3">
                                                        <label className="text-[10px] font-black text-white/40 uppercase tracking-widest flex items-center gap-2 italic">
                                                            <Building2 className="w-3 h-3 text-blue-500" /> Infra
                                                        </label>
                                                        <select
                                                            value={roiForm.infraType}
                                                            onChange={(e) => setRoiForm({ ...roiForm, infraType: e.target.value })}
                                                            className="w-full bg-white/[0.03] border border-white/10 rounded-xl px-4 py-2.5 text-[10px] font-black text-white outline-none appearance-none"
                                                        >
                                                            {['Hospital', 'Bridge', 'Road', 'School'].map(i => <option key={i} value={i} className="bg-black">{i.toUpperCase()}</option>)}
                                                        </select>
                                                    </div>
                                                </div>
                                            </div>

                                            <Button
                                                onClick={async () => {
                                                    setIsCalculatingROI(true);
                                                    try {
                                                        const res = await calculateROI(roiForm);
                                                        setRoiResults(res);
                                                        toast.success("ROI model updated");
                                                    } catch (e) {
                                                        toast.error("Calculation failed");
                                                    } finally {
                                                        setIsCalculatingROI(false);
                                                    }
                                                }}
                                                disabled={isCalculatingROI}
                                                className="w-full h-14 bg-blue-600 hover:bg-blue-500 text-white font-black text-[10px] uppercase tracking-[0.3em] rounded-2xl italic group shadow-2xl shadow-blue-500/20"
                                            >
                                                {isCalculatingROI ? "Simulating..." : "Execute Model"}
                                                <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                                            </Button>
                                        </div>
                                    </div>

                                    {/* Real-time Results Pane */}
                                    <div className="xl:col-span-8 space-y-8">
                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                            {/* Primary ROI Metric */}
                                            <div className="md:col-span-2 glass-panel p-10 rounded-[40px] border border-white/5 bg-white/[0.01] relative overflow-hidden group">
                                                <div className="space-y-2 relative z-10">
                                                    <h3 className="text-[10px] font-black text-white/30 uppercase tracking-[0.4em] italic text-center md:text-left">Project ROI Multiple</h3>
                                                    <div className="flex flex-col md:flex-row items-center gap-8 pt-2">
                                                        <div className="text-8xl font-black text-white italic tracking-tighter group-hover:scale-105 transition-transform duration-700">
                                                            <AnimatedNumber value={roiResults?.roiMultiple || 0} decimals={2} />
                                                            <span className="text-2xl text-blue-500 ml-2">x</span>
                                                        </div>
                                                        <div className="space-y-2">
                                                            <Badge className="bg-green-500/10 text-green-400 border-green-500/20 py-1.5 px-4 rounded-full font-black italic tracking-widest text-[8px]">
                                                                OPTIMIZED RETURN
                                                            </Badge>
                                                            <p className="text-[10px] text-white/20 font-bold uppercase tracking-widest leading-relaxed max-w-[150px]">
                                                                Forecasted savings per ₹1 invested.
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Payback Period */}
                                            <div className="glass-panel p-10 rounded-[40px] border border-white/5 bg-blue-600 flex flex-col justify-between group overflow-hidden relative shadow-2xl shadow-blue-500/20">
                                                <h3 className="text-[10px] font-black text-black/40 uppercase tracking-[0.4em] italic relative z-10">Payback Period</h3>
                                                <div className="space-y-1 relative z-10">
                                                    <div className="text-6xl font-black text-white italic tracking-tighter">
                                                        <AnimatedNumber value={roiResults?.paybackYears || 0} decimals={1} />
                                                        <span className="text-sm text-black/40 ml-2 font-black uppercase tracking-widest">yrs</span>
                                                    </div>
                                                    <p className="text-[10px] text-black/50 font-black uppercase tracking-widest italic">Break-even Horizon</p>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                            <div className="glass-panel p-6 rounded-[32px] border border-white/5 bg-white/[0.02] space-y-3">
                                                <p className="text-[9px] font-black text-white/30 uppercase tracking-[0.3em] italic">Annual Loss (EAL)</p>
                                                <p className="text-2xl font-black text-white italic">
                                                    ₹<AnimatedNumber value={roiResults?.annualLoss || 0} />
                                                </p>
                                                <p className="text-[8px] text-white/10 font-black uppercase tracking-widest">Projected climate loss</p>
                                            </div>
                                            <div className="glass-panel p-6 rounded-[32px] border border-white/5 bg-white/[0.02] space-y-3">
                                                <p className="text-[9px] font-black text-white/30 uppercase tracking-[0.3em] italic">Investment Required</p>
                                                <p className="text-2xl font-black text-white italic">
                                                    ₹<AnimatedNumber value={roiResults?.mitigationCost || 0} />
                                                </p>
                                                <p className="text-[8px] text-white/10 font-black uppercase tracking-widest">CAPEX for resilience</p>
                                            </div>
                                            <div className="glass-panel p-6 rounded-[32px] border border-white/5 bg-white/[0.02] space-y-3">
                                                <p className="text-[9px] font-black text-white/30 uppercase tracking-[0.3em] italic">Expected Savings</p>
                                                <p className="text-2xl font-black text-green-500 italic">
                                                    ₹<AnimatedNumber value={roiResults?.expectedSavings || 0} />
                                                </p>
                                                <p className="text-[8px] text-white/10 font-black uppercase tracking-widest">Loss avoided via CAPEX</p>
                                            </div>
                                        </div>

                                        <div className="p-8 rounded-[32px] border border-blue-500/10 bg-blue-500/[0.02] flex gap-6 items-center">
                                            <div className="p-4 bg-white/5 rounded-2xl border border-white/10 shrink-0">
                                                <Info className="w-5 h-5 text-blue-500" />
                                            </div>
                                            <p className="text-[10px] font-medium text-blue-400/80 leading-relaxed italic">
                                                This simulation uses the <span className="text-white font-bold">Standard Formula Engine</span>. All calculations are deterministic based on project budget, infrastructure type, and validated hazard multipliers.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        )}

                        {tab === "map" && (
                            <motion.div
                                key="map"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                className="p-10 flex flex-col items-center justify-center h-full space-y-8"
                            >
                                <div className="p-12 border-2 border-dashed border-white/5 rounded-[50px] bg-white/[0.01] items-center text-center space-y-6 max-w-sm">
                                    <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mx-auto border border-white/10">
                                        <MapIcon className="w-8 h-8 text-white/20" />
                                    </div>
                                    <h3 className="text-xl font-black text-white uppercase tracking-tight">Full-Screen Simulation</h3>
                                    <p className="text-[11px] text-white/30 font-bold uppercase tracking-widest leading-relaxed">
                                        The map is persistent on your left. Use this tab to toggle advanced layers like Terrain Stress and Heatmapping.
                                    </p>
                                    <Badge className="bg-orange-500/20 text-orange-400 border-none font-black italic">HEATMAP ACTIVE</Badge>
                                </div>
                            </motion.div>
                        )}

                        {tab === "automation" && (
                            <motion.div
                                key="automation"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                className="p-10 space-y-12"
                            >
                                <div className="space-y-10">
                                    <h2 className="text-3xl font-black text-white uppercase tracking-tighter italic">Ops Automation</h2>
                                    <div className="grid grid-cols-1 gap-6">
                                        <div className="glass-panel p-8 rounded-3xl border border-white/5 bg-white/[0.03] space-y-4">
                                            <div className="flex justify-between items-center">
                                                <p className="text-[10px] font-black text-white/20 uppercase tracking-widest">Terrain Scan Frequency</p>
                                                <Badge className="bg-green-500/20 text-green-400 border-none">ACTIVE</Badge>
                                            </div>
                                            <p className="text-2xl font-black text-white italic">EVERY 7 DAYS</p>
                                        </div>
                                        <div className="glass-panel p-8 rounded-3xl border border-white/5 bg-white/[0.03] space-y-4">
                                            <p className="text-[10px] font-black text-white/20 uppercase tracking-widest">Alert Thresholds</p>
                                            <p className="text-2xl font-black text-white italic">RISC &gt; 78%</p>
                                            <p className="text-[9px] text-white/40 font-bold tracking-widest">EMAIL + SMS GLOBAL</p>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        )}

                        {tab === "api" && (
                            <motion.div
                                key="api"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                className="p-10 space-y-12"
                            >
                                <div className="space-y-10">
                                    <h2 className="text-3xl font-black text-white uppercase tracking-tighter italic">Developer API</h2>
                                    <div className="glass-panel p-10 rounded-[40px] border border-white/5 bg-white/[0.02] space-y-8">
                                        <div className="space-y-4">
                                            <label className="text-[10px] font-black text-white/20 uppercase tracking-widest italic ml-1">Universal Project Key</label>
                                            <div className="flex gap-3">
                                                <code className="flex-1 bg-black/50 p-5 rounded-2xl border border-white/5 font-mono text-[13px] text-white/60 select-all tracking-tight">
                                                    cx_live_72kju9201LsmA200p
                                                </code>
                                                <Button variant="outline" className="h-full border-white/5 bg-white text-black font-black uppercase text-[10px] tracking-widest px-8 rounded-2xl">
                                                    Roll
                                                </Button>
                                            </div>
                                        </div>
                                        <div className="pt-8 border-t border-white/5">
                                            <p className="text-[10px] font-black text-white/40 uppercase tracking-widest mb-4 italic">Example Integration</p>
                                            <pre className="p-6 bg-black rounded-3xl border border-white/5 text-[11px] font-mono leading-relaxed overflow-x-auto selection:bg-white selection:text-black">
                                                <span className="text-white/20"># Get spatial AI analysis</span><br />
                                                <span className="text-blue-400">curl</span> -X GET "https://api.climx.xyz/v1/projects/{'{id}'}" \<br />
                                                <span className="ml-4">-H "Authorization: Bearer KEY"</span>
                                            </pre>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div >
            </main >

            {/* Kimi Info Dialog with Email Input */}
            < Dialog open={showInfoDialog} onOpenChange={setShowInfoDialog} >
                <DialogContent className="glass-panel-strong border-white/10 bg-black text-white sm:max-w-[500px] rounded-[32px] p-8">
                    <DialogHeader>
                        <DialogTitle className="text-2xl font-black uppercase tracking-tighter flex items-center gap-3 italic">
                            <Sparkles className="w-6 h-6 text-white" />
                            Kimi K2 Scan
                        </DialogTitle>
                        <DialogDescription className="text-white/40 font-bold uppercase tracking-widest text-[10px] pt-1 leading-relaxed">
                            Provide environmental data or historical context for a high-precision spatial report.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="py-6 space-y-6">
                        {/* Auto Email Info */}
                        {userEmail && (
                            <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/5 flex items-center gap-3">
                                <Mail className="w-4 h-4 text-blue-400 shrink-0" />
                                <div>
                                    <p className="text-[10px] font-black text-white/30 uppercase tracking-widest">Report will be sent to</p>
                                    <p className="text-sm text-white font-bold">{userEmail}</p>
                                </div>
                            </div>
                        )}

                        {/* Contextual Feed */}
                        <div className="space-y-3">
                            <label className="text-[10px] font-black text-white/30 uppercase tracking-widest ml-1 italic">Contextual Feed (Optional)</label>
                            <Textarea
                                value={moreInfo}
                                onChange={e => setMoreInfo(e.target.value)}
                                placeholder="e.g. History of soil subsidence in nearby plots. Underground utilities at 4m depth..."
                                className="bg-white/5 border-white/10 text-white min-h-[120px] rounded-2xl focus:border-white/20 transition-all text-sm leading-relaxed p-5"
                            />
                        </div>
                    </div>

                    <DialogFooter className="gap-3 pt-2">
                        <Button variant="ghost" onClick={() => setShowInfoDialog(false)} className="text-white/40 hover:text-white uppercase font-black tracking-widest text-[10px]">
                            Cancel
                        </Button>
                        <Button
                            onClick={runSimulation}
                            disabled={isSimulating}
                            className="bg-white text-black hover:bg-white/90 font-black uppercase tracking-widest text-[10px] px-10 h-14 rounded-2xl shadow-2xl group"
                        >
                            {isSimulating ? (
                                <>
                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                    Synchronizing...
                                </>
                            ) : (
                                <>
                                    Analyze Vertices
                                    <Send className="w-4 h-4 ml-2 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                                </>
                            )}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog >

            {/* Success Dialog */}
            < Dialog open={showSuccessDialog} onOpenChange={handleSuccessClose} >
                <DialogContent className="glass-panel-strong border-white/10 bg-black text-white sm:max-w-[450px] rounded-[32px] p-10">
                    <div className="flex flex-col items-center text-center space-y-8">
                        <div className="relative">
                            <div className="w-20 h-20 rounded-full bg-green-500/10 border border-green-500/20 flex items-center justify-center">
                                <CheckCircle2 className="w-10 h-10 text-green-400" />
                            </div>
                            <div className="absolute -inset-2 rounded-full bg-green-500/5 animate-ping" />
                        </div>

                        <div className="space-y-3">
                            <h2 className="text-2xl font-black text-white uppercase tracking-tighter">Report Generated!</h2>
                            <p className="text-sm text-white/50 leading-relaxed">
                                {successMessage || "Your climate resilience report has been generated successfully."}
                            </p>
                        </div>

                        <Button
                            onClick={handleSuccessClose}
                            className="w-full bg-white text-black hover:bg-white/90 font-black uppercase tracking-widest text-xs h-12 rounded-2xl shadow-xl"
                        >
                            View Report →
                        </Button>
                    </div>
                </DialogContent>
            </Dialog >

            {/* Fullscreen Loading Overlay for Simulation & PDF Generation */}
            <AnimatePresence>
                {
                    (isSimulating || isGeneratingPDF) && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="fixed inset-0 bg-black/90 backdrop-blur-md z-50 flex items-center justify-center p-6"
                        >
                            <div className="text-center space-y-8 max-w-sm">
                                <div className="relative mx-auto w-24 h-24">
                                    <div className="absolute inset-0 border-2 border-white/5 rounded-full" />
                                    <div className="absolute inset-0 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                    {isGeneratingPDF ? (
                                        <FileText className="absolute inset-0 m-auto w-10 h-10 text-white animate-pulse" />
                                    ) : (
                                        <Sparkles className="absolute inset-0 m-auto w-10 h-10 text-white animate-pulse" />
                                    )}
                                </div>
                                <div className="space-y-2">
                                    <h2 className="text-2xl font-black text-white tracking-widest uppercase">
                                        {isGeneratingPDF ? "Generating PDF" : "Running Simulation"}
                                    </h2>
                                    <p className="text-xs text-white/40 font-bold uppercase tracking-widest leading-relaxed">
                                        {isGeneratingPDF
                                            ? "Creating your climate resilience report and preparing email delivery..."
                                            : "Processing spatial data and running deterministic hazard models..."}
                                    </p>
                                </div>
                            </div>
                        </motion.div>
                    )
                }
            </AnimatePresence >
        </div >
    );
}

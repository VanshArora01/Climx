import { useState, useEffect } from "react";
import { useUser } from "@clerk/clerk-react";
import { Settings as SettingsIcon, User, Save, Loader2, MapPin, Briefcase, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/components/ui/use-toast";
import { communityService } from "@/lib/communityService";

export default function SettingsPage() {
  const { user } = useUser();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  const [formData, setFormData] = useState({
    displayName: "",
    bio: "",
    profession: "",
    location: ""
  });

  useEffect(() => {
    if (user?.id) {
      fetchProfile();
    }
  }, [user?.id]);

  const fetchProfile = async () => {
    try {
      const profile = await communityService.getProfile(user!.id);
      if (profile) {
        setFormData({
          displayName: profile.displayName || user?.fullName || "",
          bio: profile.bio || "",
          profession: profile.profession || "",
          location: profile.location || ""
        });
      }
    } catch (error) {
      console.error("Error fetching profile:", error);
    } finally {
      setFetching(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.id) return;

    setLoading(true);
    try {
      await communityService.updateProfile({
        clerkId: user.id,
        avatar: user.imageUrl,
        ...formData
      });
      toast({
        title: "Profile Updated",
        description: "Your community profile has been successfully updated.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update profile. Please try again.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-black">
        <Loader2 className="w-8 h-8 text-white animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black p-8 text-white">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="flex items-center gap-4 mb-8">
          <div className="p-3 bg-white/5 rounded-2xl border border-white/10">
            <SettingsIcon className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-4xl font-black tracking-tighter uppercase italic">Settings</h1>
            <p className="text-white/40 font-bold uppercase tracking-widest text-xs">Manage your community profile</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* User Profile Summary */}
          <Card className="bg-white/5 border-white/10 col-span-1">
            <CardHeader className="text-center">
              <div className="mx-auto w-24 h-24 rounded-full border-2 border-white/20 p-1 mb-4 overflow-hidden">
                <img
                  src={user?.imageUrl}
                  alt="Profile"
                  className="w-full h-full object-cover rounded-full"
                />
              </div>
              <CardTitle className="text-white font-black uppercase text-xl">{user?.fullName}</CardTitle>
              <CardDescription className="text-white/40 uppercase tracking-widest text-[10px] font-bold">
                {user?.primaryEmailAddress?.emailAddress}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 bg-white/[0.02] border border-white/5 rounded-xl space-y-3">
                <div className="flex items-center gap-2 text-white/40">
                  <Briefcase className="w-3 h-3" />
                  <span className="text-[10px] uppercase font-bold tracking-widest">{formData.profession || "No Profession set"}</span>
                </div>
                <div className="flex items-center gap-2 text-white/40">
                  <MapPin className="w-3 h-3" />
                  <span className="text-[10px] uppercase font-bold tracking-widest">{formData.location || "Earth"}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Edit Form */}
          <Card className="bg-white/5 border-white/10 col-span-2">
            <CardHeader>
              <CardTitle className="text-white font-black uppercase italic tracking-tight">Community Profile</CardTitle>
              <CardDescription className="text-white/40">This information will be visible to other members in the community.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-black tracking-widest text-white/40 ml-1">Display Name</label>
                    <Input
                      value={formData.displayName}
                      onChange={(e) => setFormData({ ...formData, displayName: e.target.value })}
                      placeholder="Enter name"
                      className="bg-white/5 border-white/10 text-white font-bold h-12 focus:ring-0 focus:border-white/20 transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-black tracking-widest text-white/40 ml-1">Profession</label>
                    <Input
                      value={formData.profession}
                      onChange={(e) => setFormData({ ...formData, profession: e.target.value })}
                      placeholder="e.g. Climate Strategist"
                      className="bg-white/5 border-white/10 text-white font-bold h-12 focus:ring-0 focus:border-white/20 transition-all"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-black tracking-widest text-white/40 ml-1">Location</label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
                    <Input
                      value={formData.location}
                      onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                      placeholder="City, Country"
                      className="bg-white/5 border-white/10 text-white font-bold h-12 pl-10 focus:ring-0 focus:border-white/20 transition-all"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-black tracking-widest text-white/40 ml-1">Bio</label>
                  <Textarea
                    value={formData.bio}
                    onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                    placeholder="Tell us about your work in climate resilience..."
                    className="bg-white/5 border-white/10 text-white font-bold min-h-[120px] focus:ring-0 focus:border-white/20 transition-all resize-none"
                  />
                </div>
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="w-full h-12 bg-white text-black hover:bg-white/90 font-black uppercase tracking-widest transition-all"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5 mr-2" />}
                Save Profile
              </Button>
            </CardContent>
          </Card>
        </form>
      </div>
    </div>
  );
}
